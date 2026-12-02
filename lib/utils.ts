import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ClientStatus, RequestStatus, DocumentStatus } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string): string {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

export function formatRelativeTime(dateString?: string): string {
  if (!dateString) return 'No activity';
  const timestamp = new Date(dateString).getTime();
  if (Number.isNaN(timestamp)) return dateString;
  const minutes = Math.round((timestamp - Date.now()) / 60000);
  const absoluteMinutes = Math.abs(minutes);
  if (absoluteMinutes < 1) return 'just now';
  if (absoluteMinutes < 60) return minutes < 0 ? `${absoluteMinutes}m ago` : `in ${absoluteMinutes}m`;
  const hours = Math.round(absoluteMinutes / 60);
  if (hours < 24) return minutes < 0 ? `${hours}h ago` : `in ${hours}h`;
  const days = Math.round(hours / 24);
  return minutes < 0 ? `${days}d ago` : `in ${days}d`;
}

export function getProgressColor(progress: number): string {
  if (progress >= 80) return 'bg-emerald-500';
  if (progress >= 50) return 'bg-blue-500';
  if (progress > 0) return 'bg-amber-500';
  return 'bg-slate-300';
}

export function getStatusBadgeClass(status: ClientStatus): string {
  switch (status) {
    case 'Active':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Needs Review':
    case 'Review Needed':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Pending':
    case 'Onboarding':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Inactive':
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
}

export function getDocStatusBadgeClass(
  status: 'received' | 'pending' | 'review_needed' | 'overdue'
): string {
  switch (status) {
    case 'received':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'review_needed':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'overdue':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'pending':
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
}

export function getDaysUntil(dateString: string): {
  days: number;
  isPast: boolean;
  label: string;
} {
  const target = new Date(dateString + 'T23:59:59');
  const now = new Date();
  const diffTime = target.getTime() - now.getTime();
  const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (days < 0) {
    return {
      days: Math.abs(days),
      isPast: true,
      label: `${Math.abs(days)}d overdue`,
    };
  } else if (days === 0) {
    return { days: 0, isPast: false, label: 'Due today' };
  } else if (days === 1) {
    return { days: 1, isPast: false, label: 'Due tomorrow' };
  } else {
    return { days, isPast: false, label: `Due in ${days} days` };
  }
}

export function getRequestStatusBadge(status: RequestStatus) {
  switch (status) {
    case 'Completed':
      return {
        label: 'Completed',
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dot: 'bg-emerald-500',
      };
    case 'Partially Complete':
      return {
        label: 'Partially Complete',
        bg: 'bg-blue-50 text-blue-700 border-blue-200',
        dot: 'bg-blue-500',
      };
    case 'Pending':
      return {
        label: 'Pending Client Action',
        bg: 'bg-amber-50 text-amber-700 border-amber-200',
        dot: 'bg-amber-500',
      };
    case 'Overdue':
      return {
        label: 'Overdue',
        bg: 'bg-rose-50 text-rose-700 border-rose-200',
        dot: 'bg-rose-500',
      };
    case 'Draft':
    default:
      return {
        label: status === 'Draft' ? 'Draft' : status,
        bg: 'bg-slate-100 text-slate-700 border-slate-300',
        dot: 'bg-slate-400',
      };
  }
}

export function getDocumentStatusBadge(status: DocumentStatus) {
  switch (status) {
    case 'approved':
      return {
        label: 'Approved',
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        text: 'text-emerald-700',
      };
    case 'uploaded':
      return {
        label: 'Awaiting Review',
        bg: 'bg-blue-50 text-blue-700 border-blue-200',
        text: 'text-blue-700',
      };
    case 'rejected':
      return {
        label: 'Rejected',
        bg: 'bg-rose-50 text-rose-700 border-rose-200',
        text: 'text-rose-700',
      };
    case 'pending':
    default:
      return {
        label: 'Outstanding',
        bg: 'bg-slate-100 text-slate-600 border-slate-200',
        text: 'text-slate-600',
      };
  }
}

export function downloadMockFile(
  filename: string,
  content?: string,
  type = 'text/plain'
) {
  const dummyContent =
    content ||
    `DocFlow Generated Demo File: ${filename}\nGenerated on: ${new Date().toISOString()}\nAccounting Verification Sample Document.\nThis file was generated by the DocFlow SaaS frontend prototype.`;
  const blob = new Blob([dummyContent], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
