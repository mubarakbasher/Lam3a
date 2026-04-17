'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sidebar } from '@/components/sidebar';
import { StatCard } from '@/components/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getDashboardStats, getTenants } from '@/services/tenants';
import type { DashboardStats, Tenant } from '@/types';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTenants, setRecentTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, t] = await Promise.all([
          getDashboardStats(),
          getTenants({ limit: 5 }),
        ]);
        setStats(s);
        setRecentTenants(t.data);
      } catch {
        // handle error silently for now
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto bg-gray-50 p-8">
        <h1 className="mb-8 text-2xl font-bold">Dashboard</h1>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : (
          <>
            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Tenants"
                value={stats?.totalTenants ?? 0}
                icon="🏢"
              />
              <StatCard
                title="Active Tenants"
                value={stats?.activeTenants ?? 0}
                icon="✅"
                description={`${stats?.growthRate ?? 0}% growth`}
              />
              <StatCard
                title="Pending Approval"
                value={stats?.pendingApproval ?? 0}
                icon="⏳"
              />
              <StatCard
                title="Total Bookings"
                value={stats?.totalBookings?.toLocaleString() ?? 0}
                icon="📅"
              />
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Registrations</CardTitle>
                <Link
                  href="/tenants"
                  className="text-sm text-blue-600 hover:underline"
                >
                  View all
                </Link>
              </CardHeader>
              <CardContent>
                {recentTenants.length === 0 ? (
                  <p className="py-8 text-center text-muted-foreground">
                    No tenants registered yet
                  </p>
                ) : (
                  <div className="space-y-4">
                    {recentTenants.map((tenant) => (
                      <Link
                        key={tenant.id}
                        href={`/tenants/${tenant.id}`}
                        className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
                      >
                        <div>
                          <p className="font-medium">{tenant.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {tenant.ownerName} &middot; {tenant.email}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge
                            variant={
                              tenant.status === 'active'
                                ? 'default'
                                : tenant.status === 'pending'
                                ? 'secondary'
                                : 'destructive'
                            }
                          >
                            {tenant.status}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(tenant.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
