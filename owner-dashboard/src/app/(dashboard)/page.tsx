'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { locationsApi, servicesApi, usersApi } from '@/lib/api';
import { Location, WashService, User } from '@/types';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  description?: string;
  href?: string;
}

function StatCard({ title, value, icon, color, description, href }: StatCardProps) {
  const content = (
    <div
      className={`glass-card p-5 flex items-start gap-4 group ${href ? 'hover:border-slate-700 cursor-pointer transition-colors' : ''}`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-400">{title}</p>
        <p className="text-2xl font-bold text-slate-100 mt-0.5">{value}</p>
        {description && <p className="text-xs text-slate-500 mt-1">{description}</p>}
      </div>
      {href && (
        <div className="ms-auto text-slate-600 group-hover:text-cyan-500 transition-colors mt-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      )}
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}

function QuickActionCard({
  title,
  description,
  href,
  icon,
}: {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="glass-card p-4 flex items-center gap-4 hover:border-cyan-500/30 hover:bg-slate-800/40 transition-all duration-200 group"
    >
      <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition-colors shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-200 group-hover:text-slate-100 transition-colors">
          {title}
        </p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <svg
        className="w-4 h-4 text-slate-600 group-hover:text-cyan-500 transition-colors ms-auto"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}

export default function OverviewPage() {
  const { user } = useAuth();
  const [locations, setLocations] = useState<Location[]>([]);
  const [services, setServices] = useState<WashService[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const [locRes, svcRes, empRes] = await Promise.allSettled([
          locationsApi.list(),
          servicesApi.listWash(),
          user?.tenantId ? usersApi.listByTenant(user.tenantId) : Promise.resolve({ data: [] }),
        ]);

        if (locRes.status === 'fulfilled') setLocations(locRes.value.data);
        if (svcRes.status === 'fulfilled') setServices(svcRes.value.data);
        if (empRes.status === 'fulfilled') {
          const allUsers: User[] = empRes.value.data;
          setEmployees(allUsers.filter((u) => u.role === 'STAFF' || u.role === 'MANAGER'));
        }
      } catch {
        // Silently fail for overview — no critical data
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [user?.tenantId]);

  const activeLocations = locations.filter((l) => l.isActive).length;
  const activeServices = services.filter((s) => s.isActive).length;

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-800/80 to-slate-900/80 border border-slate-700/60 p-6">
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'radial-gradient(circle at 80% 50%, #06b6d4 0%, transparent 60%)',
          }}
        />
        <div className="relative">
          <p className="text-slate-400 text-sm">Good day,</p>
          <h2 className="text-2xl font-bold text-slate-100 mt-0.5">
            {user ? `${user.firstName} ${user.lastName}` : 'Welcome back'}
          </h2>
          <p className="text-slate-400 mt-2 text-sm max-w-lg">
            Here&apos;s a snapshot of your car wash business. Navigate to any section using the sidebar to manage your operations.
          </p>
        </div>
        <div className="absolute top-4 end-6 opacity-20">
          <svg className="w-24 h-24 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
        </div>
      </div>

      {/* Stats grid */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Business Overview
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Locations"
            value={isLoading ? '—' : locations.length}
            description={isLoading ? '' : `${activeLocations} active`}
            href="/locations"
            color="bg-cyan-500/15 text-cyan-400"
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          />
          <StatCard
            title="Wash Services"
            value={isLoading ? '—' : services.length}
            description={isLoading ? '' : `${activeServices} active`}
            href="/services"
            color="bg-sky-500/15 text-sky-400"
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            }
          />
          <StatCard
            title="Team Members"
            value={isLoading ? '—' : employees.length}
            description="Staff & managers"
            href="/employees"
            color="bg-purple-500/15 text-purple-400"
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          />
          <StatCard
            title="Platform Status"
            value="Online"
            description="All systems operational"
            color="bg-emerald-500/15 text-emerald-400"
            icon={
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3 max-w-2xl">
          <QuickActionCard
            title="Add a Location"
            description="Set up a new car wash branch"
            href="/locations"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 4v16m8-8H4" />
              </svg>
            }
          />
          <QuickActionCard
            title="Add a Service"
            description="Create a new wash type"
            href="/services"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 4v16m8-8H4" />
              </svg>
            }
          />
          <QuickActionCard
            title="Invite an Employee"
            description="Add a staff or manager account"
            href="/employees"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            }
          />
          <QuickActionCard
            title="Update Business Profile"
            description="Edit your name, logo, contact info"
            href="/settings"
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            }
          />
        </div>
      </div>

      {/* Recent locations preview */}
      {locations.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
              Your Locations
            </h3>
            <Link href="/locations" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {locations.slice(0, 3).map((loc) => (
              <div key={loc.id} className="glass-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-200 text-sm">{loc.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{loc.city}</p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      loc.isActive
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-slate-700/60 text-slate-400'
                    }`}
                  >
                    {loc.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-3 truncate">{loc.address}</p>
                {loc.dailyCapacity && (
                  <p className="text-xs text-slate-600 mt-1">
                    Capacity: {loc.dailyCapacity} cars/day
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
