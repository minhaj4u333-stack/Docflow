'use client';

import React, { useState } from 'react';
import {
  X,
  Download,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  FileText,
  FileSpreadsheet,
  File,
  Eye,
  Calendar,
  Building2,
  User,
  HardDrive,
  ExternalLink,
} from 'lucide-react';
import { DocumentRequirement, UploadedFileMeta } from '@/lib/types';
import { formatBytes, formatDateTime, getDocumentStatusBadge, downloadMockFile } from '@/lib/utils';
import { RejectDialog } from './RejectDialog';

interface DocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  requirement: DocumentRequirement | null;
  clientCompany?: string;
  onApprove?: () => void;
  onReject?: (reason: string) => void;
  onRequestReplacement?: (reason: string) => void;
}

export function DocumentPreviewModal({
  isOpen,
  onClose,
  requirement,
  clientCompany,
  onApprove,
  onReject,
  onRequestReplacement,
}: DocumentPreviewModalProps) {
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [isReplacementMode, setIsReplacementMode] = useState(false);

  if (!isOpen || !requirement) return null;

  const file = requirement.file;
  const statusBadge = getDocumentStatusBadge(requirement.status);

  const handleDownload = () => {
    if (file) {
      downloadMockFile(file.name, file.previewText, file.type);
    } else {
      downloadMockFile(`${requirement.title.replace(/\s+/g, '_')}_Spec.txt`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              {!file ? (
                <File className="w-5 h-5" />
              ) : file.name.endsWith('.pdf') ? (
                <FileText className="w-5 h-5" />
              ) : file.name.endsWith('.xlsx') || file.name.endsWith('.csv') ? (
                <FileSpreadsheet className="w-5 h-5" />
              ) : (
                <File className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">{requirement.title}</h3>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${statusBadge.bg}`}
                >
                  {statusBadge.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {clientCompany ? `${clientCompany} • ` : ''}Category: {requirement.category}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content: Split Pane with Preview + Metadata */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
          {/* Left Main Viewer */}
          <div className="lg:col-span-2 p-6 flex flex-col bg-slate-100/50">
            {file ? (
              <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-bold text-slate-800">{file.name}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {formatBytes(file.size)}
                  </span>
                </div>

                {/* Simulated File Visual Preview */}
                <div className="flex-1 bg-slate-50 border border-slate-200/80 rounded-lg p-5 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed overflow-y-auto min-h-[260px] max-h-[380px]">
                  {file.previewText || (
                    <div className="text-center py-12 text-slate-400 font-sans">
                      <File className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p className="font-medium">File contents verified</p>
                      <p className="text-xs mt-1">Binary file preview rendered for verification.</p>
                    </div>
                  )}
                </div>

                {requirement.status === 'rejected' && requirement.rejectionReason && (
                  <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    <div className="flex items-center gap-2 font-bold mb-1">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span>Rejection Feedback:</span>
                    </div>
                    <p>{requirement.rejectionReason}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 bg-white border-2 border-dashed border-slate-200 rounded-xl p-12 flex flex-col items-center justify-center text-center">
                <File className="w-12 h-12 text-slate-300 mb-3" />
                <h4 className="text-sm font-semibold text-slate-700">No Document Uploaded Yet</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  The client has not yet uploaded a file for this requirement. Once submitted via the client portal, it will display here.
                </p>
              </div>
            )}
          </div>

          {/* Right Sidebar Metadata & Review Actions */}
          <div className="p-6 space-y-6 bg-white flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  Requirement Details
                </h4>
                <div className="space-y-2.5 text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Requirement Title</span>
                    <span className="font-semibold text-slate-800">{requirement.title}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Category</span>
                    <span className="font-medium text-slate-700">{requirement.category}</span>
                  </div>
                  {requirement.description && (
                    <div>
                      <span className="text-slate-400 block font-medium">Accountant Instruction</span>
                      <span className="text-slate-600 leading-relaxed block mt-0.5">
                        {requirement.description}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {file && (
                <div className="border-t border-slate-100 pt-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    File Metadata
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">File Name:</span>
                      <span className="font-medium text-slate-800 truncate max-w-[150px]">{file.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">File Size:</span>
                      <span className="font-medium text-slate-800">{formatBytes(file.size)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">MIME Type:</span>
                      <span className="font-mono text-[11px] text-slate-700">{file.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Uploaded At:</span>
                      <span className="font-medium text-slate-800">{formatDateTime(file.uploadedAt)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Accountant Review Decision Buttons */}
            {file && (
              <div className="border-t border-slate-100 pt-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Accountant Actions
                </p>

                {requirement.status !== 'approved' && onApprove && (
                  <button
                    onClick={() => {
                      onApprove();
                      onClose();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-sm shadow-emerald-600/20"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve Document</span>
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2">
                  {onReject && (
                    <button
                      onClick={() => {
                        setIsReplacementMode(false);
                        setRejectDialogOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs border border-rose-200 transition-colors"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}

                  {onRequestReplacement && (
                    <button
                      onClick={() => {
                        setIsReplacementMode(true);
                        setRejectDialogOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 font-semibold text-xs border border-amber-200 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Ask Replace</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reject / Replacement Feedback Dialog */}
      <RejectDialog
        isOpen={rejectDialogOpen}
        docTitle={requirement.title}
        isReplacementOnly={isReplacementMode}
        onClose={() => setRejectDialogOpen(false)}
        onConfirm={(reason) => {
          setRejectDialogOpen(false);
          if (isReplacementMode && onRequestReplacement) {
            onRequestReplacement(reason);
          } else if (onReject) {
            onReject(reason);
          }
          onClose();
        }}
      />
    </div>
  );
}
