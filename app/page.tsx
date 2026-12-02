'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Building2,
  Check,
  ChevronDown,
  CircleCheck,
  Clock3,
  FileCheck2,
  FolderArchive,
  Layers3,
  Menu,
  ReceiptText,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';

const plans = [
  { name: 'Starter', price: 29, description: 'For independent bookkeepers', clients: 'Up to 10 clients', features: ['Document requests', 'Basic reminders', 'Client upload workflow', 'Centralized checklist'] },
  { name: 'Growth', price: 79, description: 'For growing accounting firms', clients: 'Up to 50 clients', features: ['Custom checklists', 'Multiple staff members', 'Advanced reminders', 'Collection analytics'], featured: true },
  { name: 'Agency', price: 149, description: 'For established agencies', clients: 'Up to 150 clients', features: ['Everything in Growth', 'Custom branding', 'Advanced reporting', 'Priority support'] },
];

const faqs = [
  ['What is DocFlow?', 'DocFlow is a frontend demo for organizing document requests, client uploads, reminders, and document review for accounting teams.'],
  ['Who is DocFlow designed for?', 'It is designed for independent bookkeepers, small CPA firms, accounting agencies, and outsourced accounting teams.'],
  ['How does document collection work?', 'An accountant creates a checklist and demo request, then shares a client portal link. This prototype simulates uploads and status updates locally.'],
  ['Do my clients need accounts?', 'No. In this demo, clients open a mock portal with a request link. A production account model would require backend authentication and authorization.'],
  ['Can I customize document checklists?', 'Yes. The request wizard supports preset and custom requirements, and templates can be reused across the workflow.'],
  ['Can I configure automatic reminders?', 'Reminder sequences can be configured and simulated in the frontend. Real scheduled delivery requires backend services.'],
  ['Can I change my subscription plan?', 'The billing screen demonstrates plan and cycle changes locally; it does not process real payments.'],
  ['Is there a free trial?', 'The demo signup flow creates a local workspace experience. Production billing and trial terms should be confirmed before launch.'],
  ['How will document security work?', 'The prototype validates common file choices for demo UX only. Production security must include server-side validation, encrypted storage, access controls, and audit logs.'],
];

export default function MarketingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [annual, setAnnual] = useState(false);
  const [showcase, setShowcase] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const showcaseItems = [
    ['Dashboard', 'See client progress, deadlines, and review work in one organized overview.', 'Collection overview'],
    ['Document Requests', 'Build reusable checklists and assign precise due dates to every client.', 'Monthly bookkeeping'],
    ['Client Upload Portal', 'Give clients a focused checklist with clear upload and replacement actions.', '8 of 10 documents received'],
    ['Automated Reminders', 'Prepare reminder sequences and preview the next scheduled action.', 'Next reminder scheduled'],
    ['Analytics', 'Review collection trends and identify requests that need attention.', 'Practice-wide progress'],
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-950">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20"><Layers3 className="h-5 w-5" /></span>
            <span className="text-lg font-black tracking-tight">DocFlow</span>
          </Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
            <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-blue-700">Features</a>
            <a href="#how-it-works" className="text-sm font-semibold text-slate-600 hover:text-blue-700">How It Works</a>
            <a href="#solutions" className="text-sm font-semibold text-slate-600 hover:text-blue-700">Solutions</a>
            <a href="#pricing" className="text-sm font-semibold text-slate-600 hover:text-blue-700">Pricing</a>
            <a href="#faq" className="text-sm font-semibold text-slate-600 hover:text-blue-700">FAQs</a>
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">Log In</Link>
            <Link href="/signup" className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700">Start Free Trial</Link>
          </div>
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="rounded-lg p-2 text-slate-700 lg:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white p-5 lg:hidden">
            <nav className="grid gap-3">
              {[['Features', '#features'], ['How It Works', '#how-it-works'], ['Solutions', '#solutions'], ['Pricing', '#pricing'], ['FAQs', '#faq']].map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)} className="text-sm font-bold text-slate-700">{label}</a>)}
              <Link href="/login" className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-bold">Log In</Link>
              <Link href="/signup" className="rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-bold text-white">Start Free Trial</Link>
            </nav>
          </div>
        )}
      </header>

      <section className="relative border-b border-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(37,99,235,.12),transparent_28%),radial-gradient(circle_at_15%_70%,rgba(99,102,241,.08),transparent_22%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-[0.88fr_1.12fr] lg:px-8 lg:py-24">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700"><SparkBadge /> Built for Modern Accounting Firms</div>
            <h1 className="max-w-xl text-5xl font-black leading-[1.03] tracking-tight text-slate-950 sm:text-6xl">Stop Chasing Clients for Documents.</h1>
            <p className="mt-4 max-w-xl text-3xl font-black leading-tight text-blue-600 sm:text-4xl">Let DocFlow Do It Automatically.</p>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Collect bank statements, invoices, receipts, and financial documents without endless emails or follow-ups.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">Start Free Trial <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/dashboard" className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 shadow-sm hover:border-blue-200 hover:text-blue-700">Explore Live Demo</Link>
            </div>
          </div>
          <DashboardPreview />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">The document chase</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Still Spending Hours Chasing Client Documents?</h2>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [ReceiptText, 'Endless Email Follow-Ups', 'Accountants repeatedly remind clients to send missing files.'],
            [FolderArchive, 'Missing Financial Documents', 'Important statements, receipts, and invoices arrive late.'],
            [Layers3, 'Scattered Client Files', 'Documents are spread across email threads and folders.'],
            [Clock3, 'Delayed Month-End Closing', 'Missing paperwork slows bookkeeping and reporting.'],
          ].map(([Icon, title, text]) => {
            const CardIcon = Icon as typeof ReceiptText;
            return <article key={String(title)} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><CardIcon className="h-5 w-5" /></span><h3 className="mt-5 text-lg font-black">{String(title)}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{String(text)}</p></article>;
          })}
        </div>
      </section>

      <section id="features" className="border-y border-slate-100 bg-slate-50/70">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">One connected workspace</p>
            <h2 className="mt-3 text-4xl font-black leading-tight tracking-tight sm:text-5xl">One Simple Workspace. Zero Document-Chasing Chaos.</h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Keep every request, file, reminder, and follow-up visible to your accounting team.</p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {['Automated document requests', 'Recurring monthly checklists', 'Smart reminder scheduling', 'Centralized document tracking', 'Client-friendly upload portal', 'Collection progress visibility'].map((item) => <li key={item} className="flex items-center gap-2 text-sm font-bold text-slate-700"><CircleCheck className="h-5 w-5 text-emerald-600" />{item}</li>)}
            </ul>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-200/60">
            <div className="rounded-2xl bg-slate-950 p-5 text-white">
              <div className="flex items-center justify-between"><span className="text-sm font-bold">November collection</span><span className="rounded-full bg-emerald-400/15 px-2 py-1 text-[10px] font-bold text-emerald-300">On track</span></div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[['24', 'Active'], ['186', 'Received'], ['32', 'Outstanding']].map(([n, l]) => <div key={l} className="rounded-xl border border-white/10 bg-white/5 p-3"><p className="text-xl font-black">{n}</p><p className="mt-1 text-[10px] text-slate-400">{l}</p></div>)}
              </div>
              <div className="mt-5 space-y-2">{['Bank statements', 'Sales invoices', 'Expense receipts'].map((item, i) => <div key={item} className="flex items-center rounded-xl bg-white/5 px-3 py-3"><FileCheck2 className="mr-3 h-4 w-4 text-blue-400" /><span className="flex-1 text-xs font-semibold">{item}</span><span className="text-[10px] text-slate-400">{i === 0 ? 'Complete' : 'Pending'}</span></div>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">How it works</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight">Organize collections in three simple steps</h2>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            [Users, '01', 'Add Your Clients', 'Add client businesses and contact details to one directory.'],
            [FileCheck2, '02', 'Choose Required Documents', 'Create monthly checklists for statements, invoices, receipts, payroll, and tax files.'],
            [BellRing, '03', 'Let DocFlow Handle the Follow-Ups', 'Organize requests and preview configurable reminder sequences.'],
          ].map(([Icon, number, title, text]) => {
            const StepIcon = Icon as typeof Users;
            return <article key={String(title)} className="relative rounded-2xl border border-slate-200 bg-white p-6"><span className="text-xs font-black text-blue-600">{String(number)}</span><StepIcon className="mt-5 h-7 w-7 text-slate-800" /><h3 className="mt-4 text-xl font-black">{String(title)}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{String(text)}</p></article>;
          })}
        </div>
      </section>

      <section className="bg-slate-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid items-end gap-6 lg:grid-cols-2">
            <div><p className="text-xs font-black uppercase tracking-[0.2em] text-blue-400">Product showcase</p><h2 className="mt-3 text-4xl font-black tracking-tight">Everything You Need to Stay Organized.</h2></div>
            <p className="text-sm leading-7 text-slate-300 lg:justify-self-end lg:max-w-md">Explore the workflows behind a cleaner, more visible document collection process.</p>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-[260px_1fr]">
            <div className="space-y-2" role="tablist" aria-label="Product demonstrations">
              {showcaseItems.map(([title], index) => <button key={title} type="button" role="tab" aria-selected={showcase === index} onClick={() => setShowcase(index)} className={`w-full rounded-xl px-4 py-3 text-left text-sm font-bold transition ${showcase === index ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>{title}</button>)}
            </div>
            <div className="min-h-80 rounded-2xl border border-white/10 bg-white p-4 text-slate-900 shadow-2xl">
              <div className="flex h-full min-h-72 flex-col rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4"><span className="text-sm font-black">{showcaseItems[showcase][0]}</span><span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">Frontend demo</span></div>
                <div className="mt-5 grid flex-1 gap-4 sm:grid-cols-3">
                  {[['Total clients', '48'], ['Pending documents', '32'], ['Collection progress', '68%']].map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[11px] font-bold text-slate-500">{label}</p><p className="mt-2 text-2xl font-black">{value}</p></div>)}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-3"><p className="text-sm font-black">{showcaseItems[showcase][2]}</p><p className="mt-2 text-xs leading-5 text-slate-500">{showcaseItems[showcase][1]}</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="solutions" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Built for accounting teams</p><h2 className="mt-3 text-4xl font-black tracking-tight">Spend Less Time Chasing. More Time Accounting.</h2></div>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            ['Less repetitive work', 'Reduce manual document chase administration.'],
            ['Better document visibility', 'See outstanding, uploaded, and approved files clearly.'],
            ['Fewer forgotten follow-ups', 'Keep reminder sequences and deadlines organized.'],
            ['Organized client records', 'Connect requests and documents to each client.'],
            ['Faster month-end preparation', 'Prepare review work with a complete collection view.'],
            ['A smoother client experience', 'Give clients one focused upload portal.'],
          ].map(([title, text]) => <article key={title} className="rounded-2xl border border-slate-200 p-5"><Check className="h-5 w-5 text-emerald-600" /><h3 className="mt-3 font-black">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{text}</p></article>)}
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            ['Solo Bookkeepers', 'Too many client files arrive through scattered channels.', 'Use a central checklist and one clear upload portal.', ['Document requests', 'Template reuse']],
            ['Small Accounting Firms', 'Teams need consistent visibility across client engagements.', 'Assign responsibilities and review collection status together.', ['Shared progress', 'Document review']],
            ['Growing Agencies', 'High client volume makes recurring workflows difficult to manage.', 'Standardize schedules and repeatable request templates.', ['Bulk workflows', 'Collection analytics']],
          ].map(([title, problem, help, features]) => <article key={String(title)} className="rounded-2xl border border-slate-200 bg-slate-50 p-6"><Building2 className="h-6 w-6 text-blue-600" /><h3 className="mt-4 text-xl font-black">{String(title)}</h3><p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-400">Common problem</p><p className="mt-1 text-sm text-slate-600">{String(problem)}</p><p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-400">How DocFlow helps</p><p className="mt-1 text-sm text-slate-600">{String(help)}</p><div className="mt-5 flex flex-wrap gap-2">{(features as unknown as string[]).map((feature) => <span key={feature} className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">{feature}</span>)}</div><Link href="/signup" className="mt-5 inline-flex items-center gap-1 text-sm font-black text-blue-700">Explore workflow <ArrowRight className="h-4 w-4" /></Link></article>)}
        </div>
      </section>

      <section id="pricing" className="border-y border-slate-100 bg-slate-50/70 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Simple pricing</p><h2 className="mt-3 text-4xl font-black tracking-tight">Plans for every accounting practice</h2><div className="mt-6 inline-flex items-center rounded-xl border border-slate-200 bg-white p-1"><button type="button" onClick={() => setAnnual(false)} className={`rounded-lg px-3 py-2 text-xs font-bold ${!annual ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Monthly</button><button type="button" onClick={() => setAnnual(true)} className={`rounded-lg px-3 py-2 text-xs font-bold ${annual ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Annual <span className="text-blue-400">demo -20%</span></button></div></div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => <article key={plan.name} className={`relative rounded-3xl p-7 ${plan.featured ? 'bg-slate-950 text-white shadow-2xl ring-4 ring-blue-600/10' : 'border border-slate-200 bg-white'}`}>{plan.featured && <span className="absolute right-5 top-5 rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-black uppercase">Suggested</span>}<h3 className="text-sm font-black uppercase tracking-[0.16em]">{plan.name}</h3><p className={`mt-2 text-sm ${plan.featured ? 'text-slate-400' : 'text-slate-500'}`}>{plan.description}</p><div className="mt-5 flex items-end gap-1"><span className="text-5xl font-black">${annual ? Math.round(plan.price * 0.8) : plan.price}</span><span className={`pb-1 text-sm ${plan.featured ? 'text-slate-400' : 'text-slate-500'}`}>/ month</span></div><p className="mt-2 text-xs font-bold">{plan.clients}</p><ul className="mt-7 space-y-3">{plan.features.map((feature) => <li key={feature} className="flex items-center gap-2 text-sm"><Check className={`h-4 w-4 ${plan.featured ? 'text-blue-400' : 'text-emerald-600'}`} />{feature}</li>)}</ul><Link href="/signup" className={`mt-7 flex justify-center rounded-xl px-4 py-3 text-sm font-black ${plan.featured ? 'bg-blue-600 text-white hover:bg-blue-500' : 'border border-slate-200 text-slate-800 hover:border-blue-300'}`}>Start Free Trial</Link></article>)}
          </div>
          <p className="mt-5 text-center text-xs text-slate-500">Annual savings shown here are an illustrative frontend demo discount. No payment information is collected.</p>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-5 py-20 lg:px-8">
        <div className="text-center"><p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Questions</p><h2 className="mt-3 text-4xl font-black tracking-tight">Frequently asked questions</h2></div>
        <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map(([question, answer], index) => <div key={question}><button type="button" onClick={() => setOpenFaq(openFaq === index ? null : index)} className="flex w-full items-center justify-between py-5 text-left text-sm font-black" aria-expanded={openFaq === index}><span>{question}</span><ChevronDown className={`h-4 w-4 transition ${openFaq === index ? 'rotate-180' : ''}`} /></button>{openFaq === index && <p className="pb-5 text-sm leading-7 text-slate-600">{answer}</p>}</div>)}
        </div>
      </section>

      <section className="px-5 pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-6 py-14 text-center text-white shadow-2xl shadow-blue-600/20 sm:px-12">
          <h2 className="text-4xl font-black tracking-tight sm:text-5xl">Ready to Stop Chasing Documents?</h2><p className="mx-auto mt-4 max-w-xl text-base leading-7 text-blue-100">Make client document collection easier, more organized, and less time-consuming.</p><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/signup" className="rounded-xl bg-white px-5 py-3.5 text-sm font-black text-blue-700 shadow-lg">Start Free Trial</Link><Link href="/dashboard" className="rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-black text-white">View Demo</Link></div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-2"><Link href="/" className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white"><Layers3 className="h-4 w-4" /></span><span className="font-black">DocFlow</span></Link><p className="mt-3 max-w-xs text-sm leading-6 text-slate-500">Client document collection software for modern accounting teams.</p></div>
          <FooterColumn title="Product" links={[['Features', '#features'], ['Pricing', '#pricing'], ['How It Works', '#how-it-works']]} />
          <FooterColumn title="Solutions" links={[['Bookkeepers', '/signup'], ['Accounting Firms', '/signup'], ['Accounting Agencies', '/signup']]} />
          <FooterColumn title="Company" links={[['About', '/about'], ['Contact', '/contact'], ['Privacy', '/privacy'], ['Terms', '/terms']]} />
        </div>
        <div className="border-t border-slate-200 px-5 py-5 text-center text-xs text-slate-400">© 2026 DocFlow. Frontend demonstration workspace.</div>
      </footer>
    </main>
  );
}

function SparkBadge() {
  return <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />;
}

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <div className="absolute -left-5 top-16 z-10 hidden items-center gap-2 rounded-xl border border-emerald-100 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xl sm:flex"><CircleCheck className="h-4 w-4 text-emerald-600" /> Bank Statement Received</div>
      <div className="absolute -right-3 top-8 z-10 hidden items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xl sm:flex"><BellRing className="h-4 w-4 text-blue-600" /> Reminder Scheduled</div>
      <div className="absolute -right-4 bottom-10 z-10 hidden items-center gap-2 rounded-xl border border-indigo-100 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xl sm:flex"><ShieldCheck className="h-4 w-4 text-indigo-600" /> All Documents Collected</div>
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_30px_80px_-30px_rgba(15,23,42,.35)]">
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="flex h-10 items-center gap-2 border-b border-slate-100 bg-slate-950 px-3"><span className="h-2.5 w-2.5 rounded-full bg-rose-400" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /><span className="ml-3 h-5 w-32 rounded-md bg-slate-800" /></div>
          <div className="grid grid-cols-[56px_1fr] sm:grid-cols-[110px_1fr]">
            <aside className="min-h-96 border-r border-slate-100 bg-slate-50 p-3"><div className="mb-5 h-7 w-7 rounded-lg bg-blue-600" />{[Users, FileCheck2, FolderArchive, BarChart3].map((Icon, i) => <div key={i} className={`mb-2 flex h-8 items-center gap-2 rounded-lg px-2 ${i === 0 ? 'bg-blue-50 text-blue-700' : 'text-slate-400'}`}><Icon className="h-4 w-4" />{i === 0 && <span className="hidden text-[10px] font-bold sm:block">Overview</span>}</div>)}</aside>
            <div className="p-4 sm:p-5"><div className="mb-4"><p className="text-sm font-black">Accounting Practice Overview</p><p className="mt-1 text-[10px] text-slate-400">Collection activity for November 2026</p></div><div className="grid grid-cols-2 gap-2 lg:grid-cols-4">{[['48', 'Clients'], ['32', 'Pending'], ['186', 'Received'], ['68%', 'Progress']].map(([v, l]) => <div key={l} className="rounded-lg border border-slate-100 p-3"><p className="text-lg font-black">{v}</p><p className="text-[9px] text-slate-400">{l}</p></div>)}</div><div className="mt-3 grid gap-3 lg:grid-cols-[1.4fr_.6fr]"><div className="rounded-lg border border-slate-100 p-3"><p className="text-[10px] font-bold">Collection progress</p><div className="mt-4 space-y-3">{[['Zenith Media', 82, 'emerald'], ['North & Co', 64, 'blue'], ['Harbour Legal', 91, 'indigo']].map(([name, pct, color]) => <div key={String(name)}><div className="mb-1 flex justify-between text-[8px]"><span>{String(name)}</span><span>{String(pct)}%</span></div><div className="h-1.5 rounded-full bg-slate-100"><div className={`h-full rounded-full bg-${String(color)}-500`} style={{ width: `${Number(pct)}%` }} /></div></div>)}</div></div><div className="rounded-lg border border-slate-100 p-3"><p className="text-[10px] font-bold">Recent activity</p><div className="mt-3 space-y-3">{['Statement uploaded', 'Request completed', 'Reminder scheduled'].map((item, i) => <div key={item} className="flex items-center gap-2 text-[8px]"><span className={`h-5 w-5 rounded-full ${i === 0 ? 'bg-emerald-100' : i === 1 ? 'bg-blue-100' : 'bg-amber-100'}`} /><span>{item}</span></div>)}</div></div></div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FooterColumn({ title, links }: { title: string; links: Array<[string, string]> }) {
  return <div><h3 className="text-xs font-black uppercase tracking-wider text-slate-800">{title}</h3><div className="mt-4 grid gap-2.5">{links.map(([label, href]) => href.startsWith('#') ? <a key={label} href={href} className="text-sm text-slate-500 hover:text-blue-700">{label}</a> : <Link key={label} href={href} className="text-sm text-slate-500 hover:text-blue-700">{label}</Link>)}</div></div>;
}
