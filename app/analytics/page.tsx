'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ComingSoonPlaceholder } from '@/components/layout/ComingSoonPlaceholder';
import { BarChart3, TrendingUp, Users, Award } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <AppShell breadcrumbs={[{ label: 'Analytics' }]}>
      <ComingSoonPlaceholder
        pageTitle="Practice Intelligence & Collection Analytics"
        phase="Phase 3"
        description="Comprehensive insights into client responsiveness, bottleneck identification, team turnaround times, and monthly close velocity across your entire firm."
        eta="Q2 2027 (Phase 3 Release)"
        features={[
          {
            title: 'Client Responsiveness Scoring',
            detail: 'Track turnaround times by client industry to identify chronically tardy clients and optimize engagement fees accordingly.',
            icon: Users,
          },
          {
            title: 'Staff Workload & Review Velocity',
            detail: 'Monitor document verification speeds per senior bookkeeper and balance client portfolios evenly across team members.',
            icon: TrendingUp,
          },
          {
            title: 'Close Cycle Time Reductions',
            detail: 'Compare monthly bookkeeping close duration against industry benchmarks and measure hours saved per engagement.',
            icon: BarChart3,
          },
          {
            title: 'Executive KPI Reporting',
            detail: 'Automated monthly PDF executive summaries for managing partners showcasing firm-wide document collection efficiency.',
            icon: Award,
          },
        ]}
      />
    </AppShell>
  );
}
