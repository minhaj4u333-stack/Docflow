'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Plus,
  ExternalLink,
  Calendar,
  Sparkles,
  Search,
  Filter,
  Check,
  Send,
  Eye,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useDocFlowStore } from '@/lib/store';
import { formatDate, getRequestStatusBadge, getDaysUntil } from '@/lib/utils';
import { RequestWizardModal } from '@/components/requests/RequestWizardModal';

export default function DashboardPage() {
  const { metrics, requests, clients, activities, onboarding, markOnboardingStep } = useDocFlowStore();
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  // Overdue requests needing urgent attention
  const overdueRequests = requests.filter((r) => r.status === 'Overdue');
  const awaitingReviewRequests = requests.filter((r) =>
    r.requirements.some((doc) => doc.status === 'uploaded')
  );

  return (
    <AppShell
      title="Accounting Practice Overview"
      subtitle="Track client document collections, review submissions, and manage month-end close."
      actions={
        <button
          onClick={() => setIsWizardOpen(true)}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-blue-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Document Request</span>
        </button>
      }
    >
      <div className="space-y-8">
        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">Your DocFlow setup</h2>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">{Object.values(onboarding).filter(Boolean).length} of 5 complete</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">A quick checklist to get your workspace ready. Progress is saved in this demo.</p>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 sm:mt-1 sm:w-36">
              <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${(Object.values(onboarding).filter(Boolean).length / 5) * 100}%` }} />
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            <OnboardingItem label="Create workspace" done={onboarding.workspace} href="/settings" />
            <OnboardingItem label="Add first client" done={onboarding.client} href="/clients" />
            <OnboardingItem label="Create document request" done={onboarding.request} onClick={() => setIsWizardOpen(true)} />
            <OnboardingItem
              label="Preview client upload portal"
              done={onboarding.portal}
              href={requests[0] ? `/portal/${requests[0].token}` : undefined}
              onClick={() => markOnboardingStep('portal')}
              target="_blank"
            />
            <OnboardingItem label="Configure reminder sequence" done={onboarding.reminders} href="/reminders" />
          </div>
        </section>

        {/* Urgent Overdue Alert Banner if any exist */}
        {overdueRequests.length > 0 && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-900 shadow-sm animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold">
                  {overdueRequests.length} Document Request{overdueRequests.length > 1 ? 's are' : ' is'} Overdue
                </p>
                <p className="text-xs text-rose-700 mt-0.5">
                  Clients have missed their target accounting submission deadlines. Reminders or manual chases are recommended.
                </p>
              </div>
            </div>
            <Link
              href="/requests?status=Overdue"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-white border border-rose-200 hover:bg-rose-100 rounded-xl transition-colors shrink-0"
            >
              <span>View Overdue ({overdueRequests.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Top 4 KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Clients */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Active Clients</span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900">{metrics.totalClients}</span>
              <Link href="/clients" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                Directory <ChevronRightIcon />
              </Link>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">All assigned to practice team</p>
          </div>

          {/* Card 2: Pending Requests */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Requests</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900">
                {metrics.pendingRequests + metrics.partiallyCompleteRequests}
              </span>
              <span className="text-xs text-amber-600 font-medium">
                {metrics.partiallyCompleteRequests} partially done
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Awaiting client submissions</p>
          </div>

          {/* Card 3: Documents Awaiting Review */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Needs Review</span>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900">{metrics.documentsAwaitingReview}</span>
              <Link href="/documents?status=uploaded" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
                Review <ChevronRightIcon />
              </Link>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Uploaded files requiring sign-off</p>
          </div>

          {/* Card 4: Overall Completion Rate */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Completion Rate</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900">{metrics.overallCompletionRate}%</span>
              <span className="text-xs text-emerald-600 font-medium">
                {metrics.completedRequests} fully closed
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${metrics.overallCompletionRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Middle Two-Column Grid: Active Requests Table + Activity Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Left: Active Requests Table Preview */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Current Document Requests</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Live status across all active accounting engagements
                </p>
              </div>
              <Link
                href="/requests"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <span>View All ({requests.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-semibold text-[10px]">
                    <th className="pb-3 pl-2">Request & Client</th>
                    <th className="pb-3">Period</th>
                    <th className="pb-3">Progress</th>
                    <th className="pb-3">Due Date</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 pr-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.slice(0, 5).map((req) => {
                    const totalDocs = req.requirements.length;
                    const approvedDocs = req.requirements.filter((r) => r.status === 'approved').length;
                    const uploadedDocs = req.requirements.filter((r) => r.status === 'uploaded').length;
                    const receivedDocs = approvedDocs + uploadedDocs;
                    const pct = totalDocs > 0 ? Math.round((approvedDocs / totalDocs) * 100) : 0;
                    const badge = getRequestStatusBadge(req.status);
                    const daysInfo = getDaysUntil(req.dueDate);

                    return (
                      <tr key={req.id} className="hover:bg-slate-50/70 transition-colors group">
                        <td className="py-3.5 pl-2">
                          <Link href={`/requests/${req.id}`} className="font-semibold text-slate-900 hover:text-blue-600 block text-xs">
                            {req.title}
                          </Link>
                          <span className="text-[11px] text-slate-500">{req.clientCompany}</span>
                        </td>
                        <td className="py-3.5 font-medium text-slate-700">{req.accountingPeriod}</td>
                        <td className="py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-800">
                              {receivedDocs}/{totalDocs}
                            </span>
                            <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-blue-600 h-full rounded-full"
                                style={{ width: `${(receivedDocs / totalDocs) * 100}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5">
                          <span className="text-slate-800 font-medium block">{formatDate(req.dueDate)}</span>
                          <span
                            className={`text-[10px] ${
                              daysInfo.isPast ? 'text-rose-600 font-bold' : 'text-slate-400'
                            }`}
                          >
                            {daysInfo.label}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold text-[11px] border ${badge.bg}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3.5 pr-2 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              href={`/portal/${req.token}`}
                              target="_blank"
                              title="Open Client Portal"
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            <Link
                              href={`/requests/${req.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                            >
                              <span>Details</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Sidebar: Recent Activity & Quick Client Portal links */}
          <div className="space-y-6">
            {/* Quick Actions Card */}
            <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-2xl p-5 shadow-md">
              <div className="flex items-center gap-2 mb-1.5 text-blue-300">
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Fast Workflows</span>
              </div>
              <h4 className="text-base font-bold mb-1">Streamlined Month Close</h4>
              <p className="text-xs text-blue-200/80 mb-4 leading-relaxed">
                Send branded request links to clients, review uploads in real time, and verify complete tax packs.
              </p>
              <div className="space-y-2">
                <button
                  onClick={() => setIsWizardOpen(true)}
                  className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold text-xs flex items-center justify-between text-white transition-colors"
                >
                  <span>Create Document Request</span>
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <Link
                  href="/documents?status=uploaded"
                  className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 font-semibold text-xs flex items-center justify-between text-white transition-colors"
                >
                  <span>Review Pending Documents</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Live Activity Stream */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-sm font-bold text-slate-900">Audit & Activity Log</h4>
                <span className="text-[11px] text-slate-400 font-medium">Real-time</span>
              </div>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {activities.slice(0, 6).map((act) => (
                  <div key={act.id} className="text-xs relative pl-3.5 border-l-2 border-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">{act.action}</span>
                      <span className="text-[10px] text-slate-400">
                        {act.timestamp.slice(11, 16)}
                      </span>
                    </div>
                    {act.details && (
                      <p className="text-slate-500 text-[11px] mt-0.5 leading-snug">{act.details}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <RequestWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />
    </AppShell>
  );
}

function OnboardingItem({
  label,
  done,
  href,
  onClick,
  target,
}: {
  label: string;
  done: boolean;
  href?: string;
  onClick?: () => void;
  target?: string;
}) {
  const className = `flex min-h-14 items-center gap-2 rounded-xl border px-3 py-2 text-left text-[11px] font-semibold transition-colors ${done ? 'border-emerald-100 bg-emerald-50/60 text-emerald-800' : 'border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50/50'}`;
  const content = <><span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${done ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{done ? <Check className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}</span><span>{label}</span></>;
  if (href) {
    return <Link href={href} target={target} onClick={onClick} className={className}>{content}</Link>;
  }
  return <button onClick={onClick} className={className}>{content}</button>;
}

function ChevronRightIcon() {
  return (
    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}
