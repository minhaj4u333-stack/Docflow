'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { ArrowLeft, Layers3, LockKeyhole } from 'lucide-react';
import { useDocFlowStore } from '@/lib/store';

export default function LoginPage() {
  const router = useRouter();
  const { login, showToast } = useDocFlowStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.includes('@') || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    setIsSubmitting(true);
    try {
      await login(email, password);
      showToast('Signed in securely.', 'success');
      const next = new URLSearchParams(window.location.search).get('next') || '/dashboard';
      router.push(next);
      router.refresh();
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Sign-in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-[1fr_440px]">
      <section className="hidden items-center justify-center bg-slate-950 p-12 text-white lg:flex">
        <div className="max-w-xl">
          <Link href="/" className="flex items-center gap-2"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600"><Layers3 className="h-5 w-5" /></span><span className="text-xl font-black">DocFlow</span></Link>
          <h1 className="mt-16 text-5xl font-black leading-tight">Your client collections, organized.</h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-slate-400">Requests, uploads, reminders, and review activity in one accountant workspace.</p>
        </div>
      </section>
      <section className="flex items-center justify-center p-5">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" />Back to website</Link>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><LockKeyhole className="h-5 w-5" /></div>
          <h2 className="mt-5 text-3xl font-black">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-500">Sign in to your accounting workspace.</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div><label htmlFor="email" className="text-xs font-bold text-slate-700">Email address</label><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" placeholder="you@firm.com" /></div>
            <div><div className="flex items-center justify-between"><label htmlFor="password" className="text-xs font-bold text-slate-700">Password</label><Link href="/forgot-password" className="text-xs font-bold text-blue-700">Forgot password?</Link></div><input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" /></div>
            {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{error}</p>}
            <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-black text-white shadow-lg shadow-blue-600/20 disabled:opacity-60">{isSubmitting ? 'Signing in...' : 'Sign in securely'}</button>
          </form>
          <p className="mt-5 text-center text-xs text-slate-500">No account? <Link href="/signup" className="font-bold text-blue-700">Create a demo workspace</Link></p>
        </div>
      </section>
    </main>
  );
}
