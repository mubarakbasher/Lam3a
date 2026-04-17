'use client';

import React, { useEffect, useState, useRef } from 'react';
import { tenantsApi } from '@/lib/api';
import { Tenant, UpdateTenantPayload } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/ui/Button';
import Input, { Textarea } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { PageSpinner } from '@/components/ui/Spinner';
import Image from 'next/image';

interface SectionCardProps {
  title: string;
  description?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
}

function SectionCard({ title, description, icon, children, action }: SectionCardProps) {
  return (
    <div className="glass-card">
      <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 shrink-0">
            {icon}
          </div>
          <div>
            <h3 className="font-semibold text-slate-200 text-sm">{title}</h3>
            {description && (
              <p className="text-xs text-slate-500 mt-0.5">{description}</p>
            )}
          </div>
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingBranding, setIsSavingBranding] = useState(false);
  const [isSavingSupport, setIsSavingSupport] = useState(false);

  // Profile form
  const [profileForm, setProfileForm] = useState({
    name: '',
    description: '',
    email: '',
    phone: '',
    address: '',
    website: '',
  });
  const [profileEditing, setProfileEditing] = useState(false);

  // Branding form
  const [brandingForm, setBrandingForm] = useState({
    logo: '',
    primaryColor: '#06b6d4',
  });
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [brandingEditing, setBrandingEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Support form
  const [supportForm, setSupportForm] = useState({
    supportEmail: '',
    supportPhone: '',
  });
  const [supportEditing, setSupportEditing] = useState(false);

  useEffect(() => {
    async function fetchTenant() {
      setIsLoading(true);
      try {
        const { data } = await tenantsApi.me();
        setTenant(data);
        setProfileForm({
          name: data.name || '',
          description: data.description || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
          website: data.website || '',
        });
        setBrandingForm({
          logo: data.logo || '',
          primaryColor: data.primaryColor || '#06b6d4',
        });
        setLogoPreview(data.logo || '');
        setSupportForm({
          supportEmail: data.supportEmail || '',
          supportPhone: data.supportPhone || '',
        });
      } catch {
        toastError('Failed to load settings', 'Could not fetch business profile.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchTenant();
  }, [toastError]);

  function getTenantId(): string {
    return tenant?.id || user?.tenantId || '';
  }

  async function handleSaveProfile() {
    setIsSavingProfile(true);
    try {
      const payload: UpdateTenantPayload = {
        name: profileForm.name.trim(),
        description: profileForm.description.trim() || undefined,
        email: profileForm.email.trim() || undefined,
        phone: profileForm.phone.trim() || undefined,
        address: profileForm.address.trim() || undefined,
        website: profileForm.website.trim() || undefined,
      };
      const { data } = await tenantsApi.update(getTenantId(), payload);
      setTenant(data);
      success('Profile updated', 'Your business profile has been saved.');
      setProfileEditing(false);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: unknown } } };
      const msg = e?.response?.data?.message;
      const safeMsg = Array.isArray(msg) ? String(msg[0]) : typeof msg === 'string' ? msg : 'Please try again.';
      toastError('Failed to save profile', safeMsg);
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleSaveBranding() {
    setIsSavingBranding(true);
    try {
      const payload: UpdateTenantPayload = {
        logo: brandingForm.logo.trim() || undefined,
        primaryColor: brandingForm.primaryColor,
      };
      const { data } = await tenantsApi.update(getTenantId(), payload);
      setTenant(data);
      success('Branding updated', 'Your branding settings have been saved.');
      setBrandingEditing(false);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: unknown } } };
      const msg = e?.response?.data?.message;
      const safeMsg = Array.isArray(msg) ? String(msg[0]) : typeof msg === 'string' ? msg : 'Please try again.';
      toastError('Failed to save branding', safeMsg);
    } finally {
      setIsSavingBranding(false);
    }
  }

  async function handleSaveSupport() {
    setIsSavingSupport(true);
    try {
      const payload: UpdateTenantPayload = {
        supportEmail: supportForm.supportEmail.trim() || undefined,
        supportPhone: supportForm.supportPhone.trim() || undefined,
      };
      const { data } = await tenantsApi.update(getTenantId(), payload);
      setTenant(data);
      success('Support info updated', 'Your contact details have been saved.');
      setSupportEditing(false);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: unknown } } };
      const msg = e?.response?.data?.message;
      const safeMsg = Array.isArray(msg) ? String(msg[0]) : typeof msg === 'string' ? msg : 'Please try again.';
      toastError('Failed to save support info', safeMsg);
    } finally {
      setIsSavingSupport(false);
    }
  }

  function handleLogoUrlChange(url: string) {
    setBrandingForm((p) => ({ ...p, logo: url }));
    setLogoPreview(url);
  }

  function handleLogoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toastError('Invalid file type', 'Please upload an image file (PNG, JPG, etc.)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setLogoPreview(result);
      setBrandingForm((p) => ({ ...p, logo: result }));
    };
    reader.readAsDataURL(file);
  }

  if (isLoading) {
    return <PageSpinner />;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Business Profile */}
      <SectionCard
        title="Business Profile"
        description="Your car wash business name, description, and contact details"
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        }
        action={
          !profileEditing ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setProfileEditing(true)}
              leftIcon={
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              }
            >
              Edit
            </Button>
          ) : null
        }
      >
        {profileEditing ? (
          <div className="space-y-4">
            <Input
              label="Business Name"
              placeholder="e.g., Shine Auto Wash"
              value={profileForm.name}
              onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <Textarea
              label="Description"
              placeholder="Brief description of your business..."
              value={profileForm.description}
              onChange={(e) => setProfileForm((p) => ({ ...p, description: e.target.value }))}
              rows={3}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Email"
                type="email"
                placeholder="info@yourbusiness.com"
                value={profileForm.email}
                onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
              />
              <Input
                label="Phone"
                type="tel"
                placeholder="+20 100 000 0000"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <Input
              label="Address"
              placeholder="Business address"
              value={profileForm.address}
              onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
            />
            <Input
              label="Website"
              type="url"
              placeholder="https://yourbusiness.com"
              value={profileForm.website}
              onChange={(e) => setProfileForm((p) => ({ ...p, website: e.target.value }))}
            />
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setProfileEditing(false);
                  // Reset form
                  setProfileForm({
                    name: tenant?.name || '',
                    description: tenant?.description || '',
                    email: tenant?.email || '',
                    phone: tenant?.phone || '',
                    address: tenant?.address || '',
                    website: tenant?.website || '',
                  });
                }}
                disabled={isSavingProfile}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveProfile} isLoading={isSavingProfile}>
                Save Profile
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            {[
              { label: 'Business Name', value: tenant?.name || '—' },
              { label: 'Email', value: tenant?.email || '—' },
              { label: 'Phone', value: tenant?.phone || '—' },
              { label: 'Website', value: tenant?.website || '—' },
              { label: 'Address', value: tenant?.address || '—', fullWidth: true },
              { label: 'Description', value: tenant?.description || '—', fullWidth: true },
            ].map((field) => (
              <div key={field.label} className={field.fullWidth ? 'col-span-2' : ''}>
                <p className="text-xs text-slate-500 mb-1">{field.label}</p>
                <p className="text-sm text-slate-200">{field.value}</p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Branding */}
      <SectionCard
        title="Branding"
        description="Logo and color theme shown in the customer-facing app"
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
        }
        action={
          !brandingEditing ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setBrandingEditing(true)}
              leftIcon={
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              }
            >
              Edit
            </Button>
          ) : null
        }
      >
        {brandingEditing ? (
          <div className="space-y-5">
            {/* Logo upload */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-300">Business Logo</label>
              <div className="flex items-start gap-4">
                {/* Preview */}
                <div className="w-20 h-20 rounded-xl border border-slate-700 bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                  {logoPreview ? (
                    <Image
                      src={logoPreview}
                      alt="Logo preview"
                      width={80}
                      height={80}
                      className="w-full h-full object-contain"
                      unoptimized
                    />
                  ) : (
                    <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoFileChange}
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    leftIcon={
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    }
                  >
                    Upload Image
                  </Button>
                  <p className="text-xs text-slate-500">or paste a URL below</p>
                  <Input
                    placeholder="https://example.com/logo.png"
                    value={brandingForm.logo}
                    onChange={(e) => handleLogoUrlChange(e.target.value)}
                    containerClassName="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Primary color */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Primary Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={brandingForm.primaryColor}
                  onChange={(e) => setBrandingForm((p) => ({ ...p, primaryColor: e.target.value }))}
                  className="w-10 h-10 rounded-lg border border-slate-700 bg-slate-800 cursor-pointer p-1"
                />
                <Input
                  placeholder="#06b6d4"
                  value={brandingForm.primaryColor}
                  onChange={(e) => setBrandingForm((p) => ({ ...p, primaryColor: e.target.value }))}
                  containerClassName="flex-1"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setBrandingEditing(false);
                  setBrandingForm({
                    logo: tenant?.logo || '',
                    primaryColor: tenant?.primaryColor || '#06b6d4',
                  });
                  setLogoPreview(tenant?.logo || '');
                }}
                disabled={isSavingBranding}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveBranding} isLoading={isSavingBranding}>
                Save Branding
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-xl border border-slate-700 bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
              {tenant?.logo ? (
                <Image
                  src={tenant.logo}
                  alt="Business logo"
                  width={64}
                  height={64}
                  className="w-full h-full object-contain"
                  unoptimized
                />
              ) : (
                <svg className="w-7 h-7 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              )}
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-500 mb-1">Logo</p>
                <p className="text-sm text-slate-300">
                  {tenant?.logo ? (
                    <span className="text-cyan-400 font-mono text-xs truncate max-w-xs block">
                      {tenant.logo.length > 60 ? tenant.logo.slice(0, 60) + '…' : tenant.logo}
                    </span>
                  ) : (
                    <span className="text-slate-600 italic">No logo uploaded</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Primary Color</p>
                <div className="flex items-center gap-2">
                  <div
                    className="w-5 h-5 rounded-full border border-slate-600"
                    style={{ backgroundColor: tenant?.primaryColor || '#06b6d4' }}
                  />
                  <span className="text-sm text-slate-300 font-mono">
                    {tenant?.primaryColor || '#06b6d4'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Support Contact Info */}
      <SectionCard
        title="Support Contact"
        description="Contact information shown to customers when they need help"
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        }
        action={
          !supportEditing ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSupportEditing(true)}
              leftIcon={
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              }
            >
              Edit
            </Button>
          ) : null
        }
      >
        {supportEditing ? (
          <div className="space-y-4">
            <Input
              label="Support Email"
              type="email"
              placeholder="support@yourbusiness.com"
              value={supportForm.supportEmail}
              onChange={(e) => setSupportForm((p) => ({ ...p, supportEmail: e.target.value }))}
            />
            <Input
              label="Support Phone"
              type="tel"
              placeholder="+20 100 000 0000"
              value={supportForm.supportPhone}
              onChange={(e) => setSupportForm((p) => ({ ...p, supportPhone: e.target.value }))}
            />
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSupportEditing(false);
                  setSupportForm({
                    supportEmail: tenant?.supportEmail || '',
                    supportPhone: tenant?.supportPhone || '',
                  });
                }}
                disabled={isSavingSupport}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveSupport} isLoading={isSavingSupport}>
                Save Contact
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-slate-500 mb-1">Support Email</p>
              <p className="text-sm text-slate-200">
                {tenant?.supportEmail || <span className="text-slate-600 italic">Not set</span>}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Support Phone</p>
              <p className="text-sm text-slate-200">
                {tenant?.supportPhone || <span className="text-slate-600 italic">Not set</span>}
              </p>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Account Info (read-only) */}
      <SectionCard
        title="Account Information"
        description="Your personal account details"
        icon={
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        }
      >
        <div className="grid grid-cols-2 gap-6">
          {[
            { label: 'Full Name', value: user ? `${user.firstName} ${user.lastName}` : '—' },
            { label: 'Email', value: user?.email || '—' },
            { label: 'Role', value: user?.role || '—' },
            { label: 'Tenant ID', value: user?.tenantId || '—' },
          ].map((field) => (
            <div key={field.label}>
              <p className="text-xs text-slate-500 mb-1">{field.label}</p>
              <p className="text-sm text-slate-200 font-mono">{field.value}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
