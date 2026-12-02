'use client';

import React from 'react';
import Link from 'next/link';
import { 
  FileUp, 
  CheckCircle2, 
  Send, 
  UserPlus, 
  AlertTriangle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useDocFlowStore } from '@/lib/store';
import { formatRelativeTime } from '@/lib/utils';

export function RecentActivityFeed() {
  const { activities } = useDocFlowStore();

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'upload':
        return <FileUp className="w-3.5 h-3.5 text-blue-600" />;
      case 'review':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
      case 'reminder':
        return <Send className="w-3.5 h-3.5 text-amber-600" />;
      case 'created':
        return <UserPlus className="w-3.5 h-3.5 text-purple-600" />;
      case 'status_change':
        return <AlertTriangle className="w-3.5 h-3.5 text-indigo-600" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  const getActivityBg = (type: string) => {
    switch (type) {
      case 'upload':
        return 'bg-blue-50 border-blue-200/80';
      case 'review':
        return 'bg-emerald-50 border-emerald-200/80';
      case 'reminder':
        return 'bg-amber-50 border-amber-200/80';
      case 'created':
        return 'bg-purple-50 border-purple-200/80';
      case 'status_change':
        return 'bg-indigo-50 border-indigo-200/80';
      default:
        return 'bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Recent Document Activity</h3>
            <p className="text-xs text-slate-500">Real-time audit log of client and firm actions</p>
          </div>
        </div>
        <span className="text-xs text-slate-400 font-medium">Live Feed</span>
      </div>

      <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200/80">
        {activities.slice(0, 6).map((act) => (
          <div key={act.id} className="relative group">
            <div className={`absolute -left-6 top-1 w-5 h-5 rounded-full border ${getActivityBg(act.type || '')} flex items-center justify-center shadow-2xs`}>
              {getActivityIcon(act.type || '')}
            </div>

            <div className="text-xs">
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="font-semibold text-slate-900">{act.action}</span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-500 font-medium">
                  {formatRelativeTime(act.timestamp)}
                </span>
              </div>

              {act.details && (
                <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">
                  {act.details}
                </p>
              )}

              <div className="mt-1">
                {act.clientId && (
                  <Link
                    href={`/clients/${act.clientId}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                  >
                    <span>{act.clientCompany || 'View client'}</span>
                    <ArrowRight className="w-2.5 h-2.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
