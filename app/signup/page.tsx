'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { ArrowLeft, Building2, Layers3 } from 'lucide-react';
import { useDocFlowStore } from '@/lib/store';

export default function SignupPage() {
  const router = useRouter();
  const { signup, showToast } = useDocFlowStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [firmName, setFirmName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !firmName.trim() || !email.includes('@') || password.length < 8) {
      setError('Complete all fields and use a password of at least 8 characters.');
      return;
    }
    setIsSubmitting(true);
    try {
      await signup(name.trim(), email.trim(), firmName.trim(), password);
      showToast('Workspace registration submitted.', 'success');
      router.push('/dashboard');
      router.refresh();
    } catch (signupError) {
      setError(signupError instanceof Error ? signupError.message : 'Workspace registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-[1fr_440px]">
      <section className="hidden items-center justify-center bg-blue-700 p-12 text-white lg:flex">
        <div className="max-w-xl"><Link href="/" className="flex items-center gap-2"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"><Layers3 className="h-5 w-5" /></span><span className="text-xl font-black">DocFlow</span></Link><h1 className="mt-16 text-5xl font-black leading-tight">Create your accounting demo workspace.</h1><p className="mt-5 text-lg leading-8 text-blue-100">Explore client collections, document review, reminders, and analytics with sample data.</p></div>
      </section>
      <section className="flex items-center justify-center p-5">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" />Back to website</Link>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Building2 className="h-5 w-5" /></div>
          <h2 className="mt-5 text-3xl font-black">Start free trial</h2>
          <p className="mt-2 text-sm text-slate-500">Create a secure workspace for your accounting practice.</p>
          <form onSubmit={submit} className="mt-7 space-y-3">
            {[
              ['name', 'Full name', 'Alex Morgan', name, setName],
              ['firm', 'Accounting firm', 'Morgan & Co', firmName, setFirmName],
              ['email', 'Work email', 'alex@firm.com', email, setEmail],
              ['password', 'Password', 'At least 6 characters', password, setPassword],
            ].map(([id, label, placeholder, value, setter]) => <div key={String(id)}><label htmlFor={String(id)} className="text-xs font-bold text-slate-700">{String(label)}</label><input id={String(id)} type={id === 'password' ? 'password' : id === 'email' ? 'email' : 'text'} value={String(value)} onChange={(event) => (setter as (value: string) => void)(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" placeholder={String(placeholder)} /></div>)}
            {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{error}</p>}
            <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-black text-white shadow-lg shadow-blue-600/20 disabled:opacity-60">{isSubmitting ? 'Creating workspace...' : 'Create workspace'}</button>
          </form>
          <p className="mt-5 text-center text-xs text-slate-500">Already registered? <Link href="/login" className="font-bold text-blue-700">Log in</Link></p>
        </div>
      </section>
    </main>
  );
}
