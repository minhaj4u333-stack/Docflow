'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ComingSoonPlaceholder } from '@/components/layout/ComingSoonPlaceholder';
import { FolderArchive, Search, ShieldCheck, DownloadCloud } from 'lucide-react';

export default function DocumentsPage() {
  return (
    <AppShell breadcrumbs={[{ label: 'Documents' }]}>
      <ComingSoonPlaceholder
        pageTitle="Centralized Accounting Documents Library"
        phase="Phase 2"
        description="Unified firm-wide repository of all client bank statements, receipts, and tax records organized automatically by client, tax year, and fiscal period."
        eta="Q1 2027 (Phase 2 Release)"
        features={[
          {
            title: 'Auto-Categorized Folder Hierarchy',
            detail: 'Documents are structured into Client / 2026 / November / Category folders automatically upon client upload.',
            icon: FolderArchive,
          },
          {
            title: 'Full-Text PDF & Receipt Search',
            detail: 'Search across thousands of client invoices and receipts for vendor names, amounts, and statement dates in milliseconds.',
            icon: Search,
          },
          {
            title: 'Bulk Export for Tax Filings',
            detail: 'Download all client monthly documentation as an organized ZIP package formatted for tax prep software.',
            icon: DownloadCloud,
          },
          {
            title: 'Audit Trail & Verification Sign-Off',
            detail: 'Certified CPA digital signatures and time stamps when reconciling statements against accounting ledgers.',
            icon: ShieldCheck,
          },
        ]}
      />
    </AppShell>
  );
}
