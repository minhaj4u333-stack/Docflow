'use client';

import Link from 'next/link';
import { Bell, CalendarClock, CheckCircle2, FileCheck2, FileText, Settings2, ShieldAlert, Upload } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { useDocFlowStore } from '@/lib/store';
import { NotificationType } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

const notificationIcons: Record<NotificationType, typeof Bell> = {
  'Document uploaded': Upload,
  'Document approved': CheckCircle2,
  'Document rejected': ShieldAlert,
  'Request completed': FileCheck2,
  'Deadline approaching': CalendarClock,
  'Client overdue': FileText,
};

export default function NotificationsPage() {
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    settings,
    updateSettings,
  } = useDocFlowStore();
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const togglePreference = (key: 'emailNotifications' | 'inAppNotifications') => {
    updateSettings({
      ...settings,
      preferences: { ...settings.preferences, [key]: !settings.preferences[key] },
    });
  };

  return (
    <AppShell
      title="Notifications"
      subtitle="Stay on top of uploads, reviews, and deadlines across your workspace."
      actions={unreadCount > 0 ? <Button variant="outline" size="sm" onClick={markAllNotificationsAsRead}>Mark all as read</Button> : undefined}
    >
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-4 sm:p-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Activity inbox</h2>
              <p className="mt-1 text-xs text-slate-500">{unreadCount} unread · {notifications.length} total</p>
            </div>
            {unreadCount > 0 && <Button className="sm:hidden" size="sm" variant="ghost" onClick={markAllNotificationsAsRead}>Mark all read</Button>}
          </div>
          {notifications.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="mx-auto h-9 w-9 text-slate-300" />
              <h3 className="mt-3 text-sm font-semibold text-slate-800">You are all caught up</h3>
              <p className="mt-1 text-xs text-slate-500">New activity will appear here in demo mode.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((notification) => {
                const Icon = notificationIcons[notification.type];
                const content = <div className="flex gap-3">
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${notification.read ? 'bg-slate-100 text-slate-500' : 'bg-blue-50 text-blue-700'}`}><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-800">{notification.title}</span>
                      {!notification.read && <span className="h-2 w-2 rounded-full bg-blue-600" />}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-slate-600">{notification.message}</span>
                    <span className="mt-2 block text-[10px] text-slate-400">{notification.type} · {formatDateTime(notification.timestamp)}</span>
                  </span>
                </div>;
                return (
                  <article key={notification.id} className={`p-4 sm:p-5 ${notification.read ? '' : 'bg-blue-50/30'}`}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                      {notification.requestId ? (
                        <Link href={`/requests/${notification.requestId}`} onClick={() => markNotificationAsRead(notification.id)} className="min-w-0 flex-1 rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-blue-500">{content}</Link>
                      ) : <div className="min-w-0 flex-1">{content}</div>}
                      {!notification.read && <button onClick={() => markNotificationAsRead(notification.id)} className="self-end rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:self-center">Mark read</button>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Settings2 className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-bold text-slate-900">Notification preferences</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">Manage demo notification preferences for this workspace.</p>
          <div className="mt-5 space-y-4">
            <PreferenceToggle label="In-app notifications" description="Show activity in your DocFlow inbox." checked={settings.preferences.inAppNotifications} onChange={() => togglePreference('inAppNotifications')} />
            <PreferenceToggle label="Email notification preference" description="Preference only. This demo does not send email." checked={settings.preferences.emailNotifications} onChange={() => togglePreference('emailNotifications')} />
          </div>
          <Link href="/settings" className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-700 hover:text-blue-800">
            More preferences <span aria-hidden="true">→</span>
          </Link>
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800">
            Demo mode: notification preferences are saved in this browser only. No email services are connected.
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function PreferenceToggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: () => void }) {
  return <label className="flex cursor-pointer items-start justify-between gap-3">
    <span><span className="block text-xs font-semibold text-slate-800">{label}</span><span className="mt-1 block text-[11px] leading-relaxed text-slate-500">{description}</span></span>
    <input type="checkbox" checked={checked} onChange={onChange} className="mt-0.5 h-4 w-4 accent-blue-600" />
  </label>;
}
