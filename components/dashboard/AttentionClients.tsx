'use client';

import React from 'react';
import Link from 'next/link';
import { 
  AlertTriangle, 
  ChevronRight, 
  ArrowRight,
  Clock,
  Send,
  Building
} from 'lucide-react';
import { useDocFlowStore } from '@/lib/store';
import { Badge } from '@/components/ui/badge';
import { getProgressColor } from '@/lib/utils';

export function AttentionClients() {
  const { clients } = useDocFlowStore();

  // Filter clients with status 'Review Needed' or overdue docs or progress < 50%
  const attentionList = clients
    .filter(
      (c) =>
        c.status === 'Review Needed' ||
        (c.monthlyDocuments || []).some((d) => d.status === 'overdue' || d.status === 'review_needed') ||
        (c.status === 'Pending' && (c.progress || 0) < 50)
    )
    .slice(0, 5);

  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 border border-amber-200/80 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Clients Requiring Attention</h3>
              <p className="text-xs text-slate-500">Overdue items, review flags, or lagging responses</p>
            </div>
          </div>
          <Link
            href="/clients?status=Review+Needed"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <span>Filter</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {attentionList.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No clients currently require urgent accountant attention.
            </div>
          ) : (
            attentionList.map((client) => {
              const monthlyDocuments = client.monthlyDocuments || [];
              const outstandingDocuments = client.outstandingDocuments || [];
              const progress = client.progress || 0;
              const overdueCount = monthlyDocuments.filter((d) => d.status === 'overdue').length;
              const reviewNeededCount = monthlyDocuments.filter((d) => d.status === 'review_needed').length;

              return (
                <div
                  key={client.id}
                  className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 px-2 rounded-xl transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/clients/${client.id}`}
                        className="text-xs font-bold text-slate-900 hover:text-blue-600 transition-colors truncate"
                      >
                        {client.company}
                      </Link>
                      <Badge
                        size="sm"
                        variant={client.status === 'Review Needed' ? 'warning' : 'danger'}
                      >
                        {client.status}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                      <span>Contact: {client.name}</span>
                      <span>•</span>
                      <span className="truncate">
                        {overdueCount > 0 ? (
                          <span className="text-rose-600 font-semibold">{overdueCount} overdue item{overdueCount > 1 ? 's' : ''}</span>
                        ) : reviewNeededCount > 0 ? (
                          <span className="text-amber-600 font-semibold">{reviewNeededCount} review flag{reviewNeededCount > 1 ? 's' : ''}</span>
                        ) : (
                          `${outstandingDocuments.length} pending docs`
                        )}
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${getProgressColor(progress)}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                        {progress}%
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <Link href={`/clients/${client.id}`}>
                      <button
                        type="button"
                        className="p-2 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-all cursor-pointer shadow-2xs"
                        title="View client details"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100">
        <Link href="/clients" className="block text-center text-xs font-semibold text-blue-600 hover:text-blue-700">
          View all {clients.length} clients in portfolio →
        </Link>
      </div>
    </div>
  );
}
