'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { StatCard } from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { getTenant, approveTenant, suspendTenant, deleteTenant } from '@/services/tenants';
import type { Tenant } from '@/types';

export default function TenantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getTenant(id);
        setTenant(data);
      } catch {
        // handle error
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleApprove() {
    setActionLoading(true);
    try {
      const updated = await approveTenant(id);
      setTenant(updated);
    } catch {
      // handle error
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSuspend() {
    setActionLoading(true);
    try {
      const updated = await suspendTenant(id, suspendReason);
      setTenant(updated);
      setSuspendOpen(false);
      setSuspendReason('');
    } catch {
      // handle error
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete() {
    setActionLoading(true);
    try {
      await deleteTenant(id);
      router.push('/tenants');
    } catch {
      // handle error
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <main className="flex flex-1 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </main>
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <main className="flex flex-1 items-center justify-center">
          <p>Tenant not found</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto bg-gray-50 p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <button
              onClick={() => router.back()}
              className="mb-2 text-sm text-blue-600 hover:underline"
            >
              &larr; Back to Tenants
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{tenant.name}</h1>
              <Badge
                variant={
                  tenant.status === 'active'
                    ? 'default'
                    : tenant.status === 'pending'
                    ? 'secondary'
                    : 'destructive'
                }
                className="capitalize"
              >
                {tenant.status}
              </Badge>
            </div>
          </div>
          <div className="flex gap-2">
            {tenant.status === 'pending' && (
              <Button onClick={handleApprove} disabled={actionLoading}>
                Approve
              </Button>
            )}
            {tenant.status === 'active' && (
              <Button
                variant="outline"
                onClick={() => setSuspendOpen(true)}
                disabled={actionLoading}
              >
                Suspend
              </Button>
            )}
            <Button
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
              disabled={actionLoading}
            >
              Delete
            </Button>
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Locations" value={tenant.locationsCount} icon="📍" />
          <StatCard title="Staff Members" value={tenant.staffCount} icon="👥" />
          <StatCard
            title="Total Bookings"
            value={tenant.totalBookings.toLocaleString()}
            icon="📅"
          />
          <StatCard
            title="Total Revenue"
            value={`EGP ${tenant.totalRevenue.toLocaleString()}`}
            icon="💰"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <InfoRow label="Business Name" value={tenant.name} />
              <InfoRow label="Owner" value={tenant.ownerName} />
              <InfoRow label="Email" value={tenant.email} />
              {tenant.phone && <InfoRow label="Phone" value={tenant.phone} />}
              {tenant.address && (
                <InfoRow label="Address" value={tenant.address} />
              )}
              <InfoRow
                label="Registered"
                value={new Date(tenant.createdAt).toLocaleDateString()}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subscription</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <InfoRow label="Plan" value={tenant.plan} />
              <InfoRow
                label="Locations Limit"
                value={
                  tenant.plan === 'free'
                    ? '1'
                    : tenant.plan === 'starter'
                    ? '3'
                    : tenant.plan === 'professional'
                    ? '10'
                    : 'Unlimited'
                }
              />
              <InfoRow
                label="Staff Limit"
                value={
                  tenant.plan === 'free'
                    ? '3'
                    : tenant.plan === 'starter'
                    ? '10'
                    : tenant.plan === 'professional'
                    ? '50'
                    : 'Unlimited'
                }
              />
            </CardContent>
          </Card>
        </div>

        {/* Suspend Dialog */}
        <Dialog open={suspendOpen} onOpenChange={setSuspendOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Suspend Tenant</DialogTitle>
              <DialogDescription>
                This will suspend {tenant.name}&apos;s access to the platform.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <label className="mb-2 block text-sm font-medium">
                Reason for suspension
              </label>
              <Input
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="Enter reason..."
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSuspendOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleSuspend}
                disabled={!suspendReason.trim() || actionLoading}
              >
                {actionLoading ? 'Suspending...' : 'Suspend'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Tenant</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete {tenant.name}? This action cannot
                be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={actionLoading}
              >
                {actionLoading ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium capitalize">{value}</span>
    </div>
  );
}
