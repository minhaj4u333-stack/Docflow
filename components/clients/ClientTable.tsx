'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  MoreHorizontal, 
  Eye, 
  Edit3, 
  Trash2, 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight,
  FileCheck2,
  Mail,
  Phone,
  Clock,
  AlertCircle
} from 'lucide-react';
import { Client } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getStatusBadgeClass, getProgressColor, formatRelativeTime } from '@/lib/utils';

interface ClientTableProps {
  clients: Client[];
  onEditClient: (client: Client) => void;
  onDeleteClient: (client: Client) => void;
  onResetFilters?: () => void;
}

export function ClientTable({
  clients,
  onEditClient,
  onDeleteClient,
  onResetFilters,
}: ClientTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Pagination calculation
  const totalPages = Math.ceil(clients.length / pageSize) || 1;
  const paginatedClients = clients.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Dropdown open states
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
      {/* Table container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/75 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3.5 px-4">Client Name</th>
              <th className="py-3.5 px-4">Company</th>
              <th className="py-3.5 px-4">Email & Phone</th>
              <th className="py-3.5 px-4 min-w-[160px]">Collection Progress</th>
              <th className="py-3.5 px-4">Outstanding Documents</th>
              <th className="py-3.5 px-4">Last Activity</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedClients.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center">
                  <div className="max-w-xs mx-auto space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">No matching clients found</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Try adjusting your search criteria, industry, or status filters.
                      </p>
                    </div>
                    {onResetFilters && (
                      <Button size="sm" variant="outline" onClick={onResetFilters}>
                        Reset all filters
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              paginatedClients.map((client) => {
                const isMenuOpen = activeMenuId === client.id;
                const progress = client.progress ?? 0;
                const outstandingDocuments = client.outstandingDocuments || [];

                return (
                  <tr
                    key={client.id}
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    {/* 1. Client Name with Initials */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200">
                          {client.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                        <div>
                          <Link
                            href={`/clients/${client.id}`}
                            className="font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                          >
                            {client.name}
                          </Link>
                          <p className="text-[10px] text-slate-400">{client.businessType}</p>
                        </div>
                      </div>
                    </td>

                    {/* 2. Company */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div>
                        <Link
                          href={`/clients/${client.id}`}
                          className="font-semibold text-slate-800 hover:text-blue-600 transition-colors"
                        >
                          {client.company}
                        </Link>
                        <p className="text-[10px] text-slate-500">{client.industry}</p>
                      </div>
                    </td>

                    {/* 3. Email & Phone */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                          <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[160px]">{client.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400 text-[10px]">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{client.phone}</span>
                        </div>
                      </div>
                    </td>

                    {/* 4. Document Collection Progress */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-700">{progress}%</span>
                          <span className="text-slate-400">
                            {client.documentsReceived}/{client.documentsRequired} docs
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${getProgressColor(
                              progress
                            )}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* 5. Outstanding Documents */}
                    <td className="py-3.5 px-4 max-w-[200px]">
                      {outstandingDocuments.length === 0 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          <FileCheck2 className="w-3 h-3" />
                          All received
                        </span>
                      ) : (
                        <div className="space-y-1">
                          <span
                            title={outstandingDocuments.join(', ')}
                            className="inline-block text-[11px] text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 max-w-full truncate"
                          >
                            {outstandingDocuments[0]}
                          </span>
                          {outstandingDocuments.length > 1 && (
                            <span className="block text-[10px] text-slate-400 font-medium">
                              +{outstandingDocuments.length - 1} more missing
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* 6. Last Activity */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-500 font-medium">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{formatRelativeTime(client.lastActivity)}</span>
                      </div>
                    </td>

                    {/* 7. Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${getStatusBadgeClass(
                          client.status
                        )}`}
                      >
                        {client.status}
                      </span>
                    </td>

                    {/* 8. Actions */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1 relative">
                        <Link
                          href={`/clients/${client.id}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                          title="View Client Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => onEditClient(client)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                          title="Edit Client"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteClient(client)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Client"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-slate-200/80 bg-slate-50/50 flex items-center justify-between text-xs text-slate-600">
          <div>
            Showing <strong className="text-slate-800">{(currentPage - 1) * pageSize + 1}</strong> to{' '}
            <strong className="text-slate-800">
              {Math.min(currentPage * pageSize, clients.length)}
            </strong>{' '}
            of <strong className="text-slate-800">{clients.length}</strong> clients
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  currentPage === page
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
