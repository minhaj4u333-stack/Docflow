'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  FileText,
  FolderArchive,
  Plus,
  Search,
  Bell,
  Layers,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  Menu,
  X,
  Sparkles,
  BellRing,
  BarChart3,
  Settings,
  Check,
  CalendarClock,
  MessageSquareText,
  ClipboardList,
} from 'lucide-react';
import { useDocFlowStore } from '@/lib/store';
import { RequestWizardModal } from '@/components/requests/RequestWizardModal';
import { formatDateTime } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  actions?: React.ReactNode;
}

export function AppShell({ children, title, subtitle, breadcrumbs, actions }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    metrics,
    requests,
    clients,
    reminders,
    notifications,
    settings,
    toast,
    resetDemoData,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearToast,
  } = useDocFlowStore();
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const globalSearchRef = useRef<HTMLInputElement>(null);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, active: pathname === '/dashboard' },
    { name: 'Clients', href: '/clients', icon: Users, active: pathname.startsWith('/clients'), badge: metrics.totalClients },
    {
      name: 'Document Requests',
      href: '/requests',
      icon: FileText,
      active: pathname.startsWith('/requests'),
      badge: (metrics.pendingRequests + metrics.overdueRequests) || null,
      badgeColor: metrics.overdueRequests > 0 ? 'bg-rose-500 text-white' : 'bg-blue-600 text-white',
    },
    {
      name: 'Documents Library',
      href: '/documents',
      icon: FolderArchive,
      active: pathname.startsWith('/documents'),
      badge: metrics.documentsAwaitingReview || null,
      badgeColor: 'bg-amber-500 text-white',
    },
    { name: 'Reminders', href: '/reminders', icon: BellRing, active: pathname.startsWith('/reminders'), badge: reminders.filter((reminder) => reminder.status === 'Scheduled').length || null },
    { name: 'Templates', href: '/templates', icon: ClipboardList, active: pathname.startsWith('/templates') },
    { name: 'Schedules', href: '/schedules', icon: CalendarClock, active: pathname.startsWith('/schedules') },
    { name: 'Communications', href: '/communications', icon: MessageSquareText, active: pathname.startsWith('/communications') },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, active: pathname.startsWith('/analytics') },
    { name: 'Notifications', href: '/notifications', icon: Bell, active: pathname.startsWith('/notifications'), badge: notifications.filter((notification) => !notification.read).length || null },
    { name: 'Settings', href: '/settings', icon: Settings, active: pathname.startsWith('/settings') },
  ];

  const matchingClients = globalSearch.trim()
    ? clients.filter((client) =>
        [client.name, client.company, client.email].some((value) =>
          value.toLowerCase().includes(globalSearch.toLowerCase())
        )
      )
    : [];
  const matchingGlobalRequests = globalSearch.trim()
    ? requests.filter((request) =>
        [request.title, request.clientName, request.clientCompany].some((value) =>
          value.toLowerCase().includes(globalSearch.toLowerCase())
        )
      )
    : [];
  const matchingDocuments = globalSearch.trim()
    ? requests.flatMap((request) =>
        request.requirements
          .filter((document) =>
            [document.title, document.file?.name || '', request.clientCompany].some((value) =>
              value.toLowerCase().includes(globalSearch.toLowerCase())
            )
          )
          .map((document) => ({ ...document, requestId: request.id, clientCompany: request.clientCompany }))
      )
    : [];
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setShowSearchModal(true);
      }
      if (event.key === 'Escape') {
        setShowSearchModal(false);
        setShowNotifications(false);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => {
    if (showSearchModal) globalSearchRef.current?.focus();
  }, [showSearchModal]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => clearToast(toast.id), 3500);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  const handleResetData = () => {
    if (confirm('Reset all demo data, settings, and reminder history to the sample state?')) {
      resetDemoData();
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800 bg-slate-950/40">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg text-white tracking-tight">DocFlow</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">Demo</span>
              </div>
              <p className="text-[11px] text-slate-400">Accountant Hub</p>
            </div>
          </Link>
          <button onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation menu" className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Request CTA */}
        <div className="p-4">
          <button
            onClick={() => { setIsWizardOpen(true); setMobileMenuOpen(false); }}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/25 transition-all text-sm group"
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
            <span>Create Request</span>
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${item.active ? 'text-blue-400' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge ? (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${item.badgeColor || 'bg-slate-800 text-slate-300'}`}>
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}

          {/* Client Portal Sandbox Box */}
          <div className="pt-4 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Client Portal</div>
          <div className="px-2 pb-2">
            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 text-xs">
              <div className="flex items-center gap-1.5 text-blue-300 font-medium mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Test Client Uploads</span>
              </div>
              <p className="text-slate-400 text-[11px] mb-2 leading-relaxed">Open a simulated client portal (no sidebar):</p>
              {requests.length > 0 && (
                <Link href={`/portal/${requests[0].token}`} target="_blank" className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-400 hover:text-blue-300 hover:underline">
                  <span>{requests[0].clientCompany.slice(0, 18)}...</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/30 space-y-3">
          <div className="flex items-center justify-between px-2 text-xs text-slate-400">
            <span className="truncate">{settings.workspace.firmName}</span>
            <button onClick={handleResetData} className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-blue-400">
              <RotateCcw className="w-3 h-3" />
              <span>Reset Demo</span>
            </button>
          </div>
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center font-bold text-xs text-white">{settings.profile.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
            <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{settings.profile.name}</p>
              <p className="text-[11px] text-slate-400 truncate">Lead Accountant</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            <button onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation menu" className="p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden">
              <Menu className="w-5 h-5" />
            </button>
            {/* Global Search */}
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <button onClick={() => setShowSearchModal(true)} aria-label="Open global search" className="flex w-full items-center gap-2 rounded-lg border border-transparent bg-slate-100 py-1.5 pl-9 pr-3 text-left text-sm text-slate-500 transition-all hover:border-slate-200 hover:bg-white focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                <span className="flex-1">Search clients, requests, documents…</span>
                <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400 sm:inline">Ctrl K</kbd>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-amber-50 rounded-lg text-xs font-medium text-amber-700 border border-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Demo mode</span>
            </div>
            {/* Notifications */}
            <div className="relative">
              <button onClick={() => setShowNotifications(!showNotifications)} aria-label="Open notifications" aria-expanded={showNotifications} className="relative p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-blue-600 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">{unreadCount}</span>}
              </button>
              {showNotifications && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden" onMouseLeave={() => setShowNotifications(false)}>
                  <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <span className="text-sm font-semibold text-slate-800">Notifications</span>
                    {unreadCount > 0 && <button onClick={markAllNotificationsAsRead} className="text-[11px] font-medium text-blue-600 hover:text-blue-700">Mark all read</button>}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? <p className="p-6 text-center text-xs text-slate-500">You are all caught up.</p> : notifications.slice(0, 6).map((notification) => (
                      <button key={notification.id} onClick={() => { markNotificationAsRead(notification.id); if (notification.requestId) router.push(`/requests/${notification.requestId}`); setShowNotifications(false); }} className={`w-full p-3 text-left hover:bg-slate-50 text-xs ${notification.read ? '' : 'bg-blue-50/50'}`}>
                        <div className="flex items-start gap-2">
                          <span className={`mt-1 h-2 w-2 rounded-full shrink-0 ${notification.read ? 'bg-slate-300' : 'bg-blue-600'}`} />
                          <span className="min-w-0">
                            <span className="font-semibold text-slate-800 block">{notification.title}</span>
                            <span className="text-slate-500 block mt-0.5">{notification.message}</span>
                            <span className="text-[10px] text-slate-400 block mt-1">{formatDateTime(notification.timestamp)}</span>
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                  <Link href="/notifications" onClick={() => setShowNotifications(false)} className="block border-t border-slate-100 p-3 text-center text-xs font-semibold text-blue-600 hover:bg-slate-50">View notification center</Link>
                </div>
              )}
            </div>
            <button onClick={() => setIsWizardOpen(true)} className="hidden sm:inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors shadow-sm">
              <Plus className="w-3.5 h-3.5" />
              <span>New Request</span>
            </button>
          </div>
        </header>

        {/* Page Sub-Header */}
        {(title || breadcrumbs) && (
          <div className="bg-white border-b border-slate-200 px-4 sm:px-8 py-5">
            {breadcrumbs && breadcrumbs.length > 0 && (
              <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
                <Link href="/" className="hover:text-blue-600">Home</Link>
                {breadcrumbs.map((crumb, i) => (
                  <React.Fragment key={i}>
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    {crumb.href ? <Link href={crumb.href} className="hover:text-blue-600">{crumb.label}</Link> : <span className="text-slate-900 font-medium">{crumb.label}</span>}
                  </React.Fragment>
                ))}
              </nav>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                {title && <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>}
                {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
              </div>
              {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
            </div>
          </div>
        )}

        {/* Main Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {showSearchModal && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center bg-slate-950/45 p-4 pt-[12vh]" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowSearchModal(false); }}>
          <section role="dialog" aria-modal="true" aria-label="Global search" className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
              <input ref={globalSearchRef} value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Search clients, requests, and documents…" className="min-w-0 flex-1 text-sm outline-none" aria-label="Search all DocFlow data" />
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-500">ESC</kbd>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-3">
              {!globalSearch.trim() ? <p className="p-6 text-center text-sm text-slate-500">Start typing to search your demo workspace.</p> : (
                <div className="space-y-4">
                  <SearchSection title="Clients" count={matchingClients.length}>
                    {matchingClients.map((client) => <button key={client.id} onClick={() => { setShowSearchModal(false); setGlobalSearch(''); router.push(`/clients/${client.id}`); }} className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-slate-50"><Users className="h-4 w-4 text-slate-400" /><span><span className="block text-sm font-medium">{client.company}</span><span className="text-xs text-slate-500">{client.name} · {client.email}</span></span></button>)}
                  </SearchSection>
                  <SearchSection title="Document requests" count={matchingGlobalRequests.length}>
                    {matchingGlobalRequests.map((request) => <button key={request.id} onClick={() => { setShowSearchModal(false); setGlobalSearch(''); router.push(`/requests/${request.id}`); }} className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-slate-50"><FileText className="h-4 w-4 text-slate-400" /><span><span className="block text-sm font-medium">{request.title}</span><span className="text-xs text-slate-500">{request.clientCompany}</span></span></button>)}
                  </SearchSection>
                  <SearchSection title="Documents" count={matchingDocuments.length}>
                    {matchingDocuments.map((document) => <button key={`${document.requestId}-${document.id}`} onClick={() => { setShowSearchModal(false); setGlobalSearch(''); router.push(`/requests/${document.requestId}`); }} className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-slate-50"><FileText className="h-4 w-4 text-slate-400" /><span><span className="block text-sm font-medium">{document.title}</span><span className="text-xs text-slate-500">{document.clientCompany}</span></span></button>)}
                  </SearchSection>
                  {matchingClients.length + matchingGlobalRequests.length + matchingDocuments.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No matching clients, requests, or documents.</p>}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
      {toast && (
        <div role="status" aria-live="polite" className={`fixed bottom-5 right-5 z-[80] flex max-w-sm items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-lg ${toast.kind === 'error' ? 'border-rose-200 bg-rose-50 text-rose-800' : toast.kind === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white text-slate-800'}`}>
          <Check className="h-4 w-4 shrink-0" />{toast.message}
        </div>
      )}
      <RequestWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />
    </div>
  );
}

function SearchSection({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">{title} · {count}</h3>
      <div>{children}</div>
    </section>
  );
}
