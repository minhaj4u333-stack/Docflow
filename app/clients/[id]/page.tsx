'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Building2,
  Mail,
  Phone,
  Calendar,
  User,
  Plus,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Download,
  Eye,
  ArrowRight,
  ShieldCheck,
  FileCheck,
  FileSpreadsheet,
  File,
  RotateCcw,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useDocFlowStore } from '@/lib/store';
import { formatDate, formatDateTime, formatBytes, getRequestStatusBadge, getDocumentStatusBadge, downloadMockFile } from '@/lib/utils';
import { RequestWizardModal } from '@/components/requests/RequestWizardModal';
import { DocumentPreviewModal } from '@/components/requests/DocumentPreviewModal';
import { DocumentRequirement } from '@/lib/types';

export default function ClientDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;
  const { clients, requests, activities, approveDocument, rejectDocument, requestReplacement } = useDocFlowStore();

  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [selectedReqForPreview, setSelectedReqForPreview] = useState<{
    reqId: string;
    requirement: DocumentRequirement;
  } | null>(null);

  const client = clients.find((c) => c.id === clientId);

  if (!client) {
    return (
      <AppShell title="Client Not Found">
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Client Not Found</h2>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            The requested client profile does not exist or was removed.
          </p>
          <Link
            href="/clients"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl"
          >
            Back to Client Directory
          </Link>
        </div>
      </AppShell>
    );
  }

  // All requests for this client
  const clientRequests = requests.filter((r) => r.clientId === client.id);

  // Derive Current Month Progress
  // Find current request (e.g. November 2026 or most recent)
  const currentRequest = clientRequests[0];
  const totalDocs = currentRequest ? currentRequest.requirements.length : 0;
  const approvedDocs = currentRequest ? currentRequest.requirements.filter((r) => r.status === 'approved').length : 0;
  const uploadedDocs = currentRequest ? currentRequest.requirements.filter((r) => r.status === 'uploaded').length : 0;
  const progressPct = totalDocs > 0 ? Math.round((approvedDocs / totalDocs) * 100) : 0;

  // Missing documents across all client requests (or current request)
  const missingDocs = currentRequest
    ? currentRequest.requirements.filter((r) => r.status === 'pending' || r.status === 'rejected')
    : [];

  // All uploaded files across all requests for this client
  const allUploadedFiles: Array<{
    requestId: string;
    requestTitle: string;
    requirement: DocumentRequirement;
  }> = [];

  clientRequests.forEach((req) => {
    req.requirements.forEach((doc) => {
      if (doc.file) {
        allUploadedFiles.push({
          requestId: req.id,
          requestTitle: req.title,
          requirement: doc,
        });
      }
    });
  });

  // Client-specific activities
  const clientActivities = activities.filter((act) =>
    clientRequests.some((r) => r.id === act.requestId)
  );

  return (
    <AppShell
      title={client.company}
      subtitle={`Client Account • Managed by ${client.assignedManager}`}
      breadcrumbs={[{ label: 'Clients', href: '/clients' }, { label: client.company }]}
      actions={
        <div className="flex items-center gap-2">
          {currentRequest && (
            <Link
              href={`/portal/${currentRequest.token}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors border border-blue-200"
            >
              <span>View Client Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
          <button
            onClick={() => setIsWizardOpen(true)}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-blue-600/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Request</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Client Top Profile Info Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            {/* Primary Details */}
            <div className="space-y-2 md:pr-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Client Profile
              </span>
              <h2 className="text-lg font-bold text-slate-900">{client.company}</h2>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>{client.name}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{client.email}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{client.phone}</span>
              </div>
            </div>

            {/* Corporate & Tax Metadata */}
            <div className="space-y-2 md:px-4 pt-4 md:pt-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Tax & Entity Info
              </span>
              <div className="text-xs">
                <span className="text-slate-400 block font-medium">Entity Structure</span>
                <span className="font-semibold text-slate-800">{client.businessType}</span>
              </div>
              <div className="text-xs">
                <span className="text-slate-400 block font-medium">VAT Number</span>
                <span className="font-semibold text-slate-800 font-mono">
                  {client.vatNumber || 'Not VAT Registered'}
                </span>
              </div>
              <div className="text-xs">
                <span className="text-slate-400 block font-medium">Financial Year End</span>
                <span className="font-semibold text-slate-800">{client.financialYearEnd}</span>
              </div>
            </div>

            {/* Current Month Progress (Requirement 6) */}
            <div className="space-y-2 md:px-4 pt-4 md:pt-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Current Month Progress
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-slate-900">{progressPct}%</span>
                <span className="text-xs font-semibold text-emerald-600">
                  {approvedDocs}/{totalDocs} Approved
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Period: <span className="font-semibold text-slate-700">{client.currentPeriod}</span>
              </p>
            </div>

            {/* Status & Manager */}
            <div className="space-y-3 md:pl-4 pt-4 md:pt-0 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Account Status
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-semibold text-xs border ${
                    client.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {client.status}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Assigned Accountant
                </span>
                <span className="text-xs font-semibold text-slate-800">{client.assignedManager}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section: Missing Documents & Current Month Health (Requirement 6) */}
        {currentRequest && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Missing Documents Alert Box */}
            <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-bold text-slate-900">Missing Documents</h3>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                  {missingDocs.length} outstanding
                </span>
              </div>

              {missingDocs.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p className="font-semibold text-slate-800">All Documents Uploaded!</p>
                  <p className="text-slate-400 mt-0.5">Nothing is currently missing for this period.</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {missingDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-slate-800">{doc.title}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                            doc.status === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {doc.status === 'rejected' ? 'Needs Replacement' : 'Pending Upload'}
                        </span>
                      </div>
                      {doc.rejectionReason && (
                        <p className="text-[11px] text-rose-600 mt-1 italic">
                          Feedback: {doc.rejectionReason}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Document Requests Table for this Client */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Client Document Requests</h3>
                  <p className="text-xs text-slate-500">Active and past collection cycles</p>
                </div>
                <button
                  onClick={() => setIsWizardOpen(true)}
                  className="text-xs text-blue-600 font-semibold hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Request</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 uppercase font-semibold text-[10px]">
                      <th className="pb-2.5">Request Title</th>
                      <th className="pb-2.5">Period</th>
                      <th className="pb-2.5">Completion</th>
                      <th className="pb-2.5">Due Date</th>
                      <th className="pb-2.5">Status</th>
                      <th className="pb-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {clientRequests.map((req) => {
                      const total = req.requirements.length;
                      const appCount = req.requirements.filter((r) => r.status === 'approved').length;
                      const upCount = req.requirements.filter((r) => r.status === 'uploaded').length;
                      const b = getRequestStatusBadge(req.status);

                      return (
                        <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 font-semibold text-slate-900">{req.title}</td>
                          <td className="py-3 text-slate-600 font-medium">{req.accountingPeriod}</td>
                          <td className="py-3">
                            <span className="font-semibold text-slate-800">
                              {appCount}/{total}
                            </span>{' '}
                            <span className="text-[11px] text-slate-400">
                              ({upCount > 0 ? `${upCount} in review` : 'approved'})
                            </span>
                          </td>
                          <td className="py-3 text-slate-600">{formatDate(req.dueDate)}</td>
                          <td className="py-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[10px] border ${b.bg}`}
                            >
                              {b.label}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <Link
                              href={`/requests/${req.id}`}
                              className="text-blue-600 hover:text-blue-800 font-semibold text-xs"
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Section: Uploaded Files Grid & Review (Requirement 6) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Uploaded Files & Submissions</h3>
              <p className="text-xs text-slate-500">
                All client document uploads received across accounting periods
              </p>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              {allUploadedFiles.length} file{allUploadedFiles.length === 1 ? '' : 's'} on record
            </span>
          </div>

          {allUploadedFiles.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
              <File className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="font-medium text-slate-700">No documents uploaded yet</p>
              <p className="text-slate-400 mt-1">Files uploaded by this client will show here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase font-semibold text-[10px]">
                    <th className="py-3 px-3">File Name</th>
                    <th className="py-3 px-3">Requirement</th>
                    <th className="py-3 px-3">Size</th>
                    <th className="py-3 px-3">Uploaded Date</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allUploadedFiles.map(({ requestId, requestTitle, requirement }) => {
                    const file = requirement.file!;
                    const badge = getDocumentStatusBadge(requirement.status);

                    return (
                      <tr key={file.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-3">
                          <button
                            onClick={() =>
                              setSelectedReqForPreview({ reqId: requestId, requirement })
                            }
                            className="font-bold text-slate-900 hover:text-blue-600 text-left flex items-center gap-2"
                          >
                            <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                            <span>{file.name}</span>
                          </button>
                        </td>
                        <td className="py-3 px-3 text-slate-600 font-medium">
                          {requirement.title}
                        </td>
                        <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                          {formatBytes(file.size)}
                        </td>
                        <td className="py-3 px-3 text-slate-500">
                          {formatDate(file.uploadedAt)}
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
                              onClick={() =>
                                setSelectedReqForPreview({ reqId: requestId, requirement })
                              }
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Preview"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => downloadMockFile(file.name, file.previewText, file.type)}
                              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Download Sample"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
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

        {/* Section: Request History Timeline (Requirement 6) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Client Activity & Request History</h3>
            <span className="text-xs text-slate-400">Chronological audit stream</span>
          </div>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {clientActivities.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No recent history recorded.</p>
            ) : (
              clientActivities.map((act) => (
                <div key={act.id} className="relative pl-6 border-l-2 border-slate-200 text-xs">
                  <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-blue-600" />
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-bold text-slate-900">{act.action}</span>
                    <span className="text-[11px] text-slate-400">{formatDateTime(act.timestamp)}</span>
                  </div>
                  <p className="text-slate-600">{act.details}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <RequestWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        preselectedClientId={client.id}
      />

      {selectedReqForPreview && (
        <DocumentPreviewModal
          isOpen={true}
          onClose={() => setSelectedReqForPreview(null)}
          requirement={selectedReqForPreview.requirement}
          clientCompany={client.company}
          onApprove={() =>
            approveDocument(selectedReqForPreview.reqId, selectedReqForPreview.requirement.id)
          }
          onReject={(reason) =>
            rejectDocument(selectedReqForPreview.reqId, selectedReqForPreview.requirement.id, reason)
          }
          onRequestReplacement={(reason) =>
            requestReplacement(selectedReqForPreview.reqId, selectedReqForPreview.requirement.id, reason)
          }
        />
      )}
    </AppShell>
  );
}
