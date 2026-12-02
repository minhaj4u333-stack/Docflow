'use client';
import { useState } from 'react';
import { Mail, Search, Send } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';

export default function CommunicationsPage() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState('Zenith Media');
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([
    { client: 'Zenith Media', text: 'Monthly bookkeeping documents were requested.', time: 'Today, 09:20', kind: 'Request' },
    { client: 'North & Co', text: 'Friendly reminder sequence previewed.', time: 'Yesterday, 14:10', kind: 'Reminder' },
  ]);
  const clients = ['Zenith Media', 'North & Co', 'Harbour Legal'];
  const send = () => {
    if (!message.trim()) return;
    setHistory((items) => [{ client: selected, text: message.trim(), time: 'Just now', kind: 'Mock sent' }, ...items]);
    setMessage('');
  };
  return <AppShell title="Client Communications" subtitle="Unified mock communication view for document-related conversations." breadcrumbs={[{ label: 'Communications' }]}>
    <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)_300px]">
      <aside className="rounded-2xl border border-slate-200 bg-white p-4"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search clients" className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs" /></div><div className="mt-3 space-y-1">{clients.filter((client) => client.toLowerCase().includes(search.toLowerCase())).map((client) => <button key={client} onClick={() => setSelected(client)} className={`w-full rounded-xl px-3 py-3 text-left text-xs font-bold ${selected === client ? 'bg-blue-50 text-blue-800' : 'hover:bg-slate-50'}`}>{client}</button>)}</div></aside>
      <section className="flex min-h-[520px] flex-col rounded-2xl border border-slate-200 bg-white"><div className="border-b border-slate-100 p-5"><h2 className="text-sm font-black">{selected}</h2><p className="mt-1 text-xs text-slate-500">Document-related conversation</p></div><div className="flex-1 space-y-3 p-5">{history.filter((item) => item.client === selected).map((item, index) => <div key={`${item.time}-${index}`} className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-blue-600 p-3 text-white"><p className="text-xs leading-5">{item.text}</p><p className="mt-2 text-[10px] text-blue-100">{item.time} · {item.kind}</p></div>)}</div><div className="border-t border-slate-100 p-4"><div className="flex gap-2"><textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={2} placeholder="Compose a mock message" className="min-w-0 flex-1 resize-none rounded-xl border border-slate-200 px-3 py-2 text-xs" /><button onClick={send} className="self-end rounded-xl bg-blue-600 p-3 text-white" title="Simulate send"><Send className="h-4 w-4" /></button></div><p className="mt-2 text-[10px] text-amber-700">Mock message only — no email or message service is connected.</p></div></section>
      <aside className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="flex items-center gap-2 text-sm font-black"><Mail className="h-4 w-4 text-slate-500" />Template preview</h2><div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-6 text-slate-600"><p className="font-bold text-slate-800">Subject: Documents for November</p><p className="mt-2">Hi [Client],</p><p>Please upload the outstanding documents for your November accounting period.</p><p className="mt-2">Thanks, [Accountant]</p></div><button onClick={() => setMessage('Please upload the outstanding documents for your November accounting period.')} className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50">Use template</button></aside>
    </div>
  </AppShell>;
}
