'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export default function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
  size = 'md',
  className,
}: ToggleProps) {
  const trackSize = size === 'sm' ? 'w-8 h-4' : 'w-11 h-6';
  const thumbSize = size === 'sm' ? 'w-3 h-3' : 'w-5 h-5';
  const thumbTranslate = size === 'sm'
    ? (checked ? 'translate-x-4' : 'translate-x-0.5')
    : (checked ? 'translate-x-5' : 'translate-x-0.5');

  return (
    <label
      className={cn(
        'inline-flex items-center gap-2 cursor-pointer select-none',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div
          className={cn(
            'rounded-full transition-colors duration-200',
            trackSize,
            checked ? 'bg-cyan-500' : 'bg-slate-700'
          )}
        />
        <div
          className={cn(
            'absolute top-0.5 rounded-full bg-white shadow-md transition-transform duration-200',
            thumbSize,
            thumbTranslate
          )}
        />
      </div>
      {label && (
        <span className="text-sm text-slate-300">{label}</span>
      )}
    </label>
  );
}
