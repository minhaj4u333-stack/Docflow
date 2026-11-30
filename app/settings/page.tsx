'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useDocFlowStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Building2, 
  RotateCcw, 
  ShieldCheck, 
  User, 
  CheckCircle2, 
  Sparkles,
  Sliders
} from 'lucide-react';

export default function SettingsPage() {
  const { user, resetToDemoData } = useDocFlowStore();

  const [firmName, setFirmName] = useState(user?.firmName || 'Apex Accounting Partners');
  const [partnerName, setPartnerName] = useState(user?.name || 'Sarah Jenkins, CPA');
  const [partnerEmail, setPartnerEmail] = useState(user?.email || 'sarah.jenkins@apexaccounting.com');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    if (confirm('Reset demo state back to default 20 accounting clients and initial activity stream?')) {
      resetToDemoData();
      alert('Demo data restored to initial state.');
    }
  };

  return (
    <AppShell breadcrumbs={[{ label: 'Settings' }]}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Firm Workspace Preferences
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your CPA firm branding, practice defaults, and demo local storage environment
          </p>
        </div>

        {/* Practice Details Form */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-2xs">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <Building2 className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">Practice Information</h2>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Accounting Practice / Firm Name"
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
              />
              <Input
                label="Senior Managing Partner"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Primary Notification Email"
                type="email"
                value={partnerEmail}
                onChange={(e) => setPartnerEmail(e.target.value)}
              />
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Default Accounting Close Target
                </label>
                <select className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>5th of the month</option>
                  <option>7th of the month</option>
                  <option>10th of the month</option>
                  <option>15th of the month</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              {saved ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Preferences updated
                </span>
              ) : (
                <span className="text-xs text-slate-400">Settings saved locally in browser</span>
              )}
              <Button type="submit" size="sm">
                Save Preferences
              </Button>
            </div>
          </form>
        </div>

        {/* Demo State Management */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-2xs">
          <div className="flex items-center gap-2 mb-2">
            <RotateCcw className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-slate-900">Demo State Management</h2>
          </div>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            All additions, edits, and deletions are saved to your browser&apos;s localStorage. 
            Clicking reset will revert the database back to the pristine 20-client portfolio.
          </p>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="text-slate-700 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data (20 Clients)</span>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
