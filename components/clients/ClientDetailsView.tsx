'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Building2, 
  Mail, 
  Phone, 
  Calendar, 
  ShieldCheck, 
  Edit3, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Sparkles, 
  FileUp, 
  ExternalLink,
  Save,
  Send,
  Zap,
  Bot,
  Info
} from 'lucide-react';
import { Client, MonthlyDocumentItem } from '@/lib/types';
import { useDocFlowStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EditClientModal } from './EditClientModal';
import { 
  getStatusBadgeClass, 
  getDocStatusBadgeClass, 
  getProgressColor, 
  formatDateTime,
  formatRelativeTime 
} from '@/lib/utils';

interface ClientDetailsViewProps {
  client: Client;
}

export function ClientDetailsView({ client }: ClientDetailsViewProps) {
  const router = useRouter();
  const { updateClientNotes, activities } = useDocFlowStore();

  const [notesText, setNotesText] = useState(client.notes || '');
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showPhase2Notice, setShowPhase2Notice] = useState(false);

  // Filter activities specific to this client
  const clientActivities = activities.filter((a) => a.clientId === client.id);

  const handleSaveNotes = () => {
    setIsSavingNotes(true);
    setTimeout(() => {
      updateClientNotes(client.id, notesText);
      setIsSavingNotes(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    }, 200);
  };

  const monthlyDocuments = client.monthlyDocuments || [];
  const progress = client.progress || 0;
  const receivedDocs = monthlyDocuments.filter((d) => d.status === 'received');
  const pendingDocs = monthlyDocuments.filter((d) => d.status === 'pending');
  const reviewDocs = monthlyDocuments.filter((d) => d.status === 'review_needed');
  const overdueDocs = monthlyDocuments.filter((d) => d.status === 'overdue');

  return (
    <div className="space-y-6">
      {/* Top Navigation & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div className="flex items-center gap-3">
          <Link
            href="/clients"
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs"
            aria-label="Back to clients"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {client.company}
              </h1>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getStatusBadgeClass(
                  client.status
                )}`}
              >
                {client.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {client.industry} • Primary Contact: <span className="text-slate-700 font-medium">{client.name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditModalOpen(true)}
            className="font-semibold"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowPhase2Notice(!showPhase2Notice)}
            className="font-semibold shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Request Documents</span>
          </Button>
        </div>
      </div>

      {/* Phase 2 Interactive Banner if Request button clicked */}
      {showPhase2Notice && (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-start justify-between gap-4 animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-blue-950">
                Phase 2 Automated Request Engine
              </p>
              <p className="text-blue-800 leading-relaxed">
                Automated monthly document request dispatch, custom reminder schedules, and secure client magic links will be activated in Phase 2. In Phase 1, you can manage client document statuses, review flags, and tracking notes.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowPhase2Notice(false)}
            className="text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Company Info, Collection Progress, Document Checklist, Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Company & Primary Contact Card */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs">
            <h2 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Company Information & Primary Contact</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-slate-400 font-medium">Primary Contact</span>
                <p className="font-semibold text-slate-800">{client.name}</p>
                <p className="text-slate-500">{client.email}</p>
                <p className="text-slate-500">{client.phone}</p>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 font-medium">Entity & Registration</span>
                <p className="font-semibold text-slate-800">{client.businessType}</p>
                <p className="text-slate-500">Tax ID: {client.taxId || 'Not provided'}</p>
                <p className="text-slate-500">Industry: {client.industry || 'Not provided'}</p>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 font-medium">Accounting Setup</span>
                <p className="font-semibold text-slate-800">
                  Assigned: {client.assignedAccountant || client.assignedManager}
                </p>
                <p className="text-slate-500">Current Period: {client.accountingPeriod || client.currentPeriod}</p>
                <p className="text-slate-500">Year End: {client.fiscalYearEnd || client.financialYearEnd}</p>
              </div>
            </div>
          </div>

          {/* Document Collection Progress Breakdown */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Document Collection Status: {client.accountingPeriod || client.currentPeriod}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Monthly checklist reconciliation and review status
                </p>
              </div>
              <span className="text-lg font-bold text-slate-900">
                {progress}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-4">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getProgressColor(progress)}`}
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Stats chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 text-emerald-900">
                <p className="text-[11px] text-emerald-700 font-medium">Received & Verified</p>
                <p className="text-lg font-bold mt-0.5">{receivedDocs.length}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900">
                <p className="text-[11px] text-slate-500 font-medium">Pending Client</p>
                <p className="text-lg font-bold mt-0.5">{pendingDocs.length}</p>
              </div>

              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100 text-amber-900">
                <p className="text-[11px] text-amber-700 font-medium">Needs Review</p>
                <p className="text-lg font-bold mt-0.5">{reviewDocs.length}</p>
              </div>

              <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-100 text-rose-900">
                <p className="text-[11px] text-rose-700 font-medium">Overdue</p>
                <p className="text-lg font-bold mt-0.5">{overdueDocs.length}</p>
              </div>
            </div>
          </div>

          {/* Monthly Document Summary Checklist */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Monthly Document Checklist</h2>
                <p className="text-xs text-slate-500">Track required financial and tax source records</p>
              </div>
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                {monthlyDocuments.length} Documents Tracked
              </span>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
              {monthlyDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 hover:bg-slate-50/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{doc.name}</span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${getDocStatusBadgeClass(
                          doc.status
                        )}`}
                      >
                        {doc.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 font-medium">
                        {doc.category}
                      </span>
                      <span>•</span>
                      <span>Target Due: {doc.dueDate}</span>
                      {doc.uploadedDate && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-600 font-medium">
                            Uploaded {formatDateTime(doc.uploadedDate)}
                          </span>
                        </>
                      )}
                    </div>

                    {doc.notes && (
                      <p className="text-[11px] text-amber-800 bg-amber-50/80 border border-amber-200/60 px-2.5 py-1 rounded-lg mt-1 inline-block">
                        <strong>Review Note:</strong> {doc.notes}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {doc.fileName ? (
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
                        <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="font-mono text-[11px] truncate max-w-[120px]" title={doc.fileName}>
                          {doc.fileName}
                        </span>
                        <span className="text-[10px] text-slate-400">({doc.fileSize})</span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">
                        No file uploaded
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editable Accountant Notes Section */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Internal Accounting Notes</h2>
                <p className="text-xs text-slate-500">
                  Client preferences, software details, and ongoing reconciliation pointers
                </p>
              </div>
              {saveSuccess && (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold animate-fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Saved to storage
                </span>
              )}
            </div>

            <textarea
              rows={4}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="Record notes regarding this client's accounting peculiarities, payroll software, or monthly close preferences..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-y"
            />

            <div className="mt-3 flex justify-end">
              <Button
                size="sm"
                variant="primary"
                onClick={handleSaveNotes}
                isLoading={isSavingNotes}
                className="font-semibold shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Notes</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Phase 2 Automation Placeholder & Client Activity */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Collection health</h3>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${overdueDocs.length > 0 ? 'bg-rose-50 text-rose-700' : progress >= 75 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{overdueDocs.length > 0 ? 'Overdue' : progress >= 75 ? 'On Track' : 'Needs Attention'}</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-lg font-black">{progress}%</p><p className="text-[10px] text-slate-500">Completion</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-lg font-black">{pendingDocs.length}</p><p className="text-[10px] text-slate-500">Outstanding</p></div>
              <div className="rounded-xl bg-slate-50 p-3"><p className="text-lg font-black">{overdueDocs.length}</p><p className="text-[10px] text-slate-500">Overdue</p></div>
            </div>
          </div>
          {/* Phase 2 Document Request Engine Blueprint */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 shadow-xl border border-slate-700 relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <Badge variant="info" className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                <Sparkles className="w-3 h-3" />
                Phase 2 Blueprint
              </Badge>
              <span className="text-[10px] font-mono text-slate-400">Automated Dispatch</span>
            </div>

            <h3 className="text-base font-bold text-white mb-1.5">
              Automated Document Request Engine
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              In Phase 2, DocFlow will automatically trigger recurring document requests to {client.name} via email and WhatsApp magic links on the 1st of every month.
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-200">Smart Reminder Cadence</p>
                  <p className="text-[11px] text-slate-400">Every 3 days prior to due date</p>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center gap-2.5">
                <Bot className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-200">Automated Document Review</p>
                  <p className="text-[11px] text-slate-400">OCR checks date range and account #</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
              <span>Client Portal Token:</span>
              <span className="font-mono text-blue-300">tok-{client.id}-live</span>
            </div>
          </div>

          {/* Client Recent Activity Stream */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900">Audit History</h3>
              <span className="text-[11px] text-slate-400">Timeline</span>
            </div>

            {clientActivities.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No recent activity recorded for this client.
              </p>
            ) : (
              <div className="space-y-3.5">
                {clientActivities.map((act) => (
                  <div key={act.id} className="text-xs pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                    <p className="font-semibold text-slate-900 leading-snug">{act.action}</p>
                    {act.details && <p className="text-slate-500 text-[11px] mt-0.5">{act.details}</p>}
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {formatRelativeTime(act.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Client Modal */}
      <EditClientModal
        key={`${client.id}-${isEditModalOpen ? 'open' : 'closed'}`}
        isOpen={isEditModalOpen}
        client={client}
        onClose={() => setIsEditModalOpen(false)}
      />
    </div>
  );
}
