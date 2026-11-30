'use client';

import React, { useState, useMemo } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ClientFilters } from '@/components/clients/ClientFilters';
import { ClientTable } from '@/components/clients/ClientTable';
import { AddClientModal } from '@/components/clients/AddClientModal';
import { EditClientModal } from '@/components/clients/EditClientModal';
import { DeleteClientModal } from '@/components/clients/DeleteClientModal';
import { Button } from '@/components/ui/button';
import { useDocFlowStore } from '@/lib/store';
import { Client } from '@/lib/types';
import { Plus, Users, DownloadCloud } from 'lucide-react';

export default function ClientsPage() {
  const { clients } = useDocFlowStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedIndustry, setSelectedIndustry] = useState('ALL');
  const [sortBy, setSortBy] = useState('name_asc');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);

  // Filter & Sort clients
  const filteredClients = useMemo(() => {
    let result = [...clients];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.industry.toLowerCase().includes(q)
      );
    }

    // Status filter
    if (selectedStatus !== 'ALL') {
      result = result.filter((c) => c.status === selectedStatus);
    }

    // Industry filter
    if (selectedIndustry !== 'ALL') {
      result = result.filter((c) => c.industry === selectedIndustry);
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'name_asc') return a.company.localeCompare(b.company);
      if (sortBy === 'name_desc') return b.company.localeCompare(a.company);
      if (sortBy === 'progress_desc') return b.progress - a.progress;
      if (sortBy === 'progress_asc') return a.progress - b.progress;
      if (sortBy === 'activity_desc') {
        return new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime();
      }
      return 0;
    });

    return result;
  }, [clients, searchQuery, selectedStatus, selectedIndustry, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatus('ALL');
    setSelectedIndustry('ALL');
    setSortBy('name_asc');
  };

  return (
    <AppShell breadcrumbs={[{ label: 'Clients' }]}>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Clients Portfolio
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage client accounts, monitor monthly document collection status, and address review flags
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsAddOpen(true)}
              className="font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Client</span>
            </Button>
          </div>
        </div>

        {/* Filter Controls */}
        <ClientFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          selectedIndustry={selectedIndustry}
          onIndustryChange={setSelectedIndustry}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalFiltered={filteredClients.length}
          totalClients={clients.length}
          onResetFilters={handleResetFilters}
        />

        {/* Client Table */}
        <ClientTable
          clients={filteredClients}
          onEditClient={(client) => setEditingClient(client)}
          onDeleteClient={(client) => setDeletingClient(client)}
          onResetFilters={handleResetFilters}
        />
      </div>

      {/* Add Client Modal */}
      <AddClientModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
      />

      {/* Edit Client Modal */}
      <EditClientModal
        isOpen={!!editingClient}
        client={editingClient}
        onClose={() => setEditingClient(null)}
      />

      {/* Delete Client Modal */}
      <DeleteClientModal
        isOpen={!!deletingClient}
        client={deletingClient}
        onClose={() => setDeletingClient(null)}
      />
    </AppShell>
  );
}
