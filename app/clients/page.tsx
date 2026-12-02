'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  Plus,
  Building2,
  Mail,
  Phone,
  FileText,
  ChevronRight,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
  ExternalLink,
  Archive,
  Download,
  RotateCcw,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useDocFlowStore } from '@/lib/store';
import { Client } from '@/lib/types';
import { RequestWizardModal } from '@/components/requests/RequestWizardModal';

export default function ClientsPage() {
  const { clients, requests, addClient, updateClient } = useDocFlowStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Onboarding' | 'Needs Review'>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [targetClientId, setTargetClientId] = useState<string | undefined>();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Add Client Form State
  const [newCompany, setNewCompany] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newBusinessType, setNewBusinessType] = useState<Client['businessType']>('Limited Company');
  const [newVat, setNewVat] = useState('');
  const [newManager, setNewManager] = useState('Sarah Jenkins');

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.company.toLowerCase().includes(search.toLowerCase()) ||
      client.name.toLowerCase().includes(search.toLowerCase()) ||
      client.email.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'All' || client.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newName.trim() || !newEmail.trim()) return;

    addClient({
      company: newCompany.trim(),
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim() || '+44 20 7000 0000',
      businessType: newBusinessType,
      vatNumber: newVat.trim() || undefined,
      status: 'Active',
      assignedManager: newManager,
      currentPeriod: 'November 2026',
      financialYearEnd: '31 Dec 2026',
    });

    setIsAddModalOpen(false);
    // Reset form
    setNewCompany('');
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewVat('');
  };

  const exportSelected = () => {
    const rows = filteredClients.filter((client) => selectedIds.includes(client.id));
    const csv = [
      'Company,Contact,Email,Business Type,Status',
      ...rows.map((client) => [client.company, client.name, client.email, client.businessType, client.status].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'docflow-selected-clients.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="Client Directory"
      subtitle="Manage business clients, assigned accountants, and document collection workflows."
      breadcrumbs={[{ label: 'Clients' }]}
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Client</span>
          </button>
          <button
            onClick={() => {
              setTargetClientId(undefined);
              setIsWizardOpen(true);
            }}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-blue-600/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Request</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by company, contact, or email..."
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

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Status:</span>
            {(['All', 'Active', 'Needs Review', 'Onboarding'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium transition-colors ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-bold text-blue-800">{selectedIds.length} client(s) selected</span>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => { setTargetClientId(selectedIds[0]); setIsWizardOpen(true); }} className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-200">Create requests</button>
              <button onClick={() => selectedIds.forEach((id) => updateClient(id, { status: 'Needs Review' }))} className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-200">Mark needs review</button>
              <button onClick={exportSelected} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-200"><Download className="h-3.5 w-3.5" />Export CSV</button>
              <button onClick={() => { if (confirm(`Archive ${selectedIds.length} selected client(s)?`)) { selectedIds.forEach((id) => updateClient(id, { status: 'Inactive' })); setSelectedIds([]); } }} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-rose-700 ring-1 ring-rose-200"><Archive className="h-3.5 w-3.5" />Archive</button>
              <button onClick={() => selectedIds.forEach((id) => updateClient(id, { status: 'Active' }))} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200"><RotateCcw className="h-3.5 w-3.5" />Restore</button>
            </div>
          </div>
        )}

        {/* Clients Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4"><input aria-label="Select all visible clients" type="checkbox" checked={filteredClients.length > 0 && filteredClients.every((client) => selectedIds.includes(client.id))} onChange={(event) => setSelectedIds(event.target.checked ? filteredClients.map((client) => client.id) : [])} className="h-4 w-4 accent-blue-600" /></th>
                  <th className="py-3.5 px-4">Company & Contact</th>
                  <th className="py-3.5 px-4">Business Type</th>
                  <th className="py-3.5 px-4">Assigned Manager</th>
                  <th className="py-3.5 px-4">Active Requests</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((client) => {
                  const clientRequests = requests.filter((r) => r.clientId === client.id);
                  const openRequests = clientRequests.filter((r) => r.status !== 'Completed' && r.status !== 'Draft');

                  return (
                    <tr key={client.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="py-4 px-4"><input aria-label={`Select ${client.company}`} type="checkbox" checked={selectedIds.includes(client.id)} onChange={(event) => setSelectedIds((ids) => event.target.checked ? [...ids, client.id] : ids.filter((id) => id !== client.id))} className="h-4 w-4 accent-blue-600" /></td>
                      <td className="py-4 px-4">
                        <Link
                          href={`/clients/${client.id}`}
                          className="font-bold text-slate-900 group-hover:text-blue-600 text-sm block"
                        >
                          {client.company}
                        </Link>
                        <div className="flex items-center gap-2 text-slate-500 text-[11px] mt-0.5">
                          <span>{client.name}</span>
                          <span>•</span>
                          <span>{client.email}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-medium text-slate-700">{client.businessType}</span>
                        {client.vatNumber && (
                          <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                            VAT: {client.vatNumber}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-slate-700 font-medium">{client.assignedManager}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800">
                            {openRequests.length} open
                          </span>
                          <span className="text-slate-400 text-[11px]">({clientRequests.length} total)</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[11px] border ${
                            client.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : client.status === 'Needs Review'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}
                        >
                          {client.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setTargetClientId(client.id);
                              setIsWizardOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Request</span>
                          </button>
                          <Link
                            href={`/clients/${client.id}`}
                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            <span>Profile</span>
                            <ChevronRight className="w-3.5 h-3.5" />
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
      </div>

      {/* Add Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <h3 className="text-base font-bold text-slate-900">Add New Client Account</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Company / Trading Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Zenith Media Tech Ltd"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Olivia Turner"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="olivia@zenith.co.uk"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Business Entity Type
                  </label>
                  <select
                    value={newBusinessType}
                    onChange={(e) => setNewBusinessType(e.target.value as Client['businessType'])}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="Limited Company">Limited Company</option>
                    <option value="Sole Trader">Sole Trader</option>
                    <option value="LLP">LLP</option>
                    <option value="Partnership">Partnership</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Assigned Accountant
                  </label>
                  <select
                    value={newManager}
                    onChange={(e) => setNewManager(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="Sarah Jenkins">Sarah Jenkins (Lead)</option>
                    <option value="Liam Vance">Liam Vance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  VAT Registration Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="GB 123 4567 89"
                  value={newVat}
                  onChange={(e) => setNewVat(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-600/20"
                >
                  Create Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <RequestWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        preselectedClientId={targetClientId}
      />
    </AppShell>
  );
}
