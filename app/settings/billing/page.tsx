'use client';

import { useState } from 'react';
import { ArrowUpRight, BadgeCheck, CalendarDays, CreditCard, Download, FileText, Info, ShieldAlert, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useDocFlowStore } from '@/lib/store';
import { DemoBilling } from '@/lib/types';
import { formatDate } from '@/lib/utils';

type PlanName = DemoBilling['plan'];

const plans: Array<{
  name: PlanName;
  monthly: number;
  annual: number;
  clients: string;
  features: string[];
  description: string;
}> = [
  { name: 'Starter', monthly: 29, annual: 290, clients: '10 clients', description: 'For independent accountants', features: ['Document requests', 'Basic reminders'] },
  { name: 'Growth', monthly: 79, annual: 790, clients: '50 clients', description: 'For growing practices', features: ['Custom checklists', 'Multiple staff members', 'Advanced reminders'] },
  { name: 'Agency', monthly: 149, annual: 1490, clients: '150 clients', description: 'For multi-team accounting firms', features: ['Branding', 'Advanced reporting', 'Priority support'] },
];

export default function BillingPage() {
  const { billing, updateBilling, showToast } = useDocFlowStore();
  const [selectedPlan, setSelectedPlan] = useState<PlanName | null>(null);
  const [showCancel, setShowCancel] = useState(false);
  const [showReactivate, setShowReactivate] = useState(false);
  const currentPlan = plans.find((plan) => plan.name === billing.plan) || plans[1];
  const price = (amount: number) => `$${amount.toFixed(2)}`;

  const confirmPlan = () => {
    if (!selectedPlan) return;
    updateBilling({ plan: selectedPlan, cancelled: false });
    setSelectedPlan(null);
  };

  return (
    <AppShell title="Subscription & billing" subtitle="Review your demo plan and sample invoice history. No real payments are processed.">
      <div className="space-y-6">
        <section className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${billing.cancelled ? 'border-amber-200 bg-amber-50' : 'border-blue-200 bg-blue-50/70'}`}>
          <div className="flex items-start gap-3">
            <span className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl ${billing.cancelled ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>{billing.cancelled ? <ShieldAlert className="h-4 w-4" /> : <BadgeCheck className="h-4 w-4" />}</span>
            <div>
              <p className="text-sm font-bold text-slate-900">{billing.cancelled ? `${billing.plan} plan cancellation scheduled` : `Your current plan: ${billing.plan}`}</p>
              <p className="mt-1 text-xs text-slate-600">{currentPlan.clients} · {price(billing.cycle === 'monthly' ? currentPlan.monthly : currentPlan.annual)} / {billing.cycle === 'monthly' ? 'month' : 'year'} · Demo state only</p>
            </div>
          </div>
          {billing.cancelled ? <Button size="sm" onClick={() => setShowReactivate(true)}>Keep subscription</Button> : <Button size="sm" variant="outline" onClick={() => setShowCancel(true)}>Cancel subscription</Button>}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><h2 className="text-base font-bold text-slate-900">Plans</h2><p className="mt-1 text-xs text-slate-500">Choose a mock plan to preview a subscription change.</p></div>
            <div className="inline-flex w-fit items-center gap-1 rounded-xl bg-slate-100 p-1">
              <button onClick={() => updateBilling({ cycle: 'monthly' })} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${billing.cycle === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>Monthly</button>
              <button onClick={() => updateBilling({ cycle: 'annual' })} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${billing.cycle === 'annual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>Annual <span className="ml-1 text-emerald-600">Save 2 months</span></button>
            </div>
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = plan.name === billing.plan;
              return <article key={plan.name} className={`relative flex flex-col rounded-2xl border p-5 ${isCurrent ? 'border-blue-300 bg-blue-50/40 ring-1 ring-blue-100' : 'border-slate-200'}`}>
                {isCurrent && <span className="absolute right-4 top-4 rounded-full bg-blue-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-blue-700">Current plan</span>}
                <div className="pr-20"><h3 className="text-sm font-bold text-slate-900">{plan.name}</h3><p className="mt-1 text-[11px] text-slate-500">{plan.description}</p></div>
                <p className="mt-5 text-3xl font-black tracking-tight text-slate-900">{price(billing.cycle === 'monthly' ? plan.monthly : plan.annual)}<span className="text-xs font-medium text-slate-500">/{billing.cycle === 'monthly' ? 'month' : 'year'}</span></p>
                <p className="mt-1 text-[11px] font-semibold text-slate-600">{plan.clients}</p>
                <ul className="my-5 flex-1 space-y-3 border-t border-slate-200 pt-4">
                  {plan.features.map((feature) => <li key={feature} className="flex items-center gap-2 text-xs text-slate-700"><BadgeCheck className="h-4 w-4 text-emerald-600" />{feature}</li>)}
                </ul>
                <Button variant={isCurrent ? 'secondary' : 'outline'} disabled={isCurrent} onClick={() => setSelectedPlan(plan.name)} className="w-full">{isCurrent ? 'Current plan' : <>Select {plan.name}<ArrowUpRight className="h-4 w-4" /></>}</Button>
              </article>;
            })}
          </div>
          <div className="mt-4 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800"><Info className="mt-0.5 h-4 w-4 shrink-0" />Billing interactions are simulated locally. No payment gateway is connected and no charges will occur.</div>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="text-sm font-bold text-slate-900">Payment method</h2><p className="mt-1 text-xs text-slate-500">No card or payment details are stored.</p></div>
              <CreditCard className="h-5 w-5 text-slate-400" />
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-400 shadow-sm"><CreditCard className="h-4 w-4" /></div>
              <div><p className="text-xs font-semibold text-slate-700">Payment method placeholder</p><p className="mt-0.5 text-[10px] text-slate-500">Future billing integration point</p></div>
            </div>
            <Button className="mt-4" variant="outline" size="sm" onClick={() => showToast('Card entry is intentionally unavailable in this demo.', 'info')}>Payment method unavailable in demo</Button>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-bold text-slate-900">Billing cycle</h2><p className="mt-1 text-xs text-slate-500">Saved in local demo settings only.</p></div><CalendarDays className="h-5 w-5 text-slate-400" /></div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-4"><div><p className="text-xs font-semibold text-slate-700">{billing.cycle === 'monthly' ? 'Monthly billing preview' : 'Annual billing preview'}</p><p className="mt-1 text-[11px] text-slate-500">Current plan · {price(billing.cycle === 'monthly' ? currentPlan.monthly : currentPlan.annual)}</p></div><Sparkles className="h-5 w-5 text-blue-500" /></div>
            <p className="mt-3 text-[10px] text-slate-400">This selection updates the sample UI only. It does not activate a subscription or payment.</p>
          </section>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h2 className="text-sm font-bold text-slate-900">Invoice history</h2><p className="mt-1 text-xs text-slate-500">Sample invoices for display purposes only.</p></div><FileText className="h-4 w-4 text-slate-400" /></div>
          {billing.invoices.length ? <div className="overflow-x-auto"><table className="w-full min-w-[500px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Invoice</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right">Receipt</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{billing.invoices.map((invoice) => <tr key={invoice.id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-semibold text-slate-800">{invoice.id}</td><td className="px-4 py-4 text-slate-600">{formatDate(invoice.date)}</td><td className="px-4 py-4 font-medium text-slate-800">{price(invoice.amount)}</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${invoice.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{invoice.status}</span></td><td className="px-5 py-4 text-right"><button onClick={() => showToast(`Sample invoice ${invoice.id} is for display only.`, 'info')} aria-label={`Download sample invoice ${invoice.id}`} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"><Download className="h-4 w-4" /></button></td></tr>)}</tbody>
          </table></div> : <div className="p-8 text-center text-xs text-slate-500">No sample invoices yet.</div>}
        </section>
      </div>

      <Modal isOpen={Boolean(selectedPlan)} onClose={() => setSelectedPlan(null)} title={`Switch to ${selectedPlan || ''}?`} description="This is a mock plan change. No payment will be taken." maxWidth="sm">
        {selectedPlan && <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">You selected <strong className="text-slate-900">{selectedPlan}</strong>. The preview will update to {price(billing.cycle === 'monthly' ? plans.find((plan) => plan.name === selectedPlan)?.monthly || 0 : plans.find((plan) => plan.name === selectedPlan)?.annual || 0)} per {billing.cycle === 'monthly' ? 'month' : 'year'}. No billing system or card details are involved.</div>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setSelectedPlan(null)}>Keep current plan</Button><Button onClick={confirmPlan}>Confirm demo plan</Button></div>
        </div>}
      </Modal>

      <Modal isOpen={showCancel} onClose={() => setShowCancel(false)} title="Cancel subscription?" description="This action only updates the local demo state." maxWidth="sm">
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-slate-600">Your {billing.plan} plan will be marked as cancelled in this prototype. No service is connected and no payment or account action will occur.</p>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setShowCancel(false)}>Keep plan</Button><Button variant="danger" onClick={() => { updateBilling({ cancelled: true }); setShowCancel(false); }}>Confirm demo cancellation</Button></div>
        </div>
      </Modal>

      <Modal isOpen={showReactivate} onClose={() => setShowReactivate(false)} title="Keep your subscription?" description="This only changes the local demo state." maxWidth="sm">
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setShowReactivate(false)}>Close</Button><Button onClick={() => { updateBilling({ cancelled: false }); setShowReactivate(false); }}>Keep current plan</Button></div>
      </Modal>
    </AppShell>
  );
}
