'use client';

import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, CalendarDays, CheckCircle2, Clock3, FileText, TrendingDown, TrendingUp } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useDocFlowStore } from '@/lib/store';
import { HISTORICAL_MONTHLY_ACTIVITY } from '@/lib/phase3-data';

type Range = '7' | '30' | '90' | 'custom';

const chartTooltip = {
  backgroundColor: '#0f172a',
  border: 'none',
  borderRadius: '10px',
  color: '#f8fafc',
  fontSize: '11px',
};

export default function AnalyticsPage() {
  const { requests, reminders, clients, isLoaded } = useDocFlowStore();
  const [range, setRange] = useState<Range>('30');
  const [startDate, setStartDate] = useState('2026-09-01');
  const [endDate, setEndDate] = useState('2026-11-30');

  const filteredRequests = useMemo(() => {
    const now = new Date();
    const cutoff = new Date(now);
    if (range === 'custom') {
      return requests.filter((request) => {
        const created = new Date(request.createdAt);
        return created >= new Date(`${startDate}T00:00:00`) && created <= new Date(`${endDate}T23:59:59`);
      });
    }
    cutoff.setDate(cutoff.getDate() - Number(range));
    return requests.filter((request) => new Date(request.createdAt) >= cutoff);
  }, [requests, range, startDate, endDate]);

  const reportRequests = filteredRequests.filter((request) => request.status !== 'Draft');
  const documents = reportRequests.flatMap((request) => request.requirements);
  const approvedDocuments = documents.filter((document) => document.status === 'approved').length;
  const completionRate = documents.length ? Math.round((approvedDocuments / documents.length) * 100) : 0;
  const overdueRate = reportRequests.length
    ? Math.round((reportRequests.filter((request) => request.status === 'Overdue').length / reportRequests.length) * 100)
    : 0;
  const collectionDurations = reportRequests.flatMap((request) => {
    const approvedAt = request.requirements
      .filter((document) => document.status === 'approved' && document.lastUpdated)
      .map((document) => new Date(document.lastUpdated as string).getTime());
    if (!approvedAt.length) return [];
    return [(Math.max(...approvedAt) - new Date(request.createdAt).getTime()) / (1000 * 60 * 60 * 24)];
  });
  const averageCollectionDays = collectionDurations.length
    ? collectionDurations.reduce((total, days) => total + Math.max(0, days), 0) / collectionDurations.length
    : null;
  const simulatedReminders = reminders.filter((reminder) => reminder.status === 'Simulated Sent').length;
  const collectedThisPeriod = approvedDocuments;

  const completionByClient = useMemo(() => clients.map((client) => {
    const clientDocuments = reportRequests
      .filter((request) => request.clientId === client.id)
      .flatMap((request) => request.requirements);
    const approved = clientDocuments.filter((document) => document.status === 'approved').length;
    return {
      client: client.company.length > 19 ? `${client.company.slice(0, 17)}…` : client.company,
      completion: clientDocuments.length ? Math.round((approved / clientDocuments.length) * 100) : 0,
    };
  }), [clients, reportRequests]);

  const outstandingByCategory = useMemo(() => {
    const categories = new Map<string, number>();
    documents.filter((document) => document.status !== 'approved').forEach((document) => {
      categories.set(document.category, (categories.get(document.category) || 0) + 1);
    });
    return Array.from(categories.entries()).map(([category, outstanding]) => ({ category, outstanding }));
  }, [documents]);

  const historicalData = useMemo(() => {
    const months = range === '7' || range === '30' ? 2 : range === '90' ? 3 : HISTORICAL_MONTHLY_ACTIVITY.length;
    return HISTORICAL_MONTHLY_ACTIVITY.slice(-months);
  }, [range]);

  const reminderActivity = useMemo(() => historicalData.map((item, index) => ({
    month: item.month,
    simulated: index === historicalData.length - 1 ? item.reminders + simulatedReminders : item.reminders,
    scheduled: index === historicalData.length - 1 ? item.reminders - simulatedReminders + reminders.filter((reminder) => reminder.status === 'Scheduled').length : item.reminders,
  })), [historicalData, simulatedReminders, reminders]);

  const gatheredTrend = useMemo(() => historicalData.map((item, index) => ({
    ...item,
    submitted: index === historicalData.length - 1 ? item.submitted + reportRequests.length : item.submitted,
    completed: index === historicalData.length - 1 ? item.completed + reportRequests.filter((request) => request.status === 'Completed').length : item.completed,
  })), [historicalData, reportRequests]);

  return (
    <AppShell
      title="Analytics"
      subtitle="A clear view of collection progress across your practice."
      actions={<span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-700"><Activity className="h-3.5 w-3.5" />Seeded historical demo data</span>}
    >
      <div className="space-y-6">
        <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700"><CalendarDays className="h-4 w-4 text-slate-400" />Reporting period</div>
          <div className="flex flex-wrap items-center gap-2">
            {([['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['custom', 'Custom range']] as [Range, string][]).map(([value, label]) => (
              <button key={value} onClick={() => setRange(value)} className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${range === value ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{label}</button>
            ))}
            {range === 'custom' && <>
              <label className="sr-only" htmlFor="analytics-start">Start date</label>
              <input id="analytics-start" type="date" value={startDate} max={endDate} onChange={(event) => setStartDate(event.target.value)} className="h-9 rounded-lg border border-slate-200 px-2 text-xs" />
              <span className="text-xs text-slate-400">to</span>
              <label className="sr-only" htmlFor="analytics-end">End date</label>
              <input id="analytics-end" type="date" value={endDate} min={startDate} onChange={(event) => setEndDate(event.target.value)} className="h-9 rounded-lg border border-slate-200 px-2 text-xs" />
            </>}
          </div>
        </section>

        {!isLoaded ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 10 }).map((_, index) => <div key={index} className="h-64 animate-pulse rounded-2xl bg-slate-200" />)}
          </div>
        ) : <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <MetricCard label="Total document requests" value={reportRequests.length.toLocaleString()} note={`${filteredRequests.length - reportRequests.length} drafts excluded`} icon={<FileText className="h-4 w-4" />} />
            <MetricCard label="Completion rate" value={`${completionRate}%`} note={`${approvedDocuments} documents approved`} icon={<CheckCircle2 className="h-4 w-4" />} accent="emerald" />
            <MetricCard label="Average collection time" value={averageCollectionDays === null ? '—' : `${averageCollectionDays.toFixed(1)} days`} note="Based on requests with approved documents" icon={<Clock3 className="h-4 w-4" />} />
            <MetricCard label="Overdue request rate" value={`${overdueRate}%`} note={`${reportRequests.filter((request) => request.status === 'Overdue').length} currently overdue`} icon={<TrendingDown className="h-4 w-4" />} accent="rose" />
            <MetricCard label="Reminder activity" value={`${simulatedReminders} simulated`} note={`${reminders.filter((reminder) => reminder.status === 'Scheduled').length} scheduled in demo`} icon={<Activity className="h-4 w-4" />} accent="indigo" />
            <MetricCard label="Documents collected" value={collectedThisPeriod.toLocaleString()} note="Approved in selected reporting period" icon={<TrendingUp className="h-4 w-4" />} accent="blue" />
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <ChartCard title="Monthly submission trends" subtitle="Seeded historical activity with current mock request totals">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={gatheredTrend} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="submittedFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={0.24} /><stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} /></linearGradient>
                    <linearGradient id="completedFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.18} /><stop offset="100%" stopColor="#10b981" stopOpacity={0.02} /></linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e2e8f0" vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip contentStyle={chartTooltip} />
                  <Area type="monotone" dataKey="submitted" name="Submitted" stroke="#2563eb" fill="url(#submittedFill)" strokeWidth={2} />
                  <Area type="monotone" dataKey="completed" name="Completed" stroke="#10b981" fill="url(#completedFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Completion rate by client" subtitle="Calculated from approved documents in current request data">
              {completionByClient.length ? <ResponsiveContainer width="100%" height="100%">
                <BarChart data={completionByClient} layout="vertical" margin={{ top: 2, right: 16, left: 18, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" horizontal={false} strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} unit="%" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis type="category" dataKey="client" width={125} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#475569' }} />
                  <Tooltip contentStyle={chartTooltip} formatter={(value) => [`${value}%`, 'Completion']} />
                  <Bar dataKey="completion" name="Completion" fill="#2563eb" radius={[0, 5, 5, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer> : <EmptyChart message="No client data in this period." />}
            </ChartCard>

            <ChartCard title="Outstanding documents by category" subtitle="Items not yet approved, including rejected documents">
              {outstandingByCategory.length ? <ResponsiveContainer width="100%" height="100%">
                <BarChart data={outstandingByCategory} margin={{ top: 8, right: 8, left: -18, bottom: 38 }}>
                  <CartesianGrid stroke="#e2e8f0" vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="category" interval={0} angle={-23} textAnchor="end" height={55} axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip contentStyle={chartTooltip} />
                  <Bar dataKey="outstanding" name="Outstanding documents" radius={[5, 5, 0, 0]} barSize={30}>{outstandingByCategory.map((entry, index) => <Cell key={entry.category} fill={['#f59e0b', '#6366f1', '#0ea5e9', '#f97316', '#8b5cf6', '#14b8a6'][index % 6]} />)}</Bar>
                </BarChart>
              </ResponsiveContainer> : <EmptyChart message="All document requirements are approved." />}
            </ChartCard>

            <ChartCard title="Reminder activity over time" subtitle="Seeded historical demo activity; current reminder status contributes to the latest period">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={reminderActivity} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip contentStyle={chartTooltip} />
                  <Bar dataKey="simulated" name="Simulated sent" fill="#6366f1" radius={[5, 5, 0, 0]} barSize={24} />
                  <Line type="monotone" dataKey="scheduled" name="Scheduled" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>
          </section>
          <p className="text-center text-[11px] text-slate-400">Reports use local demo requests and document statuses. Six-month trend series is seeded historical demo data and is not a live accounting report.</p>
        </>}
      </div>
    </AppShell>
  );
}

function MetricCard({ label, value, note, icon, accent = 'blue' }: { label: string; value: string; note: string; icon: React.ReactNode; accent?: string }) {
  const accentClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    rose: 'bg-rose-50 text-rose-700',
    indigo: 'bg-indigo-50 text-indigo-700',
  };
  return <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between gap-2"><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${accentClasses[accent]}`}>{icon}</span></div>
    <p className="mt-3 text-2xl font-black tracking-tight text-slate-900">{value}</p>
    <p className="mt-1 text-[10px] text-slate-500">{note}</p>
  </article>;
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <h2 className="text-sm font-bold text-slate-900">{title}</h2>
    <p className="mt-1 text-[11px] text-slate-500">{subtitle}</p>
    <div className="mt-4 h-[260px] w-full">{children}</div>
  </article>;
}

function EmptyChart({ message }: { message: string }) {
  return <div className="flex h-full flex-col items-center justify-center text-center"><FileText className="h-7 w-7 text-slate-300" /><p className="mt-2 text-xs text-slate-500">{message}</p></div>;
}
