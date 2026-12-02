'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  FileText,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Copy,
  CopyCheck,
  Download,
  Eye,
  RotateCcw,
  Plus,
  Trash2,
  Upload,
  User,
  ArrowRight,
  FileCheck,
  FileSpreadsheet,
  File,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useDocFlowStore } from '@/lib/store';
import { DocumentRequirement } from '@/lib/types';
import {
  formatDate,
  formatDateTime,
  formatBytes,
  getRequestStatusBadge,
  getDocumentStatusBadge,
  downloadMockFile,
  getDaysUntil,
} from '@/lib/utils';
import { DocumentPreviewModal } from '@/components/requests/DocumentPreviewModal';
import { RejectDialog } from '@/components/requests/RejectDialog';

export default function RequestDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.id as string;

  const {
    requests,
    clients,
    activities,
    approveDocument,
    rejectDocument,
    requestReplacement,
    uploadDocument,
    updateRequest,
  } = useDocFlowStore();

  const [activeTab, setActiveTab] = useState<'checklist' | 'uploaded' | 'missing' | 'timeline'>('checklist');
  const [selectedDocForPreview, setSelectedDocForPreview] = useState<DocumentRequirement | null>(null);
  const [rejectingDoc, setRejectingDoc] = useState<{ doc: DocumentRequirement; isReplacement: boolean } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Add Requirement Inline Form State
  const [isAddingReq, setIsAddingReq] = useState(false);
  const [newReqTitle, setNewReqTitle] = useState('');
  const [newReqCategory, setNewReqCategory] = useState<DocumentRequirement['category']>('Bank statements');
  const [newReqDesc, setNewReqDesc] = useState('');
  const requirementSequence = useRef(0);

  // Upload On Behalf Modal / file input ref
  const [uploadingDocId, setUploadingDocId] = useState<string | null>(null);

  const request = requests.find((r) => r.id === requestId);

  if (!request) {
    return (
      <AppShell title="Request Not Found">
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Document Request Not Found</h2>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            The requested document collection was deleted or does not exist.
          </p>
          <Link
            href="/requests"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl"
          >
            Back to Requests Table
          </Link>
        </div>
      </AppShell>
    );
  }

  const client = clients.find((c) => c.id === request.clientId);

  const totalRequirements = request.requirements.length;
  const approvedDocs = request.requirements.filter((r) => r.status === 'approved');
  const uploadedDocs = request.requirements.filter((r) => r.status === 'uploaded');
  const rejectedDocs = request.requirements.filter((r) => r.status === 'rejected');
  const pendingDocs = request.requirements.filter((r) => r.status === 'pending');

  const completionPct = totalRequirements > 0
    ? Math.round((approvedDocs.length / totalRequirements) * 100)
    : 0;

  const statusBadge = getRequestStatusBadge(request.status);
  const daysInfo = getDaysUntil(request.dueDate);

  // Missing documents are those still pending OR rejected (need replacement)
  const missingRequirements = request.requirements.filter(
    (r) => r.status === 'pending' || r.status === 'rejected'
  );

  const uploadedRequirements = request.requirements.filter((r) => r.file !== undefined);

  const requestActivities = activities.filter((a) => a.requestId === request.id);

  const handleCopyPortal = () => {
    const url = `${window.location.origin}/portal/${request.token}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleAddRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReqTitle.trim()) return;

    const newReqItem: DocumentRequirement = {
      id: `doc-${request.id}-${++requirementSequence.current}`,
      title: newReqTitle.trim(),
      category: newReqCategory,
      description: newReqDesc.trim() || undefined,
      status: 'pending',
    };

    updateRequest(request.id, {
      requirements: [...request.requirements, newReqItem],
    });

    setNewReqTitle('');
    setNewReqDesc('');
    setIsAddingReq(false);
  };

  const handleAccountantUpload = (docId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      uploadDocument(
        request.id,
        docId,
        {
          name: file.name,
          size: file.size,
          type: file.type || 'application/octet-stream',
          blobUrl: URL.createObjectURL(file),
          previewText: `Accountant Verified Upload: ${file.name}\nSize: ${formatBytes(file.size)}\nUploaded directly via Accountant console.`,
        },
        'Accountant'
      );
    };
    reader.readAsArrayBuffer(file);
    setUploadingDocId(null);
  };

  return (
    <AppShell
      title={request.title}
      subtitle={`Document Collection • ${request.clientCompany} • ${request.accountingPeriod}`}
      breadcrumbs={[
        { label: 'Document Requests', href: '/requests' },
        { label: request.title },
      ]}
      actions={
        <div className="flex items-center gap-2">
          {/* Copy Client Portal Link */}
          <button
            onClick={handleCopyPortal}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors shadow-sm"
          >
            {copiedLink ? (
              <>
                <CopyCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy Portal Link</span>
              </>
            )}
          </button>

          {/* Open Client Portal in New Tab */}
          <Link
            href={`/portal/${request.token}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-600/20"
          >
            <span>Open Client Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Top Request Summary & Completion Banner */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            {/* Col 1: Client Info */}
            <div className="space-y-1.5 md:pr-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Client Information
              </span>
              <h3 className="text-base font-bold text-slate-900">
                <Link
                  href={`/clients/${request.clientId}`}
                  className="hover:text-blue-600 transition-colors"
                >
                  {request.clientCompany}
                </Link>
              </h3>
              <p className="text-xs text-slate-500">{request.clientName}</p>
              <p className="text-xs text-slate-500 font-mono">{request.clientEmail}</p>
              {client && (
                <span className="inline-block text-[11px] font-medium text-slate-400 mt-1">
                  Manager: {client.assignedManager}
                </span>
              )}
            </div>

            {/* Col 2: Due Date & Status */}
            <div className="space-y-2 md:px-4 pt-4 md:pt-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Deadline & Status
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold text-xs border ${statusBadge.bg}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
                  {statusBadge.label}
                </span>
              </div>
              <div className="text-xs">
                <span className="text-slate-400 block font-medium">Due Date:</span>
                <span className="font-semibold text-slate-800">{formatDate(request.dueDate)}</span>
                <span
                  className={`block text-[11px] font-medium mt-0.5 ${
                    daysInfo.isPast ? 'text-rose-600 font-bold' : 'text-slate-500'
                  }`}
                >
                  {daysInfo.label}
                </span>
              </div>
            </div>

            {/* Col 3: Completion Progress (Requirement 3 & 7) */}
            <div className="space-y-2 md:px-4 pt-4 md:pt-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Completion Percentage
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-slate-900">{completionPct}%</span>
                <span className="text-xs font-semibold text-slate-600">
                  {approvedDocs.length} of {totalRequirements} Approved
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    completionPct === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                  }`}
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Approved documents count toward completion.
              </p>
            </div>

            {/* Col 4: Breakdown Pills */}
            <div className="space-y-2 md:pl-4 pt-4 md:pt-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Document Breakdown
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-100">
                  <span className="block font-bold text-sm">{approvedDocs.length}</span>
                  <span className="text-[10px]">Approved</span>
                </div>
                <div className="p-2 rounded-lg bg-blue-50 text-blue-800 border border-blue-100">
                  <span className="block font-bold text-sm">{uploadedDocs.length}</span>
                  <span className="text-[10px]">In Review</span>
                </div>
                <div className="p-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-100">
                  <span className="block font-bold text-sm">{pendingDocs.length}</span>
                  <span className="text-[10px]">Pending</span>
                </div>
                <div className="p-2 rounded-lg bg-rose-50 text-rose-800 border border-rose-100">
                  <span className="block font-bold text-sm">{rejectedDocs.length}</span>
                  <span className="text-[10px]">Rejected</span>
                </div>
              </div>
            </div>
          </div>

          {request.notes && (
            <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-600 bg-slate-50/60 p-3 rounded-xl border">
              <span className="font-semibold text-slate-800 mr-2">Accountant Instructions:</span>
              {request.notes}
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-4 text-xs font-semibold">
            {[
              { id: 'checklist', label: 'All Document Requirements', count: totalRequirements },
              { id: 'uploaded', label: 'Uploaded & In Review', count: uploadedRequirements.length },
              { id: 'missing', label: 'Missing / Outstanding', count: missingRequirements.length },
              { id: 'timeline', label: 'Activity Timeline', count: requestActivities.length },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`pb-3 pt-1 flex items-center gap-1.5 border-b-2 transition-all ${
                    isActive
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                      isActive ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {activeTab === 'checklist' && (
            <button
              onClick={() => setIsAddingReq(!isAddingReq)}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 pb-3"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAddingReq ? 'Cancel' : 'Add Requirement'}</span>
            </button>
          )}
        </div>

        {/* Inline Add Requirement Form */}
        {isAddingReq && (
          <form
            onSubmit={handleAddRequirement}
            className="p-5 rounded-2xl bg-blue-50/50 border border-blue-200 shadow-sm space-y-3 animate-in fade-in"
          >
            <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider">
              Add New Document Requirement to Request
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  required
                  placeholder="Requirement title (e.g. PayPal Annual Transaction Summary)"
                  value={newReqTitle}
                  onChange={(e) => setNewReqTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <select
                  value={newReqCategory}
                  onChange={(e) => setNewReqCategory(e.target.value as DocumentRequirement['category'])}
                  className="w-full px-3 py-2 text-sm bg-white border border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Bank statements">Bank statements</option>
                  <option value="Sales invoices">Sales invoices</option>
                  <option value="Purchase invoices">Purchase invoices</option>
                  <option value="Expense receipts">Expense receipts</option>
                  <option value="Payroll reports">Payroll reports</option>
                  <option value="Tax documents">Tax documents</option>
                  <option value="Custom document type">Custom document type</option>
                </select>
              </div>
            </div>
            <input
              type="text"
              placeholder="Optional instruction or guidelines for client..."
              value={newReqDesc}
              onChange={(e) => setNewReqDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAddingReq(false)}
                className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-sm"
              >
                Add Requirement
              </button>
            </div>
          </form>
        )}

        {/* TAB 1: ALL DOCUMENT REQUIREMENTS CHECKLIST */}
        {activeTab === 'checklist' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-100">
              {request.requirements.map((doc, idx) => {
                const badge = getDocumentStatusBadge(doc.status);
                const file = doc.file;

                return (
                  <div
                    key={doc.id}
                    className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 flex-1">
                      <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900">{doc.title}</h4>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            {doc.category}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[10px] border ${badge.bg}`}
                          >
                            {badge.label}
                          </span>
                        </div>

                        {doc.description && (
                          <p className="text-xs text-slate-500">{doc.description}</p>
                        )}

                        {/* File preview badge if uploaded */}
                        {file && (
                          <div className="flex items-center gap-3 pt-1 text-xs">
                            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 text-blue-600" />
                              <span>{file.name}</span>
                            </span>
                            <span className="text-slate-400 font-mono text-[11px]">
                              {formatBytes(file.size)}
                            </span>
                            <span className="text-slate-400 text-[11px]">
                              Uploaded {formatDateTime(file.uploadedAt)}
                            </span>
                          </div>
                        )}

                        {/* Rejection notice */}
                        {doc.status === 'rejected' && doc.rejectionReason && (
                          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 mt-2 flex items-start gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold">Rejection Note: </span>
                              <span>{doc.rejectionReason}</span>
                              <span className="block text-[10px] text-rose-600 mt-0.5">
                                Client portal prompts client for updated replacement.
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons for this Requirement */}
                    <div className="flex items-center gap-2 shrink-0 md:self-center">
                      {file ? (
                        <>
                          <button
                            onClick={() => setSelectedDocForPreview(doc)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors shadow-sm"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>

                          <button
                            onClick={() => downloadMockFile(file.name, file.previewText, file.type)}
                            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Download sample file"
                          >
                            <Download className="w-4 h-4" />
                          </button>

                          {doc.status !== 'approved' && (
                            <button
                              onClick={() => approveDocument(request.id, doc.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-sm"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}

                          <button
                            onClick={() => setRejectingDoc({ doc, isReplacement: false })}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Reject document"
                          >
                            <AlertTriangle className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setRejectingDoc({ doc, isReplacement: true })}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Request replacement"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer border border-blue-200">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload on Behalf</span>
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => handleAccountantUpload(doc.id, e)}
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: UPLOADED DOCUMENTS */}
        {activeTab === 'uploaded' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Uploaded Files</h3>
            {uploadedRequirements.length === 0 ? (
              <div className="py-12 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                <File className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="font-semibold text-slate-700">No uploads submitted yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  When the client uploads documents via their portal, they will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px]">
                    <tr>
                      <th className="py-3 px-3">File Name</th>
                      <th className="py-3 px-3">Requirement</th>
                      <th className="py-3 px-3">File Size</th>
                      <th className="py-3 px-3">Uploaded Date</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {uploadedRequirements.map((reqItem) => {
                      const file = reqItem.file!;
                      const badge = getDocumentStatusBadge(reqItem.status);

                      return (
                        <tr key={file.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-3">
                            <button
                              onClick={() => setSelectedDocForPreview(reqItem)}
                              className="font-bold text-slate-900 hover:text-blue-600 text-left flex items-center gap-2"
                            >
                              <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                              <span>{file.name}</span>
                            </button>
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-700">
                            {reqItem.title}
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                            {formatBytes(file.size)}
                          </td>
                          <td className="py-3 px-3 text-slate-500">
                            {formatDateTime(file.uploadedAt)}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[10px] border ${badge.bg}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedDocForPreview(reqItem)}
                                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Preview"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() =>
                                  downloadMockFile(file.name, file.previewText, file.type)
                                }
                                className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Download sample"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              {reqItem.status !== 'approved' && (
                                <button
                                  onClick={() => approveDocument(request.id, reqItem.id)}
                                  className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                                >
                                  Approve
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MISSING DOCUMENTS (Requirement 3) */}
        {activeTab === 'missing' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Missing & Rejected Documents</h3>
                <p className="text-xs text-slate-500">
                  Requirements that still require client upload or replacement
                </p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold">
                {missingRequirements.length} required
              </span>
            </div>

            {missingRequirements.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-800">All Requirements Uploaded!</p>
                <p className="text-xs text-slate-400 mt-1">
                  There are no outstanding missing documents for this request.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {missingRequirements.map((doc, idx) => (
                  <div
                    key={doc.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{doc.title}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                            doc.status === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {doc.status === 'rejected' ? 'Needs Replacement' : 'Not Uploaded Yet'}
                        </span>
                      </div>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        Category: {doc.category}
                        {doc.description ? ` • ${doc.description}` : ''}
                      </p>
                      {doc.rejectionReason && (
                        <p className="text-rose-600 text-[11px] mt-1 font-medium italic">
                          Feedback: {doc.rejectionReason}
                        </p>
                      )}
                    </div>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 bg-white border border-blue-200 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload on Behalf</span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => handleAccountantUpload(doc.id, e)}
                      />
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ACTIVITY TIMELINE (Requirement 3) */}
        {activeTab === 'timeline' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Request Activity Timeline</h3>
            <div className="space-y-4">
              {requestActivities.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  No activity recorded for this request yet.
                </p>
              ) : (
                requestActivities.map((act) => (
                  <div key={act.id} className="relative pl-6 border-l-2 border-slate-200 text-xs">
                    <div
                      className={`absolute -left-[5px] top-1 w-2 h-2 rounded-full ${
                        act.actor === 'Client'
                          ? 'bg-emerald-500'
                          : act.actor === 'Accountant'
                          ? 'bg-blue-600'
                          : 'bg-slate-400'
                      }`}
                    />
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{act.action}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                            act.actor === 'Client'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {act.actor}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(act.timestamp)}
                      </span>
                    </div>
                    {act.details && <p className="text-slate-600 text-[11px]">{act.details}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Document Preview Modal */}
      {selectedDocForPreview && (
        <DocumentPreviewModal
          isOpen={true}
          onClose={() => setSelectedDocForPreview(null)}
          requirement={selectedDocForPreview}
          clientCompany={request.clientCompany}
          onApprove={() => approveDocument(request.id, selectedDocForPreview.id)}
          onReject={(reason) => rejectDocument(request.id, selectedDocForPreview.id, reason)}
          onRequestReplacement={(reason) =>
            requestReplacement(request.id, selectedDocForPreview.id, reason)
          }
        />
      )}

      {/* Reject / Request Replacement Dialog */}
      {rejectingDoc && (
        <RejectDialog
          isOpen={true}
          docTitle={rejectingDoc.doc.title}
          isReplacementOnly={rejectingDoc.isReplacement}
          onClose={() => setRejectingDoc(null)}
          onConfirm={(reason) => {
            if (rejectingDoc.isReplacement) {
              requestReplacement(request.id, rejectingDoc.doc.id, reason);
            } else {
              rejectDocument(request.id, rejectingDoc.doc.id, reason);
            }
            setRejectingDoc(null);
          }}
        />
      )}
    </AppShell>
  );
}
