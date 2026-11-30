'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FileText,
  FolderArchive,
  BellRing,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Building2,
  FileCheck2,
} from 'lucide-react';
import { useDocFlowStore } from '@/lib/store';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isMobile?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ isMobile = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { isSidebarCollapsed, toggleSidebar, metrics, user } = useDocFlowStore();

  const collapsed = !isMobile && isSidebarCollapsed;

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      active: pathname === '/' || pathname === '/dashboard',
      badge: null,
    },
    {
      name: 'Clients',
      href: '/clients',
      icon: Users,
      active: pathname.startsWith('/clients'),
      badge: metrics.totalClients,
    },
    {
      name: 'Document Requests',
      href: '/requests',
      icon: FileText,
      active: pathname.startsWith('/requests'),
      badge: metrics.pendingDocuments > 0 ? `${metrics.pendingDocuments}` : null,
      badgeVariant: metrics.overdueRequests > 0 ? 'bg-rose-500' : 'bg-blue-600',
      phaseBadge: 'Phase 2',
    },
    {
      name: 'Documents',
      href: '/documents',
      icon: FolderArchive,
      active: pathname.startsWith('/documents'),
      badge: metrics.documentsReceived > 0 ? `${metrics.documentsReceived}` : null,
      badgeVariant: 'bg-emerald-600',
      phaseBadge: 'Phase 2',
    },
    {
      name: 'Reminders',
      href: '/reminders',
      icon: BellRing,
      active: pathname.startsWith('/reminders'),
      badge: metrics.overdueRequests > 0 ? `${metrics.overdueRequests} overdue` : null,
      badgeVariant: 'bg-amber-600',
      phaseBadge: 'Phase 2',
    },
    {
      name: 'Analytics',
      href: '/analytics',
      icon: BarChart3,
      active: pathname.startsWith('/analytics'),
      badge: null,
      phaseBadge: 'Phase 3',
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: Settings,
      active: pathname.startsWith('/settings'),
      badge: null,
    },
  ];

  return (
    <aside
      className={cn(
        'flex flex-col bg-[#0F172A] text-slate-300 transition-all duration-300 z-30 select-none border-r border-slate-800',
        isMobile ? 'w-72 h-full' : collapsed ? 'w-19 min-h-screen' : 'w-64 min-h-screen'
      )}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80">
        <Link 
          href="/dashboard"
          onClick={() => isMobile && onCloseMobile && onCloseMobile()}
          className="flex items-center gap-3 group overflow-hidden"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-md shadow-blue-500/20 shrink-0 group-hover:scale-105 transition-transform">
            <FileCheck2 className="w-5 h-5" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="flex flex-col">
              <span className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                DocFlow
                <span className="text-[10px] font-semibold bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded-full border border-blue-500/30">
                  CPA
                </span>
              </span>
              <span className="text-[11px] text-slate-400 font-medium">Document Collection</span>
            </div>
          )}
        </Link>

        {!isMobile && (
          <button
            onClick={toggleSidebar}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Workspace Switcher / Firm Identifier */}
      {(!collapsed || isMobile) && (
        <div className="px-4 py-3 border-b border-slate-800/60 bg-slate-900/50">
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-slate-800/60 border border-slate-700/50 text-xs">
            <Building2 className="w-4 h-4 text-blue-400 shrink-0" />
            <div className="truncate flex-1">
              <p className="font-medium text-slate-200 truncate">
                {user?.firmName || 'Apex Accounting Partners'}
              </p>
              <p className="text-[10px] text-slate-400">Standard Practice Tier</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation List */}
      <nav className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
        <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider px-3 mb-2">
          {(!collapsed || isMobile) ? 'Operations' : '•••'}
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.active;

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => isMobile && onCloseMobile && onCloseMobile()}
              title={collapsed ? item.name : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative',
                isActive
                  ? 'bg-blue-600 text-white shadow-sm font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              )}
            >
              <Icon className={cn('w-4.5 h-4.5 shrink-0 transition-colors', isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200')} />
              
              {(!collapsed || isMobile) && (
                <div className="flex items-center justify-between flex-1 truncate">
                  <span className="truncate">{item.name}</span>
                  <div className="flex items-center gap-1.5 ml-2">
                    {item.badge && (
                      <span
                        className={cn(
                          'text-[11px] font-semibold px-2 py-0.5 rounded-full text-white',
                          item.badgeVariant || (isActive ? 'bg-blue-700' : 'bg-slate-700')
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.phaseBadge && (
                      <span className="text-[9px] font-medium text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                        {item.phaseBadge}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info / User Account */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/40">
        {(!collapsed || isMobile) ? (
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-slate-800/40 border border-slate-800">
            <div className="w-8 h-8 rounded-full bg-blue-700 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'SJ'}
            </div>
            <div className="truncate flex-1">
              <p className="text-xs font-semibold text-slate-200 truncate">{user?.name || 'Sarah Jenkins, CPA'}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.role || 'Senior Partner'}</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <div 
              title={user?.name || 'Sarah Jenkins, CPA'}
              className="w-8 h-8 rounded-full bg-blue-700 flex items-center justify-center text-xs font-bold text-white"
            >
              SJ
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
