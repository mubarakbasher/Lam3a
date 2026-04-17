'use client';

import React from 'react';
import { subDays, startOfMonth, startOfQuarter, startOfYear, format } from 'date-fns';
import { cn } from '@/lib/utils';

interface DateRangeSelectorProps {
  startDate: string;
  endDate: string;
  onRangeChange: (start: string, end: string) => void;
  groupBy?: string;
  onGroupByChange?: (groupBy: string) => void;
  showGroupBy?: boolean;
}

const presets = [
  { label: '7D', getDates: () => ({ start: subDays(new Date(), 7), end: new Date() }) },
  { label: '30D', getDates: () => ({ start: subDays(new Date(), 30), end: new Date() }) },
  { label: 'MTD', getDates: () => ({ start: startOfMonth(new Date()), end: new Date() }) },
  { label: 'QTD', getDates: () => ({ start: startOfQuarter(new Date()), end: new Date() }) },
  { label: 'YTD', getDates: () => ({ start: startOfYear(new Date()), end: new Date() }) },
];

export default function DateRangeSelector({
  startDate,
  endDate,
  onRangeChange,
  groupBy,
  onGroupByChange,
  showGroupBy = false,
}: DateRangeSelectorProps) {
  const activePreset = presets.find((p) => {
    const { start } = p.getDates();
    return format(start, 'yyyy-MM-dd') === startDate;
  });

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex gap-1 p-1 rounded-lg bg-slate-900/60 border border-slate-800">
        {presets.map((preset) => (
          <button
            key={preset.label}
            onClick={() => {
              const { start, end } = preset.getDates();
              onRangeChange(format(start, 'yyyy-MM-dd'), format(end, 'yyyy-MM-dd'));
            }}
            className={cn(
              'px-3 py-1.5 rounded-md text-xs font-medium transition-all',
              activePreset?.label === preset.label
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50',
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="date"
          value={startDate}
          onChange={(e) => onRangeChange(e.target.value, endDate)}
          className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
        />
        <span className="text-slate-500 text-sm">to</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => onRangeChange(startDate, e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
        />
      </div>

      {showGroupBy && onGroupByChange && (
        <div className="flex gap-1 p-1 rounded-lg bg-slate-900/60 border border-slate-800">
          {['day', 'week', 'month'].map((g) => (
            <button
              key={g}
              onClick={() => onGroupByChange(g)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-all capitalize',
                groupBy === g
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50',
              )}
            >
              {g}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
