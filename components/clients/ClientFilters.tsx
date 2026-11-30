'use client';

import React from 'react';
import { Search, Filter, X, ArrowUpDown } from 'lucide-react';
import { ClientStatus, Client } from '@/lib/types';

interface ClientFiltersProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  selectedIndustry: string;
  onIndustryChange: (ind: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  totalFiltered: number;
  totalClients: number;
  onResetFilters: () => void;
}

const STATUSES: Array<{ label: string; value: string }> = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Active', value: 'Active' },
  { label: 'Review Needed', value: 'Review Needed' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Onboarding', value: 'Onboarding' },
  { label: 'Inactive', value: 'Inactive' },
];

const INDUSTRIES = [
  'ALL',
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

export function ClientFilters({
  searchQuery,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  selectedIndustry,
  onIndustryChange,
  sortBy,
  onSortChange,
  totalFiltered,
  totalClients,
  onResetFilters,
}: ClientFiltersProps) {
  const isFiltered = searchQuery !== '' || selectedStatus !== 'ALL' || selectedIndustry !== 'ALL';

  return (
    <div className="space-y-3 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by client name, company, email..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-8 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dropdowns: Industry & Sort */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Industry Filter */}
          <div className="flex items-center">
            <select
              value={selectedIndustry}
              onChange={(e) => onIndustryChange(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 font-medium focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="ALL">All Industries</option>
              {INDUSTRIES.filter((i) => i !== 'ALL').map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center">
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 font-medium focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="name_asc">Sort: Company Name (A-Z)</option>
              <option value="name_desc">Sort: Company Name (Z-A)</option>
              <option value="progress_desc">Sort: Progress (High to Low)</option>
              <option value="progress_asc">Sort: Progress (Low to High)</option>
              <option value="activity_desc">Sort: Recently Active</option>
            </select>
          </div>

          {isFiltered && (
            <button
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 flex-wrap gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUSES.map((st) => {
            const isSelected = selectedStatus === st.value;
            return (
              <button
                key={st.value}
                onClick={() => onStatusChange(st.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100/70 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500">
          Showing <strong className="text-slate-800">{totalFiltered}</strong> of {totalClients} clients
        </div>
      </div>
    </div>
  );
}
