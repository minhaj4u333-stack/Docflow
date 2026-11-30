'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { KPICards } from '@/components/dashboard/KPICards';
import { CollectionProgressChart } from '@/components/dashboard/CollectionProgressChart';
import { SubmissionTrendChart } from '@/components/dashboard/SubmissionTrendChart';
import { AttentionClients } from '@/components/dashboard/AttentionClients';
import { UpcomingDeadlines } from '@/components/dashboard/UpcomingDeadlines';
import { RecentActivityFeed } from '@/components/dashboard/RecentActivityFeed';
import { AddClientModal } from '@/components/clients/AddClientModal';
import { Button } from '@/components/ui/button';
import { useDocFlowStore } from '@/lib/store';
import { 
  Plus, 
  Users, 
  DownloadCloud, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Calendar
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useDocFlowStore();
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Welcome Header & Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Welcome back, {user?.name?.split(',')[0] || 'Sarah'}
              </h1>
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                November 2026 Close
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Apex Accounting Practice Workspace • 20 client document collections monitored
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/clients">
              <Button variant="outline" size="sm" className="font-semibold">
                <Users className="w-4 h-4" />
                <span>View Clients</span>
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsAddClientOpen(true)}
              className="font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Client</span>
            </Button>
          </div>
        </div>

        {/* 5 KPI Cards */}
        <KPICards />

        {/* Analytics Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CollectionProgressChart />
          <SubmissionTrendChart />
        </div>

        {/* Action Grid: Attention Clients, Deadlines, Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <AttentionClients />
          </div>
          <div className="lg:col-span-1">
            <UpcomingDeadlines />
          </div>
          <div className="lg:col-span-1">
            <RecentActivityFeed />
          </div>
        </div>
      </div>

      <AddClientModal
        isOpen={isAddClientOpen}
        onClose={() => setIsAddClientOpen(false)}
      />
    </AppShell>
  );
}
