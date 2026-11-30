'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ComingSoonPlaceholder } from '@/components/layout/ComingSoonPlaceholder';
import { BellRing, Send, MessageSquare, Clock } from 'lucide-react';

export default function RemindersPage() {
  return (
    <AppShell breadcrumbs={[{ label: 'Reminders' }]}>
      <ComingSoonPlaceholder
        pageTitle="Automated Client Follow-Ups & Reminders"
        phase="Phase 2"
        description="Stop chasing clients manually. DocFlow sends polite, persistent automated email and WhatsApp nudges with direct upload links until all documents are received."
        eta="Q1 2027 (Phase 2 Release)"
        features={[
          {
            title: 'Multi-Channel Outreach (Email & SMS/WhatsApp)',
            detail: 'Reach busy business owners on their preferred channel with friendly reminders that list exactly which documents are missing.',
            icon: MessageSquare,
          },
          {
            title: 'Customizable Escalation Cadence',
            detail: 'Set gentle nudges at 7 days before deadline, 3 days before, on due date, and escalating notifications for overdue filings.',
            icon: Clock,
          },
          {
            title: 'Smart Stop on Upload',
            detail: 'The moment a client uploads their missing statement, all pending reminder sequences for that document are instantly cancelled.',
            icon: BellRing,
          },
          {
            title: 'Accountant Snooze & Override Controls',
            detail: 'Pause reminders with one click if a client calls to explain an illness or bank portal outage.',
            icon: Send,
          },
        ]}
      />
    </AppShell>
  );
}
