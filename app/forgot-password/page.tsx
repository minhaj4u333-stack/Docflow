'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
      });
      if (resetError) throw resetError;
      setSent(true);
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Password reset request failed.');
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-7 shadow-xl">
        <Link href="/login" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500"><ArrowLeft className="h-4 w-4" />Back to login</Link>
        <div className="mt-6 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><MailCheck className="h-5 w-5" /></div>
        <h1 className="mt-5 text-2xl font-black">Reset password</h1>
        {sent ? <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">If this account exists, a password reset email has been sent.</div> : <form onSubmit={submit} className="mt-5 space-y-4"><label htmlFor="reset-email" className="block text-xs font-bold text-slate-700">Email address</label><input id="reset-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" />{error && <p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}<button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-black text-white disabled:opacity-60">{isSubmitting ? 'Sending...' : 'Send reset email'}</button></form>}
      </div>
    </main>
  );
}
