'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Search,
  Plus,
  Filter,
  ArrowUpDown,
  MoreVertical,
  ExternalLink,
  Copy,
  Trash2,
  CopyCheck,
  Edit3,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
  Calendar,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useDocFlowStore } from '@/lib/store';
import { DocumentRequest, RequestStatus } from '@/lib/types';
import { formatDate, getRequestStatusBadge, getDaysUntil } from '@/lib/utils';
import { RequestWizardModal } from '@/components/requests/RequestWizardModal';

type SortField = 'dueDate' | 'clientCompany' | 'title' | 'status' | 'progress';
type SortDirection = 'asc' | 'desc';

export default function DocumentRequestsPage() {
  const router = useRouter();
  const { requests, clients, deleteRequest, duplicateRequest, updateRequest } = useDocFlowStore();

  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedClient, setSelectedClient] = useState<string>('All');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('All');

  const [sortField, setSortField] = useState<SortField>('dueDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  // Edit Request State
  const [editingRequest, setEditingRequest] = useState<DocumentRequest | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editPeriod, setEditPeriod] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Dropdown menu state
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Distinct periods for filter dropdown
  const uniquePeriods = useMemo(() => {
    const set = new Set<string>();
    requests.forEach((r) => set.add(r.accountingPeriod));
    return Array.from(set);
  }, [requests]);

  const handleCopyLink = (token: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const portalUrl = `${window.location.origin}/portal/${token}`;
    navigator.clipboard.writeText(portalUrl);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2500);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const openEditModal = (req: DocumentRequest) => {
    setEditingRequest(req);
    setEditTitle(req.title);
    setEditDueDate(req.dueDate);
    setEditPeriod(req.accountingPeriod);
    setEditNotes(req.notes || '');
    setActiveMenuId(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRequest) return;
    updateRequest(editingRequest.id, {
      title: editTitle.trim(),
      dueDate: editDueDate,
      accountingPeriod: editPeriod,
      notes: editNotes.trim(),
    });
    setEditingRequest(null);
  };

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) {
      deleteRequest(id);
      setActiveMenuId(null);
    }
  };

  const handleDuplicate = (id: string) => {
    const duplicated = duplicateRequest(id);
    setActiveMenuId(null);
    router.push(`/requests/${duplicated.id}`);
  };

  // Filter & Sort Logic
  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      const matchSearch =
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.clientCompany.toLowerCase().includes(search.toLowerCase()) ||
        r.clientName.toLowerCase().includes(search.toLowerCase());

      const matchStatus = selectedStatus === 'All' || r.status === selectedStatus;
      const matchClient = selectedClient === 'All' || r.clientId === selectedClient;
      const matchPeriod = selectedPeriod === 'All' || r.accountingPeriod === selectedPeriod;

      return matchSearch && matchStatus && matchClient && matchPeriod;
    });
  }, [requests, search, selectedStatus, selectedClient, selectedPeriod]);

  const sortedRequests = useMemo(() => {
    return [...filteredRequests].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'dueDate') {
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (sortField === 'clientCompany') {
        comparison = a.clientCompany.localeCompare(b.clientCompany);
      } else if (sortField === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortField === 'status') {
        comparison = a.status.localeCompare(b.status);
      } else if (sortField === 'progress') {
        const aApproved = a.requirements.filter((r) => r.status === 'approved').length;
        const aPct = a.requirements.length > 0 ? aApproved / a.requirements.length : 0;
        const bApproved = b.requirements.filter((r) => r.status === 'approved').length;
        const bPct = b.requirements.length > 0 ? bApproved / b.requirements.length : 0;
        comparison = aPct - bPct;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredRequests, sortField, sortDirection]);

  return (
    <AppShell
      title="Document Requests"
      subtitle="Track, edit, and orchestrate client document collection workflows."
      breadcrumbs={[{ label: 'Document Requests' }]}
      actions={
        <button
          onClick={() => setIsWizardOpen(true)}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-blue-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Create Request</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {(
            ['All', 'Pending', 'Partially Complete', 'Completed', 'Overdue', 'Draft'] as const
          ).map((st) => {
            const count =
              st === 'All' ? requests.length : requests.filter((r) => r.status === st).length;
            const isSelected = selectedStatus === st;

            return (
              <button
                key={st}
                onClick={() => setSelectedStatus(st)}
                className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{st}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter Controls Row */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search request title, client company, contact..."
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

          {/* Client & Period Dropdown Filters */}
          <div className="flex items-center gap-2.5 flex-wrap">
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

            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Periods</option>
              {uniquePeriods.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            {(selectedStatus !== 'All' ||
              selectedClient !== 'All' ||
              selectedPeriod !== 'All' ||
              search) && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedStatus('All');
                  setSelectedClient('All');
                  setSelectedPeriod('All');
                }}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold px-2 py-1"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] tracking-wider select-none">
                <tr>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-slate-900"
                    onClick={() => handleSort('title')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Request Title</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-slate-900"
                    onClick={() => handleSort('clientCompany')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Client</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3.5 px-4">Accounting Period</th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-slate-900"
                    onClick={() => handleSort('progress')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Documents</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-slate-900"
                    onClick={() => handleSort('dueDate')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Due Date</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-slate-900"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Status</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedRequests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p className="font-semibold text-slate-700">No document requests found</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Try adjusting search terms or filters, or create a new request.
                      </p>
                    </td>
                  </tr>
                ) : (
                  sortedRequests.map((req) => {
                    const totalDocs = req.requirements.length;
                    const approvedDocs = req.requirements.filter((r) => r.status === 'approved').length;
                    const uploadedDocs = req.requirements.filter((r) => r.status === 'uploaded').length;
                    const receivedDocs = approvedDocs + uploadedDocs;
                    const badge = getRequestStatusBadge(req.status);
                    const daysInfo = getDaysUntil(req.dueDate);
                    const isMenuOpen = activeMenuId === req.id;

                    return (
                      <tr key={req.id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="py-4 px-4">
                          <Link
                            href={`/requests/${req.id}`}
                            className="font-bold text-slate-900 hover:text-blue-600 block text-sm"
                          >
                            {req.title}
                          </Link>
                          {req.notes && (
                            <p className="text-[11px] text-slate-400 truncate max-w-xs mt-0.5">
                              {req.notes}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <Link
                            href={`/clients/${req.clientId}`}
                            className="font-semibold text-slate-800 hover:text-blue-600 block"
                          >
                            {req.clientCompany}
                          </Link>
                          <span className="text-[11px] text-slate-400">{req.clientName}</span>
                        </td>
                        <td className="py-4 px-4 font-medium text-slate-700">
                          {req.accountingPeriod}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-800">
                                {receivedDocs}/{totalDocs}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                ({approvedDocs} approved)
                              </span>
                            </div>
                            <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  approvedDocs === totalDocs ? 'bg-emerald-500' : 'bg-blue-600'
                                }`}
                                style={{
                                  width: `${totalDocs > 0 ? (receivedDocs / totalDocs) * 100 : 0}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-semibold text-slate-800 block">
                            {formatDate(req.dueDate)}
                          </span>
                          <span
                            className={`text-[10px] ${
                              daysInfo.isPast ? 'text-rose-600 font-bold' : 'text-slate-400'
                            }`}
                          >
                            {daysInfo.label}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold text-[11px] border ${badge.bg}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 relative">
                            {/* Copy Portal Link */}
                            <button
                              onClick={(e) => handleCopyLink(req.token, e)}
                              title="Copy Client Portal URL"
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              {copiedToken === req.token ? (
                                <span className="text-emerald-600 flex items-center gap-1 text-[11px] font-bold">
                                  <CopyCheck className="w-3.5 h-3.5" />
                                  <span>Copied!</span>
                                </span>
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {/* View Portal in New Tab */}
                            <Link
                              href={`/portal/${req.token}`}
                              target="_blank"
                              title="Open Client Portal"
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>

                            {/* View Request Details */}
                            <Link
                              href={`/requests/${req.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </Link>

                            {/* Actions Dropdown Toggle */}
                            <div className="relative">
                              <button
                                onClick={() => setActiveMenuId(isMenuOpen ? null : req.id)}
                                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                              >
                                <MoreVertical className="w-3.5 h-3.5" />
                              </button>

                              {isMenuOpen && (
                                <div
                                  className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-50 text-xs animate-in fade-in"
                                  onMouseLeave={() => setActiveMenuId(null)}
                                >
                                  <button
                                    onClick={() => openEditModal(req)}
                                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                                  >
                                    <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Edit Request</span>
                                  </button>
                                  <button
                                    onClick={() => handleDuplicate(req.id)}
                                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                                  >
                                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Duplicate Request</span>
                                  </button>
                                  <button
                                    onClick={(e) => handleCopyLink(req.token, e)}
                                    className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                                  >
                                    <CopyCheck className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Copy Portal Link</span>
                                  </button>
                                  <div className="border-t border-slate-100 my-1" />
                                  <button
                                    onClick={() => handleDelete(req.id, req.title)}
                                    className="w-full text-left px-3 py-2 hover:bg-rose-50 flex items-center gap-2 text-rose-600 font-medium"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete Request</span>
                                  </button>
                                </div>
                              )}
                            </div>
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
      </div>

      {/* Edit Request Modal */}
      {editingRequest && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div>
                <h3 className="text-base font-bold text-slate-900">Edit Document Request</h3>
                <p className="text-xs text-slate-500 mt-0.5">{editingRequest.clientCompany}</p>
              </div>
              <button
                onClick={() => setEditingRequest(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Request Title *
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Accounting Period
                  </label>
                  <input
                    type="text"
                    value={editPeriod}
                    onChange={(e) => setEditPeriod(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Client Notes / Guidelines
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingRequest(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-600/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Request Wizard */}
      <RequestWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />
    </AppShell>
  );
}
