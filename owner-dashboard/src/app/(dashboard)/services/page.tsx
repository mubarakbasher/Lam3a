'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { servicesApi } from '@/lib/api';
import { WashService, CreateWashServicePayload } from '@/types';
import Button from '@/components/ui/Button';
import Input, { Textarea } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Table from '@/components/ui/Table';
import { StatusBadge } from '@/components/ui/Badge';
import Toggle from '@/components/ui/Toggle';
import { useToast } from '@/components/ui/Toast';
import { formatCurrency, formatDuration } from '@/lib/utils';

interface ServiceFormData {
  name: string;
  description: string;
  basePrice: string;
  duration: string;
  isActive: boolean;
}

const defaultForm: ServiceFormData = {
  name: '',
  description: '',
  basePrice: '',
  duration: '',
  isActive: true,
};

interface FormErrors {
  name?: string;
  basePrice?: string;
  duration?: string;
}

export default function ServicesPage() {
  const { success, error: toastError } = useToast();
  const [services, setServices] = useState<WashService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<WashService | null>(null);
  const [form, setForm] = useState<ServiceFormData>(defaultForm);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await servicesApi.listWash();
      setServices(data);
    } catch {
      toastError('Failed to load services', 'Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [toastError]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  function openAddModal() {
    setEditingService(null);
    setForm(defaultForm);
    setFormErrors({});
    setIsModalOpen(true);
  }

  function openEditModal(svc: WashService) {
    setEditingService(svc);
    setForm({
      name: svc.name,
      description: svc.description || '',
      basePrice: String(svc.basePrice),
      duration: String(svc.duration),
      isActive: svc.isActive,
    });
    setFormErrors({});
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingService(null);
  }

  function updateForm(field: keyof ServiceFormData, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field in formErrors) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function validate(): boolean {
    const errors: FormErrors = {};
    if (!form.name.trim()) errors.name = 'Service name is required';
    const price = Number(form.basePrice);
    if (!form.basePrice) {
      errors.basePrice = 'Base price is required';
    } else if (isNaN(price) || price < 0) {
      errors.basePrice = 'Price must be a valid non-negative number';
    }
    const dur = Number(form.duration);
    if (!form.duration) {
      errors.duration = 'Duration is required';
    } else if (isNaN(dur) || dur < 1) {
      errors.duration = 'Duration must be at least 1 minute';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setIsSaving(true);

    const payload: CreateWashServicePayload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      basePrice: Number(form.basePrice),
      duration: Number(form.duration),
      isActive: form.isActive,
    };

    try {
      if (editingService) {
        await servicesApi.updateWash(editingService.id, payload);
        success('Service updated', `"${payload.name}" has been updated.`);
      } else {
        await servicesApi.createWash(payload);
        success('Service created', `"${payload.name}" has been added.`);
      }
      closeModal();
      fetchServices();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: unknown } } };
      const msg = e?.response?.data?.message;
      const safeMsg = Array.isArray(msg) ? String(msg[0]) : typeof msg === 'string' ? msg : 'An unexpected error occurred.';
      toastError(
        editingService ? 'Failed to update service' : 'Failed to create service',
        safeMsg
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggle(svc: WashService) {
    setTogglingId(svc.id);
    try {
      await servicesApi.toggleWash(svc.id, !svc.isActive);
      success(
        svc.isActive ? 'Service deactivated' : 'Service activated',
        `"${svc.name}" is now ${svc.isActive ? 'inactive' : 'active'}.`
      );
      fetchServices();
    } catch {
      toastError('Failed to update service status', 'Please try again.');
    } finally {
      setTogglingId(null);
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Service Name',
      render: (svc: WashService) => (
        <div>
          <p className="font-medium text-slate-200">{svc.name}</p>
          {svc.description && (
            <p className="text-xs text-slate-500 mt-0.5 max-w-xs truncate">{svc.description}</p>
          )}
        </div>
      ),
    },
    {
      key: 'basePrice',
      header: 'Base Price',
      render: (svc: WashService) => (
        <span className="font-semibold text-cyan-400">
          {formatCurrency(svc.basePrice)}
        </span>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      render: (svc: WashService) => (
        <div className="flex items-center gap-1.5 text-slate-300">
          <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {formatDuration(svc.duration)}
        </div>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (svc: WashService) => <StatusBadge isActive={svc.isActive} />,
    },
    {
      key: 'toggle',
      header: 'Enable',
      render: (svc: WashService) => (
        <Toggle
          checked={svc.isActive}
          onChange={() => handleToggle(svc)}
          disabled={togglingId === svc.id}
          size="sm"
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-end',
      className: 'text-end',
      render: (svc: WashService) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => openEditModal(svc)}
          leftIcon={
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          }
        >
          Edit
        </Button>
      ),
    },
  ];

  const activeCount = services.filter((s) => s.isActive).length;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Wash Services</h3>
          <p className="text-sm text-slate-400 mt-0.5">
            {services.length} service{services.length !== 1 ? 's' : ''} total · {activeCount} active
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
          Add Service
        </Button>
      </div>

      {/* Stats row */}
      {services.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Services', value: services.length },
            { label: 'Active', value: activeCount },
            { label: 'Avg. Price', value: formatCurrency(services.reduce((s, v) => s + v.basePrice, 0) / (services.length || 1)) },
            { label: 'Avg. Duration', value: formatDuration(Math.round(services.reduce((s, v) => s + v.duration, 0) / (services.length || 1))) },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-4">
              <p className="text-xs text-slate-500">{stat.label}</p>
              <p className="text-lg font-bold text-slate-100 mt-1">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <Table
        columns={columns}
        data={services}
        keyExtractor={(svc) => svc.id}
        isLoading={isLoading}
        emptyMessage="No services configured"
        emptyDescription="Add your first wash type to start accepting bookings."
        emptyIcon={
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-full h-full">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
        }
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingService ? 'Edit Service' : 'Add New Service'}
        description={
          editingService
            ? 'Update the details for this wash type.'
            : 'Define a new wash type with pricing and duration.'
        }
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={closeModal} disabled={isSaving}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
              {editingService ? 'Save Changes' : 'Create Service'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Service Name"
            placeholder="e.g., Full Detail Wash"
            value={form.name}
            onChange={(e) => updateForm('name', e.target.value)}
            error={formErrors.name}
            required
          />

          <Textarea
            label="Description"
            placeholder="Optional description of what this service includes..."
            value={form.description}
            onChange={(e) => updateForm('description', e.target.value)}
            rows={3}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Base Price (EGP)"
              type="number"
              min="0"
              step="0.5"
              placeholder="e.g., 150"
              value={form.basePrice}
              onChange={(e) => updateForm('basePrice', e.target.value)}
              error={formErrors.basePrice}
              required
              leftAdornment={<span className="text-xs font-medium">EGP</span>}
            />

            <Input
              label="Duration (minutes)"
              type="number"
              min="1"
              placeholder="e.g., 45"
              value={form.duration}
              onChange={(e) => updateForm('duration', e.target.value)}
              error={formErrors.duration}
              required
              rightAdornment={<span className="text-xs">min</span>}
            />
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-700/60">
            <div>
              <p className="text-sm font-medium text-slate-200">Active</p>
              <p className="text-xs text-slate-500">Make this service available for booking</p>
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
