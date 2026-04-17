export const CHART_COLORS = ['#06b6d4', '#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'];

export const tooltipStyle = {
  contentStyle: {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '12px',
    color: '#e2e8f0',
    fontSize: '13px',
  },
  labelStyle: { color: '#94a3b8' },
};

export const axisStyle = {
  tick: { fill: '#94a3b8', fontSize: 12 },
  axisLine: { stroke: '#334155' },
  tickLine: { stroke: '#334155' },
};

export const gridStyle = {
  strokeDasharray: '3 3',
  stroke: '#1e293b',
};

export function formatCurrencyShort(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return value.toFixed(0);
}

export function formatHour(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}
