'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { ClientDetailsView } from '@/components/clients/ClientDetailsView';
import { useDocFlowStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';

function ClientDetailsContent() {
  const params = useParams();
  const { clients } = useDocFlowStore();

  const clientId = params?.id as string;
  const client = clients.find((c) => c.id === clientId);

  if (!client) {
    return (
      <AppShell breadcrumbs={[{ label: 'Clients', href: '/clients' }, { label: 'Client Not Found' }]}>
        <div className="max-w-md mx-auto py-16 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Client Not Found</h1>
            <p className="text-xs text-slate-500 mt-1">
              The requested accounting client record could not be found or may have been deleted.
            </p>
          </div>
          <Link href="/clients">
            <Button variant="primary" size="sm">
              <ArrowLeft className="w-4 h-4" />
              Return to Clients
            </Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Clients', href: '/clients' },
        { label: client.company },
      ]}
    >
      <ClientDetailsView client={client} />
    </AppShell>
  );
}

export default function ClientDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-8">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>Loading client records...</span>
          </div>
        </div>
      }
    >
      <ClientDetailsContent />
    </Suspense>
  );
}
