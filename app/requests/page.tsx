'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ComingSoonPlaceholder } from '@/components/layout/ComingSoonPlaceholder';
import { FileText, Send, Calendar, Bot, ShieldCheck } from 'lucide-react';

export default function DocumentRequestsPage() {
  return (
    <AppShell breadcrumbs={[{ label: 'Document Requests' }]}>
      <ComingSoonPlaceholder
        pageTitle="Document Requests & Request Templates"
        phase="Phase 2"
        description="Build standardized recurring monthly request packs, define custom document schemas, and send batch requests to multiple client groups with a single click."
        eta="Q1 2027 (Phase 2 Release)"
        features={[
          {
            title: 'Custom Monthly Request Bundles',
            detail: 'Create tailored document packs for retail, marketing agencies, construction WIP, and restaurant clients with specific verification rules.',
            icon: FileText,
          },
          {
            title: 'Automated 1st-of-Month Dispatch',
            detail: 'Schedule automated requests to automatically fire on the first business day of the month without manual accountant intervention.',
            icon: Calendar,
          },
          {
            title: 'White-Labeled Client Magic Links',
            detail: 'Clients securely submit documents via unique branded links with zero password friction or account creation needed.',
            icon: Send,
          },
          {
            title: 'AI Date & Account Matching',
            detail: 'Automatically flag when a client accidentally uploads the wrong month or wrong bank statement before manual review.',
            icon: Bot,
          },
        ]}
      />
    </AppShell>
  );
}
