'use client';

import React, { useState } from 'react';
import { format, subDays } from 'date-fns';
import { cn } from '@/lib/utils';
import DateRangeSelector from '@/components/analytics/DateRangeSelector';
import RevenueTab from '@/components/analytics/RevenueTab';
import OperationsTab from '@/components/analytics/OperationsTab';
import StaffTab from '@/components/analytics/StaffTab';
import CustomersTab from '@/components/analytics/CustomersTab';
import TransactionsTab from '@/components/analytics/TransactionsTab';

type AnalyticsTab = 'revenue' | 'operations' | 'staff' | 'customers' | 'transactions';

const tabs: { key: AnalyticsTab; label: string }[] = [
  { key: 'revenue', label: 'Revenue' },
  { key: 'operations', label: 'Operations' },
  { key: 'staff', label: 'Staff' },
  { key: 'customers', label: 'Customers' },
  { key: 'transactions', label: 'Transactions' },
];

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('revenue');
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [groupBy, setGroupBy] = useState('day');

  const showGroupBy = activeTab === 'revenue' || activeTab === 'operations';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Analytics</h1>
        <p className="text-sm text-slate-400 mt-1">Track revenue, operations, staff performance, and customer insights</p>
      </div>

      {/* Date Range Selector */}
      <DateRangeSelector
        startDate={startDate}
        endDate={endDate}
        onRangeChange={(s, e) => { setStartDate(s); setEndDate(e); }}
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
        showGroupBy={showGroupBy}
      />

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-slate-900/60 border border-slate-800 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.key
                ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'revenue' && <RevenueTab startDate={startDate} endDate={endDate} groupBy={groupBy} />}
      {activeTab === 'operations' && <OperationsTab startDate={startDate} endDate={endDate} groupBy={groupBy} />}
      {activeTab === 'staff' && <StaffTab startDate={startDate} endDate={endDate} />}
      {activeTab === 'customers' && <CustomersTab startDate={startDate} endDate={endDate} />}
      {activeTab === 'transactions' && <TransactionsTab startDate={startDate} endDate={endDate} />}
    </div>
  );
}
