'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

const pageTitles: Record<string, { title: string; description: string }> = {
  '/': { title: 'Overview', description: 'Welcome back — here\'s what\'s happening' },
  '/locations': { title: 'Locations', description: 'Manage your car wash branches and operating hours' },
  '/services': { title: 'Services', description: 'Configure wash types, pricing, and durations' },
  '/employees': { title: 'Employees', description: 'Manage your team members and their assignments' },
  '/settings': { title: 'Settings', description: 'Configure your business profile and preferences' },
};

export default function Header() {
  const pathname = usePathname();

  const getPageInfo = () => {
    // Exact match first
    if (pageTitles[pathname]) return pageTitles[pathname];
    // Prefix match
    for (const key of Object.keys(pageTitles)) {
      if (key !== '/' && pathname.startsWith(key)) return pageTitles[key];
    }
    return { title: 'Dashboard', description: '' };
  };

  const { title, description } = getPageInfo();

  return (
    <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/60">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">{title}</h2>
          {description && (
            <p className="text-sm text-slate-500 mt-0.5">{description}</p>
          )}
        </div>

        {/* Right side: notification bell + current date */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-slate-500">
              {new Intl.DateTimeFormat('en-EG', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              }).format(new Date())}
            </p>
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <button
            className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Notifications"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-cyan-500 ring-2 ring-slate-950" />
          </button>
        </div>
      </div>
    </header>
  );
}
