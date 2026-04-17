'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { analyticsApi } from '@/lib/api';
import { RevenueOverview, TimeSeriesPoint, LocationRevenue, ServiceRevenue, PaymentMethodData, ProfitLossData } from '@/types';
import { formatCurrency } from '@/lib/utils';
import StatCard from './StatCard';
import { CHART_COLORS, tooltipStyle, axisStyle, gridStyle, formatCurrencyShort } from './ChartTheme';

interface RevenueTabProps {
  startDate: string;
  endDate: string;
  groupBy: string;
}

export default function RevenueTab({ startDate, endDate, groupBy }: RevenueTabProps) {
  const [overview, setOverview] = useState<RevenueOverview | null>(null);
  const [timeSeries, setTimeSeries] = useState<TimeSeriesPoint[]>([]);
  const [byLocation, setByLocation] = useState<LocationRevenue[]>([]);
  const [byService, setByService] = useState<ServiceRevenue[]>([]);
  const [byPayment, setByPayment] = useState<PaymentMethodData[]>([]);
  const [profitLoss, setProfitLoss] = useState<ProfitLossData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [ovRes, tsRes, locRes, svcRes, pmRes, plRes] = await Promise.all([
        analyticsApi.getRevenueOverview(startDate, endDate),
        analyticsApi.getRevenueByPeriod(startDate, endDate, groupBy),
        analyticsApi.getRevenueByLocation(startDate, endDate),
        analyticsApi.getRevenueByService(startDate, endDate),
        analyticsApi.getPaymentMethodBreakdown(startDate, endDate),
        analyticsApi.getProfitLoss(startDate, endDate),
      ]);
      setOverview(ovRes.data);
      setTimeSeries(tsRes.data);
      setByLocation(locRes.data);
      setByService(svcRes.data);
      setByPayment(pmRes.data);
      setProfitLoss(plRes.data);
    } catch { /* handled by empty state */ }
    finally { setIsLoading(false); }
  }, [startDate, endDate, groupBy]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (isLoading) {
    return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Revenue"
            value={formatCurrency(overview.totalRevenue)}
            change={overview.revenueChange}
            color="text-emerald-400"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <StatCard
            title="Total Bookings"
            value={String(overview.totalBookings)}
            change={overview.bookingsChange}
            color="text-cyan-400"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
          />
          <StatCard
            title="Avg Revenue / Car"
            value={formatCurrency(overview.avgRevenuePerCar)}
            color="text-sky-400"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
          />
          <StatCard
            title="Tips Received"
            value={formatCurrency(overview.totalTips)}
            color="text-purple-400"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
          />
        </div>
      )}

      {/* Revenue Over Time */}
      {timeSeries.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Revenue Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeSeries}>
              <CartesianGrid {...gridStyle} />
              <XAxis dataKey="period" {...axisStyle} tickFormatter={(v) => new Date(v).toLocaleDateString('en', { month: 'short', day: 'numeric' })} />
              <YAxis {...axisStyle} tickFormatter={formatCurrencyShort} />
              <Tooltip {...tooltipStyle} formatter={(v: any) => [formatCurrency(Number(v)), 'Revenue']} labelFormatter={(l) => new Date(l).toLocaleDateString()} />
              <Line type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Two-column: Location + Service */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Location */}
        {byLocation.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Revenue by Location</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={byLocation} layout="vertical">
                <CartesianGrid {...gridStyle} />
                <XAxis type="number" {...axisStyle} tickFormatter={formatCurrencyShort} />
                <YAxis type="category" dataKey="locationName" {...axisStyle} width={120} />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [formatCurrency(Number(v)), 'Revenue']} />
                <Bar dataKey="revenue" fill="#06b6d4" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Revenue by Service */}
        {byService.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Revenue by Service</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={byService} dataKey="revenue" nameKey="serviceName" cx="50%" cy="50%" outerRadius={90} label={({ name, payload }: any) => `${name} (${payload?.percentage ?? 0}%)`} labelLine={false}>
                  {byService.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} formatter={(v: any) => formatCurrency(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Two-column: Payment Methods + P&L */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {byPayment.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Payment Methods</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={byPayment} dataKey="count" nameKey="method" cx="50%" cy="50%" outerRadius={90} label={({ name, payload }: any) => `${name} (${payload?.percentage ?? 0}%)`} labelLine={false}>
                  {byPayment.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {profitLoss && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Profit & Loss</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400">Revenue</span>
                <span className="text-emerald-400 font-semibold">{formatCurrency(profitLoss.revenue)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400">Staff Costs</span>
                <span className="text-red-400 font-semibold">-{formatCurrency(profitLoss.staffCosts)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400">Discounts Given</span>
                <span className="text-amber-400 font-semibold">-{formatCurrency(profitLoss.discounts)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400">Tips Collected</span>
                <span className="text-purple-400 font-semibold">+{formatCurrency(profitLoss.tips)}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-t-2 border-slate-700">
                <span className="text-slate-200 font-bold text-lg">Net Profit</span>
                <span className={`font-bold text-xl ${profitLoss.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {formatCurrency(profitLoss.netProfit)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
