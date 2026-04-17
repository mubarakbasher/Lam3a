import React from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant =
  | 'active'
  | 'inactive'
  | 'owner'
  | 'manager'
  | 'staff'
  | 'customer'
  | 'default'
  | 'info'
  | 'warning'
  | 'danger'
  | 'success';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  active: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  inactive: 'bg-slate-700/60 text-slate-400 border border-slate-600/50',
  owner: 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
  manager: 'bg-sky-500/15 text-sky-400 border border-sky-500/30',
  staff: 'bg-teal-500/15 text-teal-400 border border-teal-500/30',
  customer: 'bg-slate-600/30 text-slate-400 border border-slate-500/30',
  default: 'bg-slate-700/60 text-slate-300 border border-slate-600/50',
  info: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  warning: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  danger: 'bg-red-500/15 text-red-400 border border-red-500/30',
  success: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
};

export default function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

// ─── Role Badge helper ────────────────────────────────────────────────────────

export function RoleBadge({ role }: { role: string }) {
  const variantMap: Record<string, BadgeVariant> = {
    OWNER: 'owner',
    MANAGER: 'manager',
    STAFF: 'staff',
    CUSTOMER: 'customer',
    SAAS_ADMIN: 'danger',
  };

  return (
    <Badge variant={variantMap[role] || 'default'}>
      {role.charAt(0) + role.slice(1).toLowerCase()}
    </Badge>
  );
}

// ─── Status Badge helper ──────────────────────────────────────────────────────

export function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? 'active' : 'inactive'}>
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full me-1.5',
          isActive ? 'bg-emerald-400' : 'bg-slate-500'
        )}
      />
      {isActive ? 'Active' : 'Inactive'}
    </Badge>
  );
}
