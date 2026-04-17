'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { locationsApi } from '@/lib/api';
import { Location, CreateLocationPayload } from '@/types';
import Button from '@/components/ui/Button';
import Input, { Select } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Table from '@/components/ui/Table';
import { StatusBadge } from '@/components/ui/Badge';
import Toggle from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { formatTime } from '@/lib/utils';

const CITIES = [
  'Cairo', 'Giza', 'Alexandria', 'Sharm El-Sheikh', 'Hurghada',
  'Luxor', 'Aswan', 'Mansoura', 'Tanta', 'Zagazig', 'Suez', 'Ismailia', 'Other',
];

interface LocationFormData {
  name: string;
  address: string;
  city: string;
  phone: string;
  openTime: string;
  closeTime: string;
  dailyCapacity: string;
  isActive: boolean;
}

const defaultForm: LocationFormData = {
  name: '',
  address: '',
  city: '',
  phone: '',
  openTime: '08:00',
  closeTime: '22:00',
  dailyCapacity: '50',
  isActive: true,
};

interface FormErrors {
  name?: string;
  address?: string;
  city?: string;
  dailyCapacity?: string;
}

export default function LocationsPage() {
  const { success, error: toastError } = useToast();
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [form, setForm] = useState<LocationFormData>(defaultForm);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchLocations = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await locationsApi.list();
      setLocations(data);
    } catch {
      toastError('Failed to load locations', 'Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [toastError]);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  function openAddModal() {
    setEditingLocation(null);
    setForm(defaultForm);
    setFormErrors({});
    setIsModalOpen(true);
  }

  function openEditModal(loc: Location) {
    setEditingLocation(loc);
    setForm({
      name: loc.name,
      address: loc.address,
      city: loc.city,
      phone: loc.phone || '',
      openTime: loc.openTime || '08:00',
      closeTime: loc.closeTime || '22:00',
      dailyCapacity: String(loc.dailyCapacity || 50),
      isActive: loc.isActive,
    });
    setFormErrors({});
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingLocation(null);
  }

  function updateForm(field: keyof LocationFormData, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in formErrors) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function validate(): boolean {
    const errors: FormErrors = {};
    if (!form.name.trim()) errors.name = 'Location name is required';
    if (!form.address.trim()) errors.address = 'Address is required';
    if (!form.city) errors.city = 'City is required';
    const cap = Number(form.dailyCapacity);
    if (form.dailyCapacity && (isNaN(cap) || cap < 1)) {
      errors.dailyCapacity = 'Capacity must be a positive number';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setIsSaving(true);

    const payload: CreateLocationPayload = {
      name: form.name.trim(),
      address: form.address.trim(),
      city: form.city,
      phone: form.phone.trim() || undefined,
      openTime: form.openTime || undefined,
      closeTime: form.closeTime || undefined,
      dailyCapacity: form.dailyCapacity ? Number(form.dailyCapacity) : undefined,
      isActive: form.isActive,
    };

    try {
      if (editingLocation) {
        await locationsApi.update(editingLocation.id, payload);
        success('Location updated', `"${payload.name}" has been updated.`);
      } else {
        await locationsApi.create(payload);
        success('Location created', `"${payload.name}" has been added.`);
      }
      closeModal();
      fetchLocations();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: unknown } } };
      const msg = e?.response?.data?.message;
      const safeMsg = Array.isArray(msg) ? String(msg[0]) : typeof msg === 'string' ? msg : 'An unexpected error occurred.';
      toastError(
        editingLocation ? 'Failed to update location' : 'Failed to create location',
        safeMsg
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleStatus(loc: Location) {
    setTogglingId(loc.id);
    try {
      if (loc.isActive) {
        await locationsApi.deactivate(loc.id);
        success('Location deactivated', `"${loc.name}" is now inactive.`);
      } else {
        await locationsApi.activate(loc.id);
        success('Location activated', `"${loc.name}" is now active.`);
      }
      fetchLocations();
    } catch {
      toastError('Failed to update status', 'Please try again.');
    } finally {
      setTogglingId(null);
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (loc: Location) => (
        <div>
          <p className="font-medium text-slate-200">{loc.name}</p>
          <p className="text-xs text-slate-500 mt-0.5">{loc.city}</p>
        </div>
      ),
    },
    {
      key: 'address',
      header: 'Address',
      render: (loc: Location) => (
        <span className="text-slate-400 max-w-xs truncate block">{loc.address}</span>
      ),
    },
    {
      key: 'hours',
      header: 'Operating Hours',
      render: (loc: Location) => (
        <span className="text-slate-300 text-xs">
          {loc.openTime && loc.closeTime
            ? `${formatTime(loc.openTime)} – ${formatTime(loc.closeTime)}`
            : '—'}
        </span>
      ),
    },
    {
      key: 'dailyCapacity',
      header: 'Capacity',
      render: (loc: Location) => (
        <span className="text-slate-300">
          {loc.dailyCapacity ? `${loc.dailyCapacity} cars/day` : '—'}
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (loc: Location) => <StatusBadge isActive={loc.isActive} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-end',
      className: 'text-end',
      render: (loc: Location) => (
        <div className="flex items-center justify-end gap-2">
          <Toggle
            checked={loc.isActive}
            onChange={() => handleToggleStatus(loc)}
            disabled={togglingId === loc.id}
            size="sm"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openEditModal(loc)}
            leftIcon={
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            }
          >
            Edit
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">All Locations</h3>
          <p className="text-sm text-slate-400 mt-0.5">
            {locations.length} location{locations.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <Button
          variant="primary"
          onClick={openAddModal}
          leftIcon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }
        >
          Add Location
        </Button>
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={locations}
        keyExtractor={(loc) => loc.id}
        isLoading={isLoading}
        emptyMessage="No locations yet"
        emptyDescription="Add your first car wash location to get started."
        emptyIcon={
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-full h-full">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        }
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingLocation ? 'Edit Location' : 'Add New Location'}
        description={editingLocation ? 'Update the details for this location.' : 'Fill in the details to add a new branch.'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={closeModal} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
              {editingLocation ? 'Save Changes' : 'Create Location'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Location Name"
            placeholder="e.g., Maadi Branch"
            value={form.name}
            onChange={(e) => updateForm('name', e.target.value)}
            error={formErrors.name}
            required
          />

          <Input
            label="Street Address"
            placeholder="e.g., 15 Tahrir Square"
            value={form.address}
            onChange={(e) => updateForm('address', e.target.value)}
            error={formErrors.address}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="City"
              value={form.city}
              onChange={(e) => updateForm('city', e.target.value)}
              error={formErrors.city}
              required
              placeholder="Select city"
              options={CITIES.map((c) => ({ value: c, label: c }))}
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="+20 100 000 0000"
              value={form.phone}
              onChange={(e) => updateForm('phone', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Opening Time"
              type="time"
              value={form.openTime}
              onChange={(e) => updateForm('openTime', e.target.value)}
            />
            <Input
              label="Closing Time"
              type="time"
              value={form.closeTime}
              onChange={(e) => updateForm('closeTime', e.target.value)}
            />
          </div>

          <Input
            label="Daily Car Capacity"
            type="number"
            min="1"
            placeholder="e.g., 50"
            value={form.dailyCapacity}
            onChange={(e) => updateForm('dailyCapacity', e.target.value)}
            error={formErrors.dailyCapacity}
            hint="Maximum number of cars this location can handle per day"
          />

          <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-700/60">
            <div>
              <p className="text-sm font-medium text-slate-200">Active Status</p>
              <p className="text-xs text-slate-500">Enable this location to accept bookings</p>
            </div>
            <Toggle
              checked={form.isActive}
              onChange={(val) => updateForm('isActive', val)}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
