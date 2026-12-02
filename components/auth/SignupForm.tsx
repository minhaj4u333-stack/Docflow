'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  FileCheck2, 
  Sparkles, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  Building2, 
  User, 
  Mail, 
  Lock 
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useDocFlowStore } from '@/lib/store';

export function SignupForm() {
  const router = useRouter();
  const { signup } = useDocFlowStore();

  const [formData, setFormData] = useState({
    name: '',
    firmName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.firmName.trim()) errs.firmName = 'Accounting firm name is required';
    if (!formData.email.trim()) {
      errs.email = 'Work email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please enter a valid work email format';
    }
    if (!formData.password) {
      errs.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errs.password = 'Password must be at least 8 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }
    if (!formData.agreeTerms) {
      errs.agreeTerms = 'You must accept the terms of service';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setTimeout(() => {
      void signup(formData.name, formData.email, formData.firmName, formData.password);
      setIsLoading(false);
      router.push('/dashboard');
    }, 600);
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200/80 p-8">
      {/* Brand & Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20 mb-3">
          <FileCheck2 className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Firm Workspace</h1>
        <p className="text-xs text-slate-500 mt-1">
          Automate document collection for your accounting clients
        </p>
      </div>

      {/* Demo Callout */}
      <div className="mb-5 p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900 flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed">
          <strong>Frontend Only Prototype:</strong> Submitting will initialize your firm state in local storage with sample workflow data.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <Input
          label="Your Full Name"
          placeholder="e.g. Liam Vance, CPA"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          error={errors.name}
          disabled={isLoading}
        />

        <Input
          label="Accounting Practice / Firm Name"
          placeholder="e.g. Vance & Associates CPAs"
          value={formData.firmName}
          onChange={(e) => setFormData({ ...formData, firmName: e.target.value })}
          error={errors.firmName}
          disabled={isLoading}
        />

        <Input
          label="Work Email Address"
          type="email"
          placeholder="liam@vancecpa.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          error={errors.email}
          disabled={isLoading}
        />

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Password (min. 8 characters)
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              disabled={isLoading}
              className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all ${
                errors.password ? 'border-rose-300' : ''
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-rose-600 font-medium">{errors.password}</p>}
        </div>

        <Input
          label="Confirm Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••••••"
          value={formData.confirmPassword}
          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          error={errors.confirmPassword}
          disabled={isLoading}
        />

        <div className="pt-1">
          <label className="flex items-start gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={formData.agreeTerms}
              onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
              className="w-4 h-4 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
            />
            <span className="text-xs text-slate-600 leading-tight">
              I agree to DocFlow&apos;s Demo Terms of Service and Accounting Data Protection Guidelines.
            </span>
          </label>
          {errors.agreeTerms && <p className="text-xs text-rose-600 font-medium mt-1">{errors.agreeTerms}</p>}
        </div>

        <Button
          type="submit"
          className="w-full mt-3 font-semibold"
          isLoading={isLoading}
        >
          Create Firm Workspace
        </Button>
      </form>

      <p className="text-center text-xs text-slate-500 mt-6">
        Already have a workspace?{' '}
        <Link href="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
          Sign in
        </Link>
      </p>
    </div>
  );
}
