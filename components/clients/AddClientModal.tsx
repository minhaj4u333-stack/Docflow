'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useDocFlowStore } from '@/lib/store';
import { Client, BusinessType } from '@/lib/types';

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (newClient: Client) => void;
}

const INDUSTRIES: Client['industry'][] = [
  'Marketing Agency',
  'Retail',
  'Construction',
  'Consulting',
  'Restaurant',
  'E-commerce',
  'Logistics',
  'Healthcare',
  'Real Estate',
  'Technology',
];

const BUSINESS_TYPES: BusinessType[] = [
  'LLC',
  'Corporation',
  'Sole Proprietorship',
  'Partnership',
  'Limited Company',
];

export function AddClientModal({ isOpen, onClose, onSuccess }: AddClientModalProps) {
  const { addClient } = useDocFlowStore();

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    industry: 'Marketing Agency' as Client['industry'],
    businessType: 'LLC' as BusinessType,
    taxId: '',
    status: 'Active' as Client['status'],
    accountingPeriod: 'November 2026',
    fiscalYearEnd: 'Dec 31',
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = 'Contact name is required';
    if (!formData.company.trim()) errs.company = 'Company name is required';
    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please provide a valid email format';
    }
    if (!formData.phone.trim()) errs.phone = 'Phone number is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    void (async () => {
      try {
        const created = await addClient(formData);
        setIsSubmitting(false);
        onClose();
        if (onSuccess) onSuccess(created);
        // Reset form
        setFormData({
          name: '',
          company: '',
          email: '',
          phone: '',
          industry: 'Marketing Agency',
          businessType: 'LLC',
          taxId: '',
          status: 'Active',
          accountingPeriod: 'November 2026',
          fiscalYearEnd: 'Dec 31',
          notes: '',
        });
      } catch (err) {
        setIsSubmitting(false);
        console.error(err);
      }
    })();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Accounting Client"
      description="Create client profile and initiate automated document tracking checklist."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Primary Contact Name"
            placeholder="e.g. Jessica Miller"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
          />
          <Input
            label="Company Name"
            placeholder="e.g. Pinnacle Media Group LLC"
            required
            value={formData.company}
            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            error={errors.company}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Business Email"
            type="email"
            placeholder="jessica@pinnacle.com"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={errors.email}
          />
          <Input
            label="Phone Number"
            type="tel"
            placeholder="+1 (555) 000-0000"
            required
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            error={errors.phone}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Industry Vertical <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value as Client['industry'] })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Legal Business Type <span className="text-rose-500">*</span>
            </label>
            <select
              value={formData.businessType}
              onChange={(e) => setFormData({ ...formData, businessType: e.target.value as BusinessType })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {BUSINESS_TYPES.map((bt) => (
                <option key={bt} value={bt}>
                  {bt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Tax ID / EIN"
            placeholder="XX-XXX1234"
            value={formData.taxId}
            onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Initial Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as Client['status'] })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Onboarding">Onboarding</option>
              <option value="Review Needed">Review Needed</option>
            </select>
          </div>
          <Input
            label="Fiscal Year End"
            placeholder="e.g. Dec 31"
            value={formData.fiscalYearEnd}
            onChange={(e) => setFormData({ ...formData, fiscalYearEnd: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Initial Accounting Notes
          </label>
          <textarea
            rows={2}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Add special instructions, client preferences, or software integrations (e.g. QuickBooks Online, Xero)..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
          />
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Create Client Profile
          </Button>
        </div>
      </form>
    </Modal>
  );
}
