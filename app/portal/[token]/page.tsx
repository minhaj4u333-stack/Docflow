'use client';

import React, { useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ShieldAlert,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Calendar,
  Building2,
  FileSpreadsheet,
  FileImage,
  File,
  X,
  ExternalLink,
  Eye,
  Download,
  Sparkles,
  Info,
  Check,
  RotateCcw,
} from 'lucide-react';
import { useDocFlowStore } from '@/lib/store';
import { DocumentRequirement } from '@/lib/types';
import {
  formatDate,
  formatBytes,
  getDocumentStatusBadge,
  getDaysUntil,
  downloadMockFile,
} from '@/lib/utils';

const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'csv', 'xlsx'];
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export default function ClientUploadPortalPage() {
  const params = useParams();
  const token = params.token as string;
  const { requests, uploadDocument } = useDocFlowStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Find request by token
  const request = requests.find((r) => r.token === token);

  // Upload Interaction State
  const [targetDocId, setTargetDocId] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Simulation State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);

  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);

  // Preview existing requirement
  const [previewRequirement, setPreviewRequirement] = useState<DocumentRequirement | null>(null);

  if (!request) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Portal Link Invalid or Expired</h2>
          <p className="text-xs text-slate-500 mt-2 mb-6 leading-relaxed">
            This client upload portal token was not recognized. Please check the link provided in your email or contact your accounting manager.
          </p>
          <Link
            href="/requests"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition-colors"
          >
            <span>Return to Accountant Console</span>
          </Link>
        </div>
      </div>
    );
  }

  const defaultTargetDocId =
    request.requirements.find((r) => r.status === 'pending' || r.status === 'rejected')?.id ??
    request.requirements[0]?.id ??
    '';
  const activeTargetDocId = request.requirements.some((r) => r.id === targetDocId)
    ? targetDocId
    : defaultTargetDocId;
  const targetRequirement = request.requirements.find((r) => r.id === activeTargetDocId);

  const totalDocs = request.requirements.length;
  const approvedDocs = request.requirements.filter((r) => r.status === 'approved').length;
  const uploadedDocs = request.requirements.filter((r) => r.status === 'uploaded').length;
  const receivedDocs = approvedDocs + uploadedDocs;
  const progressPct = totalDocs > 0 ? Math.round((receivedDocs / totalDocs) * 100) : 0;
  const daysInfo = getDaysUntil(request.dueDate);

  // File Validation
  const validateAndSetFile = (file: File) => {
    setValidationError(null);
    setSubmissionSuccess(null);

    // Validate size
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError(`File size exceeds 25MB limit (${formatBytes(file.size)}). Please compress or choose a smaller file.`);
      return;
    }

    // Validate extension
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setValidationError(`Unsupported file format (.${extension}). Allowed formats are PDF, JPG, PNG, CSV, XLSX.`);
      return;
    }

    setSelectedFile(file);
    // Create temporary browser object URL for preview
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleRemoveSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setValidationError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSimulatedSubmit = () => {
    if (!selectedFile) {
      setValidationError('Please select or drag-and-drop a file before uploading.');
      return;
    }
    if (!activeTargetDocId) {
      setValidationError('Please select which document requirement you are uploading for.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(15);

    // Simulate progress ticks
    const t1 = setTimeout(() => setUploadProgress(45), 300);
    const t2 = setTimeout(() => setUploadProgress(85), 700);
    const t3 = setTimeout(() => {
      setUploadProgress(100);

      // Perform state update in DocFlow store
      uploadDocument(
        request.id,
        activeTargetDocId,
        {
          name: selectedFile.name,
          size: selectedFile.size,
          type: selectedFile.type || 'application/octet-stream',
          blobUrl: previewUrl || undefined,
          previewText: `Client Uploaded Document: ${selectedFile.name}\nSize: ${formatBytes(selectedFile.size)}\nUploaded via Client Portal on ${new Date().toLocaleDateString('en-GB')}`,
        },
        'Client'
      );

      setIsUploading(false);
      setSubmissionSuccess(`Successfully uploaded "${selectedFile.name}" for "${targetRequirement?.title}"! Your accountant has been notified.`);
      handleRemoveSelectedFile();

      // Switch to next outstanding requirement
      const nextPending = request.requirements.find(
        (r) => r.id !== activeTargetDocId && (r.status === 'pending' || r.status === 'rejected')
      );
      if (nextPending) {
        setTargetDocId(nextPending.id);
      }
    }, 1100);
  };

  const getFileCategoryIcon = (filename: string) => {
    if (filename.endsWith('.pdf')) return FileText;
    if (filename.endsWith('.xlsx') || filename.endsWith('.csv')) return FileSpreadsheet;
    if (filename.endsWith('.png') || filename.endsWith('.jpg') || filename.endsWith('.jpeg')) return FileImage;
    return File;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 text-slate-900 pb-16 font-sans">
      {/* Client Portal Branded Top Navbar - NO ACCOUNTANT SIDEBAR */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-md shadow-blue-600/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Accounting Firm
              </span>
              <h1 className="text-sm font-bold text-slate-900">Apex Accounting Partners</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold text-slate-800 block">{request.clientCompany}</span>
              <span className="text-[11px] text-slate-400">Client Portal</span>
            </div>
            <Link
              href="/requests"
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold px-2.5 py-1 rounded-lg hover:bg-blue-50 transition-colors border border-blue-200/60"
            >
              Back to Console
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 space-y-6">
        {/* Prototype Disclaimer Banner (Required in prompt) */}
        <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 text-blue-900 text-xs flex items-start gap-3">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">Frontend Demonstration Prototype: </span>
            <span className="text-blue-800">
              Simulated token verification. Files are handled via in-browser memory & temporary object URLs. No external services or unencrypted transmissions are performed.
            </span>
          </div>
        </div>

        {/* Portal Welcome & Progress Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                Document Submission Request
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2 tracking-tight">
                {request.title}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Requested for: <span className="font-semibold text-slate-700">{request.clientCompany}</span> • Accounting Period: <span className="font-semibold text-slate-700">{request.accountingPeriod}</span>
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs shrink-0 sm:text-right">
              <span className="text-slate-400 block font-medium">Submission Deadline</span>
              <span className="font-bold text-slate-800 text-sm">{formatDate(request.dueDate)}</span>
              <span
                className={`block font-semibold text-[11px] mt-0.5 ${
                  daysInfo.isPast ? 'text-rose-600 font-bold' : 'text-slate-500'
                }`}
              >
                {daysInfo.label}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                Overall Collection Progress: {receivedDocs} of {totalDocs} Received
              </span>
              <span className="font-black text-blue-600 text-sm">{progressPct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  progressPct === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {request.notes && (
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
              <div className="flex items-center gap-2 font-bold mb-1">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Note from your Accountant:</span>
              </div>
              <p className="leading-relaxed">{request.notes}</p>
            </div>
          )}
        </div>

        {/* Success Alert Banner after submission */}
        {submissionSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between gap-3 shadow-sm animate-in fade-in">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="font-medium">{submissionSuccess}</p>
            </div>
            <button
              onClick={() => setSubmissionSuccess(null)}
              className="p-1 text-emerald-600 hover:text-emerald-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Two-Column Layout: Left Upload Area / Right Requirement Checklist */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT 7 COLS: UPLOAD ZONE & FILE CONTROLS */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">Upload Document</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Select requirement and upload corresponding accounting document.
              </p>
            </div>

            {/* Target Requirement Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Uploading for Requirement:
              </label>
              <select
                value={activeTargetDocId}
                onChange={(e) => setTargetDocId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {request.requirements.map((req) => (
                  <option key={req.id} value={req.id}>
                    {req.title} ({req.status.toUpperCase()})
                  </option>
                ))}
              </select>

              {targetRequirement && (
                <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-800">{targetRequirement.title}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                        targetRequirement.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : targetRequirement.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {targetRequirement.status === 'rejected' ? 'Needs Replacement' : targetRequirement.status}
                    </span>
                  </div>
                  {targetRequirement.description && (
                    <p className="text-slate-500 text-[11px]">{targetRequirement.description}</p>
                  )}
                  {targetRequirement.status === 'rejected' && targetRequirement.rejectionReason && (
                    <div className="mt-2 p-2 rounded bg-rose-50 text-rose-800 text-[11px] border border-rose-200">
                      <span className="font-bold">Accountant Feedback: </span>
                      {targetRequirement.rejectionReason}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-blue-600 bg-blue-50/70 scale-[0.99]'
                  : 'border-slate-300 hover:border-blue-500 hover:bg-slate-50/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.csv,.xlsx"
                className="hidden"
                onChange={handleFileChange}
              />

              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
                <UploadCloud className="w-7 h-7" />
              </div>

              <p className="text-sm font-bold text-slate-800">
                Drag and drop your file here, or <span className="text-blue-600 underline">browse</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Supported formats: PDF, JPG, PNG, CSV, XLSX (Max 25MB)
              </p>
            </div>

            {/* Validation Error Message */}
            {validationError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Selected File Preview Box */}
            {selectedFile && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 truncate max-w-xs">
                        {selectedFile.name}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {formatBytes(selectedFile.size)} • {selectedFile.type || 'Document'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleRemoveSelectedFile}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                    title="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Image Thumbnail Preview if image */}
                {selectedFile.type.startsWith('image/') && previewUrl && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 max-h-48 bg-slate-100 flex items-center justify-center">
                    <img
                      src={previewUrl}
                      alt="Upload Preview"
                      className="max-h-48 object-contain"
                    />
                  </div>
                )}

                {/* Upload Progress Simulation Bar */}
                {isUploading && (
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-600 font-semibold">
                      <span>Simulating secure browser upload...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={handleRemoveSelectedFile}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={handleSimulatedSubmit}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-600/20 disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Uploading...' : 'Confirm & Submit'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT 5 COLS: REQUIREMENTS CHECKLIST */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <h3 className="text-base font-bold text-slate-900">Required Documents</h3>
                <span className="text-xs text-slate-400 font-medium">
                  {request.requirements.length} total
                </span>
              </div>

              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {request.requirements.map((req, idx) => {
                  const isTarget = req.id === activeTargetDocId;
                  const isDone = req.status === 'approved' || req.status === 'uploaded';
                  const isRejected = req.status === 'rejected';

                  return (
                    <div
                      key={req.id}
                      onClick={() => setTargetDocId(req.id)}
                      className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        isTarget
                          ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 ${
                              isDone
                                ? 'bg-emerald-100 text-emerald-700'
                                : isRejected
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isDone ? <Check className="w-3 h-3" /> : idx + 1}
                          </span>
                          <div>
                            <p className="font-bold text-slate-900">{req.title}</p>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              {req.category}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            req.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : req.status === 'uploaded'
                              ? 'bg-blue-100 text-blue-800'
                              : req.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {req.status === 'approved'
                            ? 'Approved'
                            : req.status === 'uploaded'
                            ? 'In Review'
                            : req.status === 'rejected'
                            ? 'Action Needed'
                            : 'Pending'}
                        </span>
                      </div>

                      {req.rejectionReason && (
                        <p className="text-[11px] text-rose-600 mt-2 p-1.5 bg-rose-50 rounded border border-rose-200">
                          Accountant Note: {req.rejectionReason}
                        </p>
                      )}

                      {req.file && (
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                          <span className="truncate max-w-[170px] font-mono">{req.file.name}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadMockFile(req.file!.name, req.file!.previewText, req.file!.type);
                            }}
                            className="text-blue-600 hover:underline flex items-center gap-1"
                          >
                            <Download className="w-3 h-3" />
                            <span>Download</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-400">
              Need assistance? Email{' '}
              <a href="mailto:support@apexaccounting.co.uk" className="text-blue-600 underline">
                support@apexaccounting.co.uk
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
