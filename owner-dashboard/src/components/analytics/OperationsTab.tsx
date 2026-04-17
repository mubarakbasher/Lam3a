'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { analyticsApi, locationsApi } from '@/lib/api';
import { CarsWashedPoint, PeakHourData, BookingStatsData, Location } from '@/types';
import StatCard from './StatCard';
import { CHART_COLORS, tooltipStyle, axisStyle, gridStyle, formatHour } from './ChartTheme';

interface OperationsTabProps {
  startDate: string;
  endDate: string;
  groupBy: string;
}

export default function OperationsTab({ startDate, endDate, groupBy }: OperationsTabProps) {
  const [carsWashed, setCarsWashed] = useState<CarsWashedPoint[]>([]);
  const [peakHours, setPeakHours] = useState<PeakHourData[]>([]);
  const [bookingStats, setBookingStats] = useState<BookingStatsData | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [cwRes, phRes, bsRes, locRes] = await Promise.all([
        analyticsApi.getCarsWashed(startDate, endDate, groupBy, selectedLocation || undefined),
        analyticsApi.getPeakHours(startDate, endDate),
        analyticsApi.getBookingStats(startDate, endDate),
        locationsApi.list(),
      ]);
      setCarsWashed(cwRes.data);
      setPeakHours(phRes.data);
      setBookingStats(bsRes.data);
      setLocations(locRes.data);
    } catch { /* empty state */ }
    finally { setIsLoading(false); }
  }, [startDate, endDate, groupBy, selectedLocation]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (isLoading) {
    return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  const totalCars = carsWashed.reduce((sum, p) => sum + p.count, 0);
  const statusColors: Record<string, string> = {
    completed: '#10b981',
    cancelled: '#ef4444',
    no_show: '#f59e0b',
    pending: '#94a3b8',
    confirmed: '#06b6d4',
    in_progress: '#8b5cf6',
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Cars Washed"
          value={String(totalCars)}
          color="text-cyan-400"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>}
        />
        <StatCard
          title="Completion Rate"
          value={`${bookingStats?.completionRate ?? 0}%`}
          color="text-emerald-400"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <StatCard
          title="Total Bookings"
          value={String(bookingStats?.total ?? 0)}
          color="text-sky-400"
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
        />
      </div>

      {/* Cars Washed Chart */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-300">Cars Washed Per Period</h3>
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
          >
            <option value="">All Locations</option>
            {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>
        {carsWashed.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={carsWashed}>
              <CartesianGrid {...gridStyle} />
              <XAxis dataKey="period" {...axisStyle} tickFormatter={(v) => new Date(v).toLocaleDateString('en', { month: 'short', day: 'numeric' })} />
              <YAxis {...axisStyle} />
              <Tooltip {...tooltipStyle} labelFormatter={(l) => new Date(l).toLocaleDateString()} />
              <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Cars Washed" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-center text-slate-500 py-12">No data for this period</p>
        )}
      </div>

      {/* Two-column: Peak Hours + Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {peakHours.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Peak Hours</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={peakHours}>
                <CartesianGrid {...gridStyle} />
                <XAxis dataKey="hour" {...axisStyle} tickFormatter={formatHour} />
                <YAxis {...axisStyle} />
                <Tooltip {...tooltipStyle} labelFormatter={(h) => formatHour(h as number)} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Bookings" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {bookingStats && bookingStats.byStatus.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Booking Status Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={bookingStats.byStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={90} label={({ name, value }: any) => `${name} (${value})`} labelLine={false}>
                  {bookingStats.byStatus.map((entry, i) => <Cell key={i} fill={statusColors[entry.status] || CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
