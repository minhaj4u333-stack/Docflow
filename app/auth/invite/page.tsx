'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';

function InvitationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'accepted' | 'error'>('loading');
  const [message, setMessage] = useState('Accepting organization invitation...');

  useEffect(() => {
    let cancelled = false;
    const accept = async () => {
      if (!token) {
        setStatus('error');
        setMessage('This invitation link is missing a token.');
        return;
      }
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        router.push(`/login?next=${encodeURIComponent(`/auth/invite?token=${token}`)}`);
        return;
      }
      const { error } = await supabase.rpc('accept_org_invitation', { raw_token: token });
      if (cancelled) return;
      if (error) {
        setStatus('error');
        setMessage(error.message);
        return;
      }
      setStatus('accepted');
      setMessage('Invitation accepted. You can now open your accounting workspace.');
    };
    void accept();
    return () => { cancelled = true; };
  }, [router, token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-xl">
        <h1 className="text-xl font-black text-slate-900">
          {status === 'accepted' ? 'Workspace invitation accepted' : status === 'error' ? 'Invitation unavailable' : 'Joining workspace'}
        </h1>
        <p className="mt-3 text-sm text-slate-600">{message}</p>
        {status !== 'loading' && (
          <Link href="/dashboard" className="mt-6 inline-flex rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white">
            Open dashboard
          </Link>
        )}
      </div>
    </main>
  );
}

export default function InvitationPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-slate-50 p-5 text-sm text-slate-600">Loading invitation...</main>}>
      <InvitationContent />
    </Suspense>
  );
}
