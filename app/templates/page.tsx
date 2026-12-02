'use client';

import { useEffect, useState } from 'react';
import { Copy, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';

interface Template { id: string; name: string; documents: string[] }
const defaults: Template[] = [
  { id: 'monthly', name: 'Monthly Bookkeeping', documents: ['Bank statements', 'Sales invoices', 'Purchase invoices', 'Expense receipts', 'Payroll reports'] },
  { id: 'quarterly', name: 'Quarterly Bookkeeping', documents: ['Bank statements', 'Sales invoices', 'Expense receipts', 'VAT records'] },
  { id: 'year-end', name: 'Year-End Accounting', documents: ['Trial balance', 'Bank statements', 'Fixed asset register', 'Tax documents'] },
  { id: 'payroll', name: 'Payroll Documents', documents: ['Payroll reports', 'Pension schedules', 'PAYE submissions'] },
  { id: 'tax', name: 'Tax Preparation', documents: ['Tax documents', 'Sales invoices', 'Purchase invoices', 'Expense receipts'] },
  { id: 'onboarding', name: 'New Client Onboarding', documents: ['Identity information', 'Bank statements', 'Accounting records', 'Tax documents'] },
];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>(() => {
    if (typeof window === 'undefined') return defaults;
    try {
      const saved = localStorage.getItem('docflow_templates');
      return saved ? JSON.parse(saved) as Template[] : defaults;
    } catch {
      return defaults;
    }
  });
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Template>(defaults[0]);
  const [name, setName] = useState('');
  const [documents, setDocuments] = useState('');
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => { localStorage.setItem('docflow_templates', JSON.stringify(templates)); }, [templates]);

  const save = () => {
    if (!name.trim()) return;
    const docList = documents.split(',').map((item) => item.trim()).filter(Boolean);
    if (editing) setTemplates((items) => items.map((item) => item.id === editing ? { ...item, name: name.trim(), documents: docList } : item));
    else setTemplates((items) => [...items, { id: `template-${Date.now()}`, name: name.trim(), documents: docList }]);
    setName(''); setDocuments(''); setEditing(null);
  };
  const filtered = templates.filter((template) => template.name.toLowerCase().includes(search.toLowerCase()));

  return <AppShell title="Document Templates" subtitle="Create reusable document checklists for repeat accounting workflows." breadcrumbs={[{ label: 'Templates' }]} actions={<button onClick={() => { setEditing(null); setName(''); setDocuments(''); }} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"><Plus className="h-4 w-4" />New template</button>}>
    <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search templates" className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs" /></div>
        <div className="mt-3 space-y-1">{filtered.map((template) => <button key={template.id} onClick={() => setSelected(template)} className={`w-full rounded-xl px-3 py-3 text-left ${selected.id === template.id ? 'bg-blue-50 text-blue-800' : 'hover:bg-slate-50'}`}><span className="block text-xs font-bold">{template.name}</span><span className="mt-1 block text-[10px] text-slate-500">{template.documents.length} documents</span></button>)}</div>
      </aside>
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h2 className="text-lg font-black">{selected.name}</h2><p className="mt-1 text-xs text-slate-500">{selected.documents.length} required documents</p></div><div className="flex gap-2"><button onClick={() => { setName(selected.name); setDocuments(selected.documents.join(', ')); setEditing(selected.id); }} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-blue-700" title="Edit template"><Edit3 className="h-4 w-4" /></button><button onClick={() => setTemplates((items) => [...items, { ...selected, id: `copy-${Date.now()}`, name: `${selected.name} Copy` }])} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-blue-700" title="Duplicate template"><Copy className="h-4 w-4" /></button><button onClick={() => { if (confirm(`Delete "${selected.name}"?`)) setTemplates((items) => items.filter((item) => item.id !== selected.id)); }} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-rose-700" title="Delete template"><Trash2 className="h-4 w-4" /></button></div></div>
        <div className="p-5"><div className="grid gap-3 sm:grid-cols-2">{selected.documents.map((document, index) => <div key={document} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold">{index + 1}</span><span className="text-xs font-bold">{document}</span></div>)}</div>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4"><h3 className="text-sm font-black">{editing ? 'Edit template' : 'Create custom template'}</h3><div className="mt-3 grid gap-3 sm:grid-cols-2"><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Template name" className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs" /><input value={documents} onChange={(event) => setDocuments(event.target.value)} placeholder="Documents separated by commas" className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs" /></div><button onClick={save} className="mt-3 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white">{editing ? 'Save changes' : 'Add template'}</button></div></div>
      </section>
    </div>
  </AppShell>;
}
