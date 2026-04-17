'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { authApi, locationsApi, usersApi } from '@/lib/api';
import { User, Location } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/ui/Button';
import Input, { Select } from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Table from '@/components/ui/Table';
import { RoleBadge, StatusBadge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';
import { getInitials, isValidEmail } from '@/lib/utils';

interface AddEmployeeForm {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'STAFF' | 'MANAGER';
  locationId: string;
}

interface EditEmployeeForm {
  firstName: string;
  lastName: string;
  role: 'STAFF' | 'MANAGER';
  locationId: string;
}

interface AddFormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  role?: string;
}

interface EditFormErrors {
  firstName?: string;
  lastName?: string;
}

const defaultAddForm: AddEmployeeForm = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: 'STAFF',
  locationId: '',
};

const ROLE_OPTIONS = [
  { value: 'STAFF', label: 'Staff Member' },
  { value: 'MANAGER', label: 'Manager' },
];

export default function EmployeesPage() {
  const { user: currentUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [employees, setEmployees] = useState<User[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Add modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState<AddEmployeeForm>(defaultAddForm);
  const [addErrors, setAddErrors] = useState<AddFormErrors>({});
  const [isAdding, setIsAdding] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Edit modal state
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<EditEmployeeForm>({
    firstName: '',
    lastName: '',
    role: 'STAFF',
    locationId: '',
  });
  const [editErrors, setEditErrors] = useState<EditFormErrors>({});
  const [isEditing, setIsEditing] = useState(false);

  const fetchData = useCallback(async () => {
    if (!currentUser?.tenantId) return;
    setIsLoading(true);
    try {
      const [empRes, locRes] = await Promise.allSettled([
        usersApi.listByTenant(currentUser.tenantId),
        locationsApi.list(),
      ]);
      if (empRes.status === 'fulfilled') {
        const allUsers: User[] = empRes.value.data;
        setEmployees(allUsers.filter((u) => u.role === 'STAFF' || u.role === 'MANAGER'));
      }
      if (locRes.status === 'fulfilled') {
        setLocations(locRes.value.data);
      }
    } catch {
      toastError('Failed to load employees', 'Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser?.tenantId, toastError]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ─── Add Employee ─────────────────────────────────────────────────────────

  function openAddModal() {
    setAddForm(defaultAddForm);
    setAddErrors({});
    setShowPassword(false);
    setIsAddModalOpen(true);
  }

  function validateAdd(): boolean {
    const errors: AddFormErrors = {};
    if (!addForm.firstName.trim()) errors.firstName = 'First name is required';
    if (!addForm.lastName.trim()) errors.lastName = 'Last name is required';
    if (!addForm.email.trim()) {
      errors.email = 'Email is required';
    } else if (!isValidEmail(addForm.email)) {
      errors.email = 'Enter a valid email address';
    }
    if (!addForm.password) {
      errors.password = 'Password is required';
    } else if (addForm.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    if (!addForm.role) errors.role = 'Role is required';
    setAddErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleAddEmployee() {
    if (!validateAdd()) return;
    setIsAdding(true);
    try {
      await authApi.register({
        email: addForm.email.trim().toLowerCase(),
        password: addForm.password,
        firstName: addForm.firstName.trim(),
        lastName: addForm.lastName.trim(),
        role: addForm.role,
        tenantId: currentUser?.tenantId,
      });
      success('Employee added', `${addForm.firstName} ${addForm.lastName} has been invited.`);
      setIsAddModalOpen(false);
      fetchData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: unknown } } };
      const msg = e?.response?.data?.message;
      const safeMsg = Array.isArray(msg) ? String(msg[0]) : typeof msg === 'string' ? msg : 'An unexpected error occurred.';
      toastError('Failed to add employee', safeMsg);
    } finally {
      setIsAdding(false);
    }
  }

  // ─── Edit Employee ────────────────────────────────────────────────────────

  function openEditModal(emp: User) {
    setEditingEmployee(emp);
    setEditForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      role: (emp.role === 'MANAGER' ? 'MANAGER' : 'STAFF') as 'STAFF' | 'MANAGER',
      locationId: emp.locationId || '',
    });
    setEditErrors({});
  }

  function validateEdit(): boolean {
    const errors: EditFormErrors = {};
    if (!editForm.firstName.trim()) errors.firstName = 'First name is required';
    if (!editForm.lastName.trim()) errors.lastName = 'Last name is required';
    setEditErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleEditEmployee() {
    if (!editingEmployee || !validateEdit()) return;
    setIsEditing(true);
    try {
      await usersApi.updateMe({
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        role: editForm.role,
        locationId: editForm.locationId || null,
      });
      success('Employee updated', `${editForm.firstName} ${editForm.lastName}'s profile updated.`);
      setEditingEmployee(null);
      fetchData();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: unknown } } };
      const msg = e?.response?.data?.message;
      const safeMsg = Array.isArray(msg) ? String(msg[0]) : typeof msg === 'string' ? msg : 'An unexpected error occurred.';
      toastError('Failed to update employee', safeMsg);
    } finally {
      setIsEditing(false);
    }
  }

  const locationOptions = locations.map((l) => ({ value: l.id, label: l.name }));

  const columns = [
    {
      key: 'name',
      header: 'Employee',
      render: (emp: User) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white text-xs font-bold shrink-0 border border-slate-600">
            {getInitials(emp.firstName, emp.lastName)}
          </div>
          <div>
            <p className="font-medium text-slate-200">
              {emp.firstName} {emp.lastName}
            </p>
            <p className="text-xs text-slate-500">{emp.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (emp: User) => <RoleBadge role={emp.role} />,
    },
    {
      key: 'location',
      header: 'Assigned Location',
      render: (emp: User) => {
        const loc = locations.find((l) => l.id === emp.locationId);
        return (
          <span className="text-slate-400 text-sm">
            {loc ? loc.name : <span className="text-slate-600 italic">Unassigned</span>}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (emp: User) => (
        <StatusBadge isActive={emp.isActive !== false} />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-end',
      className: 'text-end',
      render: (emp: User) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => openEditModal(emp)}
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

  const staffCount = employees.filter((e) => e.role === 'STAFF').length;
  const managerCount = employees.filter((e) => e.role === 'MANAGER').length;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Team Members</h3>
          <p className="text-sm text-slate-400 mt-0.5">
            {employees.length} member{employees.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <Button
          variant="primary"
          onClick={openAddModal}
          leftIcon={
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          }
        >
          Add Employee
        </Button>
      </div>

      {/* Stats */}
      {employees.length > 0 && (
        <div className="grid grid-cols-3 gap-3 max-w-sm">
          <div className="glass-card p-4">
            <p className="text-xs text-slate-500">Total</p>
            <p className="text-xl font-bold text-slate-100 mt-0.5">{employees.length}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xs text-teal-400">Staff</p>
            <p className="text-xl font-bold text-slate-100 mt-0.5">{staffCount}</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xs text-sky-400">Managers</p>
            <p className="text-xl font-bold text-slate-100 mt-0.5">{managerCount}</p>
          </div>
        </div>
      )}

      {/* Table */}
      <Table
        columns={columns}
        data={employees}
        keyExtractor={(emp) => emp.id}
        isLoading={isLoading}
        emptyMessage="No team members yet"
        emptyDescription="Add your first staff member or manager to your team."
        emptyIcon={
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-full h-full">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        }
      />

      {/* Add Employee Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Employee"
        description="Create an account for a new team member. They can log in immediately."
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsAddModalOpen(false)} disabled={isAdding}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddEmployee} isLoading={isAdding}>
              Create Account
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="Ahmed"
              value={addForm.firstName}
              onChange={(e) => setAddForm((p) => ({ ...p, firstName: e.target.value }))}
              error={addErrors.firstName}
              required
            />
            <Input
              label="Last Name"
              placeholder="Hassan"
              value={addForm.lastName}
              onChange={(e) => setAddForm((p) => ({ ...p, lastName: e.target.value }))}
              error={addErrors.lastName}
              required
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            placeholder="ahmed@yourcompany.com"
            value={addForm.email}
            onChange={(e) => setAddForm((p) => ({ ...p, email: e.target.value }))}
            error={addErrors.email}
            required
          />

          <Input
            label="Initial Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Minimum 8 characters"
            value={addForm.password}
            onChange={(e) => setAddForm((p) => ({ ...p, password: e.target.value }))}
            error={addErrors.password}
            required
            hint="The employee can change this password after their first login."
            rightAdornment={
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="text-slate-400 hover:text-slate-200 transition-colors pointer-events-auto"
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            }
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Role"
              value={addForm.role}
              onChange={(e) => setAddForm((p) => ({ ...p, role: e.target.value as 'STAFF' | 'MANAGER' }))}
              options={ROLE_OPTIONS}
              required
              error={addErrors.role}
            />

            <Select
              label="Assign to Location"
              value={addForm.locationId}
              onChange={(e) => setAddForm((p) => ({ ...p, locationId: e.target.value }))}
              options={locationOptions}
              placeholder="No location (optional)"
            />
          </div>
        </div>
      </Modal>

      {/* Edit Employee Modal */}
      <Modal
        isOpen={!!editingEmployee}
        onClose={() => setEditingEmployee(null)}
        title="Edit Employee"
        description={
          editingEmployee
            ? `Update details for ${editingEmployee.firstName} ${editingEmployee.lastName}`
            : ''
        }
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditingEmployee(null)} disabled={isEditing}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleEditEmployee} isLoading={isEditing}>
              Save Changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={editForm.firstName}
              onChange={(e) => setEditForm((p) => ({ ...p, firstName: e.target.value }))}
              error={editErrors.firstName}
              required
            />
            <Input
              label="Last Name"
              value={editForm.lastName}
              onChange={(e) => setEditForm((p) => ({ ...p, lastName: e.target.value }))}
              error={editErrors.lastName}
              required
            />
          </div>

          <Select
            label="Role"
            value={editForm.role}
            onChange={(e) => setEditForm((p) => ({ ...p, role: e.target.value as 'STAFF' | 'MANAGER' }))}
            options={ROLE_OPTIONS}
            required
          />

          <Select
            label="Assigned Location"
            value={editForm.locationId}
            onChange={(e) => setEditForm((p) => ({ ...p, locationId: e.target.value }))}
            options={locationOptions}
            placeholder="No location assigned"
          />

          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <p className="text-xs text-amber-300 flex items-start gap-2">
              <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Password changes are not available here. Employees can reset their own passwords through the staff app.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
