'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { UPCOMING_DEADLINES } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';

export function UpcomingDeadlines() {
  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Upcoming Document Deadlines</h3>
            <p className="text-xs text-slate-500">Scheduled filing dates & period reconciliations</p>
          </div>
        </div>
        <span className="text-xs text-slate-400 font-medium">Nov - Dec 2026</span>
      </div>

      <div className="space-y-3">
        {UPCOMING_DEADLINES.map((dl) => {
          const isOverdue = dl.daysLeft < 0;
          const isDueSoon = dl.daysLeft >= 0 && dl.daysLeft <= 5;

          return (
            <div
              key={dl.id}
              className="p-3 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {dl.title}
                  </span>
                  <Badge size="sm" variant={isOverdue ? 'danger' : isDueSoon ? 'warning' : 'neutral'}>
                    {dl.category}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                  <Link
                    href={`/clients/${dl.clientId}`}
                    className="hover:text-blue-600 font-medium truncate"
                  >
                    {dl.clientCompany}
                  </Link>
                  <span>•</span>
                  <span>Due: {dl.dueDate}</span>
                </div>
              </div>

              <div className="shrink-0 text-right">
                {isOverdue ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                    <AlertCircle className="w-3 h-3" />
                    {Math.abs(dl.daysLeft)}d overdue
                  </span>
                ) : (
                  <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                    isDueSoon ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    <Clock className="w-3 h-3" />
                    {dl.daysLeft}d left
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
