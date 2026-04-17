'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { analyticsApi } from '@/lib/api';
import { StaffPerformanceData } from '@/types';
import Table from '@/components/ui/Table';
import { formatCurrency } from '@/lib/utils';
import { tooltipStyle, axisStyle, gridStyle } from './ChartTheme';

interface StaffTabProps {
  startDate: string;
  endDate: string;
}

export default function StaffTab({ startDate, endDate }: StaffTabProps) {
  const [staff, setStaff] = useState<StaffPerformanceData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await analyticsApi.getStaffPerformance(startDate, endDate);
      setStaff(res.data);
    } catch { /* empty state */ }
    finally { setIsLoading(false); }
  }, [startDate, endDate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <div className="space-y-6">
      {/* Staff Performance Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Staff Performance</h3>
        <Table<StaffPerformanceData>
          columns={[
            { key: 'name', header: 'Name', render: (s) => <span className="font-medium text-slate-200">{s.name}</span> },
            { key: 'bookingsCompleted', header: 'Bookings', render: (s) => <span className="text-cyan-400 font-semibold">{s.bookingsCompleted}</span> },
            { key: 'avgTimeMinutes', header: 'Avg Time', render: (s) => <span className="text-slate-300">{s.avgTimeMinutes} min</span> },
            { key: 'totalRevenue', header: 'Revenue', render: (s) => <span className="text-emerald-400 font-semibold">{formatCurrency(s.totalRevenue)}</span> },
            {
              key: 'avgRating', header: 'Rating', render: (s) => (
                <div className="flex items-center gap-1">
                  {s.avgRating !== null ? (
                    <>
                      <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                      <span className="text-amber-400 font-semibold">{s.avgRating}</span>
                    </>
                  ) : (
                    <span className="text-slate-500 text-sm">No reviews</span>
                  )}
                </div>
              ),
            },
          ]}
          data={staff}
          keyExtractor={(s) => s.staffId}
          isLoading={isLoading}
          emptyMessage="No staff performance data"
          emptyDescription="Staff data will appear once bookings are completed"
        />
      </div>

      {/* Staff Comparison Chart */}
      {staff.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Bookings by Staff</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={staff} layout="vertical">
              <CartesianGrid {...gridStyle} />
              <XAxis type="number" {...axisStyle} />
              <YAxis type="category" dataKey="name" {...axisStyle} width={120} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="bookingsCompleted" fill="#06b6d4" radius={[0, 4, 4, 0]} name="Bookings" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
