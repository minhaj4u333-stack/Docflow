'use client';
import { useState } from 'react';
import { CalendarClock, Pause, Play, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';

interface Schedule { id: string; name: string; client: string; recurrence: 'Monthly' | 'Quarterly' | 'Yearly' | 'Custom'; next: string; active: boolean }

export default function SchedulesPage() {
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [creating, setCreating] = useState(false);
  const [client, setClient] = useState('Zenith Media');
  const [name, setName] = useState('');
  const [recurrence, setRecurrence] = useState<Schedule['recurrence']>('Monthly');
  const [schedules, setSchedules] = useState<Schedule[]>([
    { id: '1', name: 'Monthly management pack', client: 'Zenith Media', recurrence: 'Monthly', next: '2026-12-01', active: true },
    { id: '2', name: 'Quarterly VAT pack', client: 'North & Co', recurrence: 'Quarterly', next: '2026-12-15', active: true },
  ]);
  const create = () => {
    if (!name.trim()) return;
    setSchedules((items) => [...items, { id: `schedule-${Date.now()}`, name: name.trim(), client, recurrence, next: '2026-12-01', active: true }]);
    setName(''); setCreating(false);
  };
  return <AppShell title="Recurring Schedules" subtitle="Configure repeat document collection workflows. Automatic execution is not connected." breadcrumbs={[{ label: 'Schedules' }]} actions={<button onClick={() => setCreating(true)} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"><Plus className="h-4 w-4" />New schedule</button>}>
    <div className="mb-4 flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"><span className="font-semibold">Demo simulation only: actual recurring requests require backend scheduling and email services.</span><div className="flex rounded-lg border border-amber-200 bg-white p-1"><button onClick={() => setView('list')} className={`rounded-md px-2 py-1 ${view === 'list' ? 'bg-slate-900 text-white' : ''}`}>List</button><button onClick={() => setView('calendar')} className={`rounded-md px-2 py-1 ${view === 'calendar' ? 'bg-slate-900 text-white' : ''}`}>Calendar</button></div></div>
    {creating && <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-sm font-black">Create schedule</h2><div className="mt-4 grid gap-3 md:grid-cols-3"><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Schedule name" className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs" /><select value={client} onChange={(event) => setClient(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs"><option>Zenith Media</option><option>North & Co</option><option>Harbour Legal</option></select><select value={recurrence} onChange={(event) => setRecurrence(event.target.value as Schedule['recurrence'])} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs"><option>Monthly</option><option>Quarterly</option><option>Yearly</option><option>Custom</option></select></div><div className="mt-4 flex gap-2"><button onClick={create} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white">Create schedule</button><button onClick={() => setCreating(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold">Cancel</button></div></div>}
    {view === 'list' ? <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="divide-y divide-slate-100">{schedules.map((schedule) => <div key={schedule.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><CalendarClock className="h-5 w-5" /></span><div><p className="text-sm font-bold">{schedule.name}</p><p className="mt-1 text-xs text-slate-500">{schedule.client} · {schedule.recurrence} · Next: {schedule.next}</p></div></div><button onClick={() => setSchedules((items) => items.map((item) => item.id === schedule.id ? { ...item, active: !item.active } : item))} className={`inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-xs font-bold ${schedule.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{schedule.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{schedule.active ? 'Pause' : 'Resume'}</button></div>)}</div></div> : <div className="grid grid-cols-7 gap-2 rounded-2xl border border-slate-200 bg-white p-5">{Array.from({ length: 35 }, (_, index) => <div key={index} className="min-h-20 rounded-lg border border-slate-100 p-2 text-[10px] text-slate-400">{index + 1}{[1, 15, 28].includes(index + 1) && <span className="mt-2 block rounded-md bg-blue-50 px-1 py-1 font-bold text-blue-700">Collection</span>}</div>)}</div>}
  </AppShell>;
}
