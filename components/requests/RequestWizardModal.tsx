'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Check,
  Plus,
  Trash2,
  Calendar,
  Building2,
  FileText,
  Clock,
  Sparkles,
  HelpCircle,
  AlertCircle,
} from 'lucide-react';
import { useDocFlowStore } from '@/lib/store';
import { DocumentCategory } from '@/lib/types';

interface RequestWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedClientId?: string;
}

const PRESET_CATEGORIES: Array<{
  category: DocumentCategory;
  defaultTitle: string;
  defaultDescription: string;
}> = [
  {
    category: 'Bank statements',
    defaultTitle: 'Bank Statements (All Operating Accounts)',
    defaultDescription: 'Official bank export in PDF format covering the full accounting period.',
  },
  {
    category: 'Sales invoices',
    defaultTitle: 'Sales Invoices & Customer Billing Register',
    defaultDescription: 'All customer invoices raised and monthly sales ledger summary.',
  },
  {
    category: 'Purchase invoices',
    defaultTitle: 'Supplier Purchase Invoices & Vendor Bills',
    defaultDescription: 'Itemized supplier invoices for expenses exceeding £100.',
  },
  {
    category: 'Expense receipts',
    defaultTitle: 'Director & Employee Expense Receipts',
    defaultDescription: 'Receipts with visible VAT numbers and purpose notes.',
  },
  {
    category: 'Payroll reports',
    defaultTitle: 'Monthly PAYE Summary & Pension Schedule',
    defaultDescription: 'Payroll reports showing gross wages, PAYE/NIC, and pension allocations.',
  },
  {
    category: 'Tax documents',
    defaultTitle: 'HMRC Tax Correspondence & Returns',
    defaultDescription: 'VAT returns, CT600 notices, or statutory HMRC letters.',
  },
];

const PERIOD_OPTIONS = [
  'November 2026',
  'December 2026',
  'Q3 2026',
  'Q4 2026',
  'FY 2025-2026',
  'Annual Self-Assessment 2025-26',
];

const REMINDER_FREQUENCIES = [
  { key: 'none', label: 'No Reminders', desc: 'Manual chase only' },
  { key: '3_days', label: '3 Days Before Due', desc: 'Single friendly reminder' },
  { key: 'weekly', label: 'Weekly Cadence', desc: 'Repeat until submitted' },
] as const;

export function RequestWizardModal({ isOpen, onClose, preselectedClientId }: RequestWizardModalProps) {
  const router = useRouter();
  const { clients, createRequest } = useDocFlowStore();

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [selectedClientId, setSelectedClientId] = useState<string>(
    preselectedClientId || (clients[0]?.id ?? '')
  );
  const [clientSearch, setClientSearch] = useState('');
  const [accountingPeriod, setAccountingPeriod] = useState('November 2026');
  const [title, setTitle] = useState('');

  // Step 2 State: Requirements list
  const [requirements, setRequirements] = useState<
    Array<{
      id: string;
      category: DocumentCategory;
      title: string;
      description: string;
    }>
  >([
    {
      id: 'req-preset-1',
      category: 'Bank statements',
      title: 'Bank Statements (All Operating Accounts)',
      description: 'Official bank export in PDF format covering the full period.',
    },
    {
      id: 'req-preset-2',
      category: 'Sales invoices',
      title: 'Sales Invoices & Billing Summary',
      description: 'Monthly sales invoices and customer receipts summary.',
    },
    {
      id: 'req-preset-3',
      category: 'Expense receipts',
      title: 'Expense Receipts & Mileage Logs',
      description: 'Clear itemized receipts with VAT details.',
    },
  ]);

  // Step 3 State: Deadline & Notes
  const [dueDate, setDueDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('');
  const [reminderFrequency, setReminderFrequency] = useState<'none' | 'daily' | '3_days' | 'weekly'>('3_days');

  // Custom document addition state
  const [customDocTitle, setCustomDocTitle] = useState('');
  const [customDocDesc, setCustomDocDesc] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);

  if (!isOpen) return null;

  const selectedClient = clients.find((c) => c.id === selectedClientId) || clients[0];

  // Auto-generate title if user hasn't typed one
  const computedTitle =
    title.trim() ||
    `${accountingPeriod} Document Collection - ${selectedClient?.company || 'Client'}`;

  const filteredClients = clients.filter(
    (c) =>
      c.company.toLowerCase().includes(clientSearch.toLowerCase()) ||
      c.name.toLowerCase().includes(clientSearch.toLowerCase())
  );

  const goToPreviousStep = () =>
    setCurrentStep((previous) => (previous === 4 ? 3 : previous === 3 ? 2 : 1));
  const goToNextStep = () =>
    setCurrentStep((previous) => (previous === 1 ? 2 : previous === 2 ? 3 : 4));

  const handleAddPreset = (preset: (typeof PRESET_CATEGORIES)[0]) => {
    // Avoid exact duplicate titles
    const exists = requirements.some((r) => r.title.toLowerCase() === preset.defaultTitle.toLowerCase());
    if (exists) return;

    setRequirements((prev) => [
      ...prev,
      {
        id: 'req-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        category: preset.category,
        title: preset.defaultTitle,
        description: preset.defaultDescription,
      },
    ]);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customDocTitle.trim()) return;

    setRequirements((prev) => [
      ...prev,
      {
        id: 'req-' + Date.now(),
        category: 'Custom document type',
        title: customDocTitle.trim(),
        description: customDocDesc.trim() || 'Custom document request requirement.',
      },
    ]);
    setCustomDocTitle('');
    setCustomDocDesc('');
    setIsAddingCustom(false);
  };

  const handleRemoveRequirement = (id: string) => {
    setRequirements((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSubmit = (isDraft = false) => {
    if (requirements.length === 0) {
      alert('Please add at least one document requirement.');
      return;
    }

    const newReq = createRequest({
      clientId: selectedClientId,
      title: computedTitle,
      accountingPeriod,
      dueDate,
      notes,
      reminderFrequency,
      requirements: requirements.map((r) => ({
        title: r.title,
        category: r.category,
        description: r.description,
      })),
      isDraft,
    });

    onClose();
    router.push(`/requests/${newReq.id}`);
  };

  const stepsHeader = [
    { num: 1, label: 'Client & Period' },
    { num: 2, label: 'Required Documents' },
    { num: 3, label: 'Deadline & Reminders' },
    { num: 4, label: 'Review & Publish' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                New Request Wizard
              </span>
              <span className="text-xs text-slate-400">Step {currentStep} of 4</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              {currentStep === 1 && 'Select Client & Accounting Period'}
              {currentStep === 2 && 'Configure Document Requirements'}
              {currentStep === 3 && 'Set Due Date & Client Instructions'}
              {currentStep === 4 && 'Review & Publish Request'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Progress Bar */}
        <div className="px-6 pt-3 pb-2 bg-white border-b border-slate-100">
          <div className="grid grid-cols-4 gap-2">
            {stepsHeader.map((s) => {
              const isPast = currentStep > s.num;
              const isCurrent = currentStep === s.num;
              return (
                <div key={s.num} className="flex flex-col gap-1">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isPast
                        ? 'bg-emerald-500'
                        : isCurrent
                        ? 'bg-blue-600'
                        : 'bg-slate-200'
                    }`}
                  />
                  <span
                    className={`text-[11px] font-medium truncate ${
                      isCurrent
                        ? 'text-blue-600 font-semibold'
                        : isPast
                        ? 'text-slate-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* STEP 1: CLIENT & PERIOD */}
          {currentStep === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Client Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Select Target Client
                </label>
                <div className="mb-3">
                  <input
                    type="text"
                    placeholder="Search client company or contact name..."
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto p-1">
                  {filteredClients.map((client) => {
                    const isSelected = client.id === selectedClientId;
                    return (
                      <div
                        key={client.id}
                        onClick={() => setSelectedClientId(client.id)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-blue-50/70 border-blue-500 ring-2 ring-blue-500/20'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-semibold text-slate-900 truncate">{client.company}</p>
                          {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-500">{client.name}</p>
                        <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-400">
                          <span>{client.businessType}</span>
                          <span>•</span>
                          <span>{client.assignedManager}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Accounting Period */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Accounting Period
                  </label>
                  <select
                    value={accountingPeriod}
                    onChange={(e) => setAccountingPeriod(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {PERIOD_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Request Title (Optional Override)
                  </label>
                  <input
                    type="text"
                    placeholder={computedTitle}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: SELECT REQUIRED DOCUMENTS */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Presets Quick Picker */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Quick Add Common Document Types
                  </label>
                  <span className="text-xs text-slate-400">Click to add requirement</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PRESET_CATEGORIES.map((preset) => {
                    const isAdded = requirements.some(
                      (r) => r.title.toLowerCase() === preset.defaultTitle.toLowerCase()
                    );
                    return (
                      <button
                        key={preset.category}
                        type="button"
                        onClick={() => handleAddPreset(preset)}
                        disabled={isAdded}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-medium flex items-center gap-1.5 transition-all ${
                          isAdded
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/50'
                        }`}
                      >
                        {isAdded ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{preset.category}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Requirements Checklist */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Required Documents Checklist ({requirements.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsAddingCustom(!isAddingCustom)}
                    className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAddingCustom ? 'Cancel Custom' : 'Add Custom Document'}</span>
                  </button>
                </div>

                {isAddingCustom && (
                  <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 mb-4 space-y-3">
                    <p className="text-xs font-bold text-blue-900">Add Custom Document Requirement</p>
                    <input
                      type="text"
                      placeholder="e.g. Asset Purchase Agreement / Commercial Lease PDF"
                      value={customDocTitle}
                      onChange={(e) => setCustomDocTitle(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    <input
                      type="text"
                      placeholder="Optional instruction or guidelines for client..."
                      value={customDocDesc}
                      onChange={(e) => setCustomDocDesc(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingCustom(false)}
                        className="px-3 py-1 text-xs text-slate-600 hover:bg-slate-200 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleAddCustom}
                        disabled={!customDocTitle.trim()}
                        className="px-3 py-1 text-xs bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        Add to List
                      </button>
                    </div>
                  </div>
                )}

                {requirements.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-700">No documents selected yet</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Choose from the preset types above or add a custom document requirement.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {requirements.map((req, idx) => (
                      <div
                        key={req.id}
                        className="p-3 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3 shadow-sm hover:border-slate-300 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-slate-900">{req.title}</p>
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                {req.category}
                              </span>
                            </div>
                            {req.description && (
                              <p className="text-xs text-slate-500 mt-0.5">{req.description}</p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveRequirement(req.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Remove requirement"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: DEADLINE & PREFERENCES */}
          {currentStep === 3 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Submission Deadline (Due Date)
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative flex-1">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
                    />
                  </div>

                  {/* Quick Presets */}
                  <div className="flex items-center gap-1.5">
                    {[
                      { label: '+3 Days', days: 3 },
                      { label: '+7 Days', days: 7 },
                      { label: '+14 Days', days: 14 },
                      { label: 'End of Month', days: 30 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          const d = new Date();
                          d.setDate(d.getDate() + preset.days);
                          setDueDate(d.toISOString().split('T')[0]);
                        }}
                        className="px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Special Instructions / Notes for Client (Optional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Please ensure Barclays statements include the interest certificate. Any queries can be emailed directly to Sarah."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Automated Reminder Preference (Demo Placeholder)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {REMINDER_FREQUENCIES.map((opt) => (
                    <div
                      key={opt.key}
                      onClick={() => setReminderFrequency(opt.key)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        reminderFrequency === opt.key
                          ? 'bg-blue-50/70 border-blue-500 ring-2 ring-blue-500/20'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-900">{opt.label}</span>
                        {reminderFrequency === opt.key && <Check className="w-3.5 h-3.5 text-blue-600" />}
                      </div>
                      <p className="text-[11px] text-slate-500">{opt.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW & CREATE */}
          {currentStep === 4 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
                <div className="flex items-start justify-between border-b border-slate-200/80 pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                      Request Summary
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{computedTitle}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Period: <span className="font-semibold text-slate-700">{accountingPeriod}</span>
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                    Ready to Publish
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Client Company</span>
                    <span className="font-semibold text-slate-800">{selectedClient.company}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Contact Person</span>
                    <span className="font-semibold text-slate-800">{selectedClient.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Due Date</span>
                    <span className="font-semibold text-slate-800">{dueDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Manager</span>
                    <span className="font-semibold text-slate-800">{selectedClient.assignedManager}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Reminder</span>
                    <span className="font-semibold text-slate-800 capitalize">{reminderFrequency.replace('_', ' ')}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Requirements</span>
                    <span className="font-semibold text-slate-800">{requirements.length} documents</span>
                  </div>
                </div>

                {notes && (
                  <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800 block mb-1">Accountant Notes:</span>
                    {notes}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Document Requirements Checklist
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {requirements.map((r, i) => (
                    <div
                      key={r.id}
                      className="p-2.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-[10px]">
                          {i + 1}
                        </span>
                        <span className="font-medium text-slate-800">{r.title}</span>
                      </div>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                        {r.category}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div>
            {currentStep > 1 && (
              <button
                type="button"
                onClick={goToPreviousStep}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-xl transition-all shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {currentStep === 4 ? (
              <>
                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit(false)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-600/25"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Publish & Generate Portal Link</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={goToNextStep}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-md shadow-blue-600/25"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
