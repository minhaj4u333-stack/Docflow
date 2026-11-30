'use client';

import React from 'react';
import { 
  Users, 
  FileClock, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { useDocFlowStore } from '@/lib/store';

export function KPICards() {
  const { metrics } = useDocFlowStore();

  const cards = [
    {
      title: 'Total Clients',
      value: metrics.totalClients,
      subtext: 'Active bookkeeping roster',
      change: '+3 this month',
      isPositive: true,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-100',
    },
    {
      title: 'Active Document Requests',
      value: metrics.activeRequests,
      subtext: 'Current monthly periods',
      change: '92% outreach rate',
      isPositive: true,
      icon: FileClock,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-100',
    },
    {
      title: 'Documents Received',
      value: metrics.documentsReceived,
      subtext: 'Verified & in reconciliation',
      change: `~${metrics.averageCollectionRate}% collection rate`,
      isPositive: true,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-100',
    },
    {
      title: 'Pending Documents',
      value: metrics.pendingDocuments,
      subtext: 'Awaiting client uploads',
      change: '14 follow-ups sent',
      isPositive: false,
      icon: Clock,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-100',
    },
    {
      title: 'Overdue Requests',
      value: metrics.overdueRequests,
      subtext: 'Past statutory deadlines',
      change: metrics.overdueRequests > 0 ? 'Requires attention' : 'All on schedule',
      isPositive: metrics.overdueRequests === 0,
      icon: AlertTriangle,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {card.title}
              </span>
              <div className={`w-8 h-8 rounded-xl ${card.bgColor} ${card.color} border ${card.borderColor} flex items-center justify-center`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  {card.value}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 truncate">
                {card.subtext}
              </p>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px]">
              <span className={`font-semibold flex items-center gap-0.5 ${card.isPositive ? 'text-emerald-600' : 'text-amber-600'}`}>
                {card.isPositive && <ArrowUpRight className="w-3 h-3" />}
                {card.change}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
