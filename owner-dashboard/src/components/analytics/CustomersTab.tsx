'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { analyticsApi } from '@/lib/api';
import { RetentionData, LoyaltyEffectivenessData } from '@/types';
import StatCard from './StatCard';
import { CHART_COLORS, tooltipStyle, axisStyle, gridStyle } from './ChartTheme';

const tierColors: Record<string, string> = {
  bronze: '#CD7F32',
  silver: '#94a3b8',
  gold: '#eab308',
  platinum: '#a78bfa',
};

interface CustomersTabProps {
  startDate: string;
  endDate: string;
}

export default function CustomersTab({ startDate, endDate }: CustomersTabProps) {
  const [retention, setRetention] = useState<RetentionData[]>([]);
  const [loyalty, setLoyalty] = useState<LoyaltyEffectivenessData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [retRes, loyRes] = await Promise.all([
        analyticsApi.getCustomerRetention(startDate, endDate),
        analyticsApi.getLoyaltyEffectiveness(startDate, endDate),
      ]);
      setRetention(retRes.data);
      setLoyalty(loyRes.data);
    } catch { /* empty state */ }
    finally { setIsLoading(false); }
  }, [startDate, endDate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (isLoading) {
    return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  const avgRetention = retention.length > 0
    ? Math.round(retention.reduce((sum, r) => sum + r.retentionRate, 0) / retention.length * 10) / 10
    : 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Avg Retention Rate"
          value={`${avgRetention}%`}
          color="text-emerald-400"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <StatCard
          title="Points Earned"
          value={String(loyalty?.totalEarned ?? 0)}
          color="text-cyan-400"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>}
        />
        <StatCard
          title="Redemption Rate"
          value={`${loyalty?.redemptionRate ?? 0}%`}
          color="text-purple-400"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>}
        />
      </div>

      {/* Customer Retention Chart */}
      {retention.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Customer Retention (New vs Returning)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={retention}>
              <CartesianGrid {...gridStyle} />
              <XAxis dataKey="month" {...axisStyle} tickFormatter={(v) => new Date(v).toLocaleDateString('en', { month: 'short', year: '2-digit' })} />
              <YAxis {...axisStyle} />
              <Tooltip {...tooltipStyle} labelFormatter={(l) => new Date(l).toLocaleDateString('en', { month: 'long', year: 'numeric' })} />
              <Legend />
              <Area type="monotone" dataKey="returningCustomers" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.3} name="Returning" />
              <Area type="monotone" dataKey="newCustomers" stackId="1" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.3} name="New" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Two-column: Tier Distribution + Points Over Time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loyalty && loyalty.tierDistribution.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Loyalty Tier Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={loyalty.tierDistribution} dataKey="count" nameKey="tier" cx="50%" cy="50%" outerRadius={90} label={({ name, value }: any) => `${name} (${value})`} labelLine={false}>
                  {loyalty.tierDistribution.map((entry, i) => <Cell key={i} fill={tierColors[entry.tier] || CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {loyalty && loyalty.pointsOverTime.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Points Earned vs Redeemed</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={loyalty.pointsOverTime}>
                <CartesianGrid {...gridStyle} />
                <XAxis dataKey="month" {...axisStyle} tickFormatter={(v) => new Date(v).toLocaleDateString('en', { month: 'short' })} />
                <YAxis {...axisStyle} />
                <Tooltip {...tooltipStyle} labelFormatter={(l) => new Date(l).toLocaleDateString('en', { month: 'long', year: 'numeric' })} />
                <Legend />
                <Bar dataKey="earned" fill="#10b981" radius={[4, 4, 0, 0]} name="Earned" />
                <Bar dataKey="redeemed" fill="#ef4444" radius={[4, 4, 0, 0]} name="Redeemed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
