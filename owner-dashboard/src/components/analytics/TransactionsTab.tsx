'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { analyticsApi } from '@/lib/api';
import { TransactionLogItem } from '@/types';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { exportToCSV, exportToPDF } from './ExportUtils';

interface TransactionsTabProps {
  startDate: string;
  endDate: string;
}

const statusVariant = (status: string) => {
  switch (status) {
    case 'success': return 'active' as const;
    case 'pending': return 'warning' as const;
    case 'failed': return 'danger' as const;
    case 'refunded': return 'info' as const;
    default: return 'inactive' as const;
  }
};

export default function TransactionsTab({ startDate, endDate }: TransactionsTabProps) {
  const [transactions, setTransactions] = useState<TransactionLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [providerFilter, setProviderFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await analyticsApi.getTransactions({
        page,
        limit: 20,
        status: statusFilter || undefined,
        provider: providerFilter || undefined,
        startDate,
        endDate,
      });
      setTransactions(res.data.data);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch { /* empty state */ }
    finally { setIsLoading(false); }
  }, [page, statusFilter, providerFilter, startDate, endDate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleExportCSV = () => {
    exportToCSV(
      transactions.map((t) => ({
        Date: new Date(t.createdAt).toLocaleString(),
        Amount: t.amount,
        Currency: t.currency,
        Provider: t.provider,
        Status: t.status,
        Customer: t.customerName || 'N/A',
        'Booking ID': t.bookingId,
      })),
      `transactions-${startDate}-${endDate}`,
    );
  };

  const handleExportPDF = () => {
    exportToPDF(
      transactions as unknown as Record<string, unknown>[],
      [
        { header: 'Date', key: 'createdAt' },
        { header: 'Amount', key: 'amount' },
        { header: 'Provider', key: 'provider' },
        { header: 'Status', key: 'status' },
        { header: 'Customer', key: 'customerName' },
      ],
      `Payment Transactions`,
    );
  };

  return (
    <div className="space-y-4">
      {/* Filters & Export */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
        >
          <option value="">All Statuses</option>
          <option value="success">Success</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>

        <select
          value={providerFilter}
          onChange={(e) => { setProviderFilter(e.target.value); setPage(1); }}
          className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
        >
          <option value="">All Providers</option>
          <option value="cash">Cash</option>
          <option value="paymob">Paymob</option>
          <option value="fawry">Fawry</option>
        </select>

        <div className="flex-1" />

        <span className="text-sm text-slate-400">{total} transactions</span>

        <Button variant="secondary" size="sm" onClick={handleExportCSV}>
          Export CSV
        </Button>
        <Button variant="secondary" size="sm" onClick={handleExportPDF}>
          Export PDF
        </Button>
      </div>

      {/* Table */}
      <Table<TransactionLogItem>
        columns={[
          { key: 'createdAt', header: 'Date', render: (t) => <span className="text-sm text-slate-300">{formatDate(t.createdAt)}</span> },
          { key: 'customerName', header: 'Customer', render: (t) => <span className="text-slate-200">{t.customerName || 'N/A'}</span> },
          { key: 'amount', header: 'Amount', render: (t) => <span className="text-emerald-400 font-semibold">{formatCurrency(t.amount)} {t.currency}</span> },
          { key: 'provider', header: 'Provider', render: (t) => <span className="text-slate-300 capitalize">{t.provider}</span> },
          { key: 'status', header: 'Status', render: (t) => <Badge variant={statusVariant(t.status)}>{t.status}</Badge> },
        ]}
        data={transactions}
        keyExtractor={(t) => t.id}
        isLoading={isLoading}
        emptyMessage="No transactions found"
        emptyDescription="Transactions will appear here once payments are processed"
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            Previous
          </Button>
          <span className="text-sm text-slate-400">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
