'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  FolderArchive,
  Search,
  Filter,
  LayoutGrid,
  List,
  FileText,
  FileSpreadsheet,
  FileImage,
  File,
  Download,
  Eye,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Building2,
  Calendar,
  X,
  ExternalLink,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useDocFlowStore } from '@/lib/store';
import { DocumentCategory, DocumentRequirement, DocumentStatus } from '@/lib/types';
import {
  formatDate,
  formatDateTime,
  formatBytes,
  getDocumentStatusBadge,
  downloadMockFile,
} from '@/lib/utils';
import { DocumentPreviewModal } from '@/components/requests/DocumentPreviewModal';
import { RejectDialog } from '@/components/requests/RejectDialog';

interface FlatDocumentItem {
  requestId: string;
  requestTitle: string;
  clientId: string;
  clientCompany: string;
  accountingPeriod: string;
  requirement: DocumentRequirement;
}

export default function DocumentsLibraryPage() {
  const { requests, clients, approveDocument, rejectDocument, requestReplacement } = useDocFlowStore();

  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState<string>('All');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Preview & Action Modals
  const [previewItem, setPreviewItem] = useState<FlatDocumentItem | null>(null);
  const [rejectingItem, setRejectingItem] = useState<{
    item: FlatDocumentItem;
    isReplacement: boolean;
  } | null>(null);

  // Flatten all uploaded documents from all requests
  const allDocuments = useMemo(() => {
    const list: FlatDocumentItem[] = [];
    requests.forEach((req) => {
      req.requirements.forEach((doc) => {
        if (doc.file) {
          list.push({
            requestId: req.id,
            requestTitle: req.title,
            clientId: req.clientId,
            clientCompany: req.clientCompany,
            accountingPeriod: req.accountingPeriod,
            requirement: doc,
          });
        }
      });
    });
    return list;
  }, [requests]);

  // Unique periods & categories
  const periods = useMemo(() => {
    const set = new Set<string>();
    allDocuments.forEach((d) => set.add(d.accountingPeriod));
    return Array.from(set);
  }, [allDocuments]);

  const categories: DocumentCategory[] = [
    'Bank statements',
    'Sales invoices',
    'Purchase invoices',
    'Expense receipts',
    'Payroll reports',
    'Tax documents',
    'Custom document type',
  ];

  // Filtering
  const filteredDocuments = useMemo(() => {
    return allDocuments.filter((docItem) => {
      const file = docItem.requirement.file!;
      const matchSearch =
        file.name.toLowerCase().includes(search.toLowerCase()) ||
        docItem.clientCompany.toLowerCase().includes(search.toLowerCase()) ||
        docItem.requirement.title.toLowerCase().includes(search.toLowerCase());

      const matchClient = selectedClient === 'All' || docItem.clientId === selectedClient;
      const matchPeriod = selectedPeriod === 'All' || docItem.accountingPeriod === selectedPeriod;
      const matchCategory = selectedCategory === 'All' || docItem.requirement.category === selectedCategory;
      const matchStatus = selectedStatus === 'All' || docItem.requirement.status === selectedStatus;

      return matchSearch && matchClient && matchPeriod && matchCategory && matchStatus;
    });
  }, [allDocuments, search, selectedClient, selectedPeriod, selectedCategory, selectedStatus]);

  const getDocIcon = (filename: string) => {
    if (filename.endsWith('.pdf')) return FileText;
    if (filename.endsWith('.xlsx') || filename.endsWith('.csv')) return FileSpreadsheet;
    if (filename.endsWith('.png') || filename.endsWith('.jpg')) return FileImage;
    return File;
  };

  return (
    <AppShell
      title="Documents Library"
      subtitle="Centralized management, verification, and audit of all client submitted files."
      breadcrumbs={[{ label: 'Documents Library' }]}
      actions={
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-lg transition-colors ${
              viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
            title="Table View"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg transition-colors ${
              viewMode === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
            title="Grid View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Review Status Quick Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {[
            { id: 'All', label: 'All Files', count: allDocuments.length },
            {
              id: 'uploaded',
              label: 'Awaiting Review',
              count: allDocuments.filter((d) => d.requirement.status === 'uploaded').length,
              color: 'text-blue-600',
            },
            {
              id: 'approved',
              label: 'Approved',
              count: allDocuments.filter((d) => d.requirement.status === 'approved').length,
              color: 'text-emerald-600',
            },
            {
              id: 'rejected',
              label: 'Rejected',
              count: allDocuments.filter((d) => d.requirement.status === 'rejected').length,
              color: 'text-rose-600',
            },
          ].map((pill) => {
            const isSelected = selectedStatus === pill.id;
            return (
              <button
                key={pill.id}
                onClick={() => setSelectedStatus(pill.id)}
                className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter Controls Row */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by file name, client, or requirement..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Multi-Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Filter by Client */}
            <select
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Clients ({clients.length})</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company}
                </option>
              ))}
            </select>

            {/* Filter by Month / Accounting Period */}
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Periods</option>
              {periods.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            {/* Filter by Document Type */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {(search ||
              selectedClient !== 'All' ||
              selectedPeriod !== 'All' ||
              selectedCategory !== 'All' ||
              selectedStatus !== 'All') && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedClient('All');
                  setSelectedPeriod('All');
                  setSelectedCategory('All');
                  setSelectedStatus('All');
                }}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold px-2 py-1"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* VIEW 1: TABLE VIEW */}
        {viewMode === 'table' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Filename</th>
                    <th className="py-3.5 px-4">Client</th>
                    <th className="py-3.5 px-4">Requirement & Category</th>
                    <th className="py-3.5 px-4">File Size</th>
                    <th className="py-3.5 px-4">Uploaded Date</th>
                    <th className="py-3.5 px-4">Review Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDocuments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        <FolderArchive className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                        <p className="font-semibold text-slate-700">No documents found</p>
                        <p className="text-xs text-slate-400 mt-1">
                          Try broadening search criteria or reset filters.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredDocuments.map((item) => {
                      const file = item.requirement.file!;
                      const badge = getDocumentStatusBadge(item.requirement.status);
                      const DocIcon = getDocIcon(file.name);

                      return (
                        <tr key={file.id} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="py-4 px-4">
                            <button
                              onClick={() => setPreviewItem(item)}
                              className="font-bold text-slate-900 group-hover:text-blue-600 text-left flex items-center gap-2.5"
                            >
                              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <DocIcon className="w-4 h-4" />
                              </div>
                              <span className="truncate max-w-xs">{file.name}</span>
                            </button>
                          </td>
                          <td className="py-4 px-4">
                            <Link
                              href={`/clients/${item.clientId}`}
                              className="font-semibold text-slate-800 hover:text-blue-600 block"
                            >
                              {item.clientCompany}
                            </Link>
                            <span className="text-[11px] text-slate-400">
                              {item.accountingPeriod}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-medium text-slate-800 block">
                              {item.requirement.title}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {item.requirement.category}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-mono text-[11px] text-slate-500">
                            {formatBytes(file.size)}
                          </td>
                          <td className="py-4 px-4 text-slate-600">
                            {formatDateTime(file.uploadedAt)}
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[10px] border ${badge.bg}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setPreviewItem(item)}
                                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Preview Document"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() =>
                                  downloadMockFile(file.name, file.previewText, file.type)
                                }
                                className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Download Sample"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              {item.requirement.status !== 'approved' && (
                                <button
                                  onClick={() =>
                                    approveDocument(item.requestId, item.requirement.id)
                                  }
                                  className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                                  title="Approve Document"
                                >
                                  Approve
                                </button>
                              )}
                              <button
                                onClick={() =>
                                  setRejectingItem({ item, isReplacement: false })
                                }
                                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                                title="Reject Document"
                              >
                                <AlertTriangle className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 2: GRID / CARD VIEW */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocuments.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
                <FolderArchive className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="font-semibold text-slate-700">No documents found</p>
                <p className="text-xs text-slate-400 mt-1">Try resetting filter criteria.</p>
              </div>
            ) : (
              filteredDocuments.map((item) => {
                const file = item.requirement.file!;
                const badge = getDocumentStatusBadge(item.requirement.status);
                const DocIcon = getDocIcon(file.name);

                return (
                  <div
                    key={file.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <DocIcon className="w-5 h-5" />
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[10px] border ${badge.bg}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <button
                        onClick={() => setPreviewItem(item)}
                        className="font-bold text-sm text-slate-900 hover:text-blue-600 text-left line-clamp-1 block mb-1"
                      >
                        {file.name}
                      </button>

                      <p className="text-xs text-slate-500 line-clamp-1">
                        {item.requirement.title}
                      </p>

                      <div className="mt-3 pt-3 border-t border-slate-100 text-xs space-y-1 text-slate-500">
                        <div className="flex justify-between">
                          <span>Client:</span>
                          <span className="font-semibold text-slate-800">{item.clientCompany}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Period:</span>
                          <span className="text-slate-700 font-medium">{item.accountingPeriod}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Size:</span>
                          <span className="font-mono text-[11px] text-slate-600">
                            {formatBytes(file.size)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Uploaded:</span>
                          <span className="text-slate-600">{formatDate(file.uploadedAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setPreviewItem(item)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Preview"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => downloadMockFile(file.name, file.previewText, file.type)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Download sample"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        {item.requirement.status !== 'approved' && (
                          <button
                            onClick={() => approveDocument(item.requestId, item.requirement.id)}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          onClick={() => setRejectingItem({ item, isReplacement: false })}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Reject"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <DocumentPreviewModal
          isOpen={true}
          onClose={() => setPreviewItem(null)}
          requirement={previewItem.requirement}
          clientCompany={previewItem.clientCompany}
          onApprove={() => approveDocument(previewItem.requestId, previewItem.requirement.id)}
          onReject={(reason) =>
            rejectDocument(previewItem.requestId, previewItem.requirement.id, reason)
          }
          onRequestReplacement={(reason) =>
            requestReplacement(previewItem.requestId, previewItem.requirement.id, reason)
          }
        />
      )}

      {/* Rejection / Replacement Dialog */}
      {rejectingItem && (
        <RejectDialog
          isOpen={true}
          docTitle={rejectingItem.item.requirement.title}
          isReplacementOnly={rejectingItem.isReplacement}
          onClose={() => setRejectingItem(null)}
          onConfirm={(reason) => {
            if (rejectingItem.isReplacement) {
              requestReplacement(
                rejectingItem.item.requestId,
                rejectingItem.item.requirement.id,
                reason
              );
            } else {
              rejectDocument(
                rejectingItem.item.requestId,
                rejectingItem.item.requirement.id,
                reason
              );
            }
            setRejectingItem(null);
          }}
        />
      )}
    </AppShell>
  );
}
