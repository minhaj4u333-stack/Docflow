// ============================================================
// DocFlow Phase 2 — Type Definitions
// ============================================================

export type DocumentStatus = 'pending' | 'uploaded' | 'approved' | 'rejected';

export type RequestStatus =
  | 'Draft'
  | 'Pending'
  | 'Partially Complete'
  | 'Completed'
  | 'Overdue';

export type DocumentCategory =
  | 'Bank statements'
  | 'Sales invoices'
  | 'Purchase invoices'
  | 'Expense receipts'
  | 'Payroll reports'
  | 'Tax documents'
  | 'Custom document type';

export type BusinessType =
  | 'Limited Company'
  | 'Sole Trader'
  | 'LLP'
  | 'Partnership'
  | 'LLC'
  | 'Corporation'
  | 'Sole Proprietorship';

export type ClientStatus = 'Active' | 'Onboarding' | 'Needs Review' | 'Pending' | 'Review Needed' | 'Inactive';

export interface MonthlyDocumentItem {
  id: string;
  name: string;
  category: string;
  status: 'received' | 'pending' | 'review_needed' | 'overdue';
  dueDate: string;
  uploadedDate?: string;
  fileName?: string;
  fileSize?: string;
  notes?: string;
}

export interface UploadedFileMeta {
  id: string;
  name: string;
  size: number; // bytes
  type: string; // mime type
  uploadedAt: string; // ISO
  blobUrl?: string;
  previewText?: string;
  rejectionReason?: string;
}

export interface DocumentRequirement {
  id: string;
  title: string;
  category: DocumentCategory;
  description?: string;
  status: DocumentStatus;
  file?: UploadedFileMeta;
  rejectionReason?: string;
  lastUpdated?: string;
}

export interface RequestActivity {
  id: string;
  requestId: string;
  timestamp: string;
  actor: 'Accountant' | 'Client' | 'System';
  action: string;
  details?: string;
  type?: string;
  clientId?: string;
  clientCompany?: string;
}

export interface DocumentRequest {
  id: string;
  token: string;
  title: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientCompany: string;
  accountingPeriod: string;
  dueDate: string; // YYYY-MM-DD
  status: RequestStatus;
  notes?: string;
  reminderFrequency?: 'none' | 'daily' | '3_days' | 'weekly';
  requirements: DocumentRequirement[];
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  businessType: BusinessType;
  vatNumber?: string;
  status: ClientStatus;
  assignedManager: string;
  currentPeriod: string;
  financialYearEnd: string;
  industry?: string;
  taxId?: string;
  assignedAccountant?: string;
  accountingPeriod?: string;
  fiscalYearEnd?: string;
  notes?: string;
  progress?: number;
  documentsReceived?: number;
  documentsRequired?: number;
  outstandingDocuments?: string[];
  lastActivity?: string;
  monthlyDocuments?: MonthlyDocumentItem[];
}

export type ClientInput = Pick<
  Client,
  'name' | 'company' | 'email' | 'phone' | 'businessType' | 'status'
> &
  Partial<
    Omit<Client, 'id' | 'name' | 'company' | 'email' | 'phone' | 'businessType' | 'status'>
  >;

export type ReminderStatus = 'Scheduled' | 'Simulated Sent' | 'Paused' | 'Cancelled';

export interface ReminderHistoryEntry {
  id: string;
  timestamp: string;
  event: string;
  detail: string;
}

export interface ReminderRecord {
  id: string;
  requestId: string;
  clientName: string;
  companyName: string;
  requestTitle: string;
  reminderType: string;
  scheduledAt: string;
  status: ReminderStatus;
  history: ReminderHistoryEntry[];
}

export interface ReminderStep {
  id: string;
  delayDays: number;
  label: string;
  subject: string;
  body: string;
  enabled: boolean;
}

export interface ReminderTemplate {
  id: string;
  name: string;
  steps: ReminderStep[];
}

export type NotificationType =
  | 'Document uploaded'
  | 'Document approved'
  | 'Document rejected'
  | 'Request completed'
  | 'Deadline approaching'
  | 'Client overdue';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  requestId?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Accountant' | 'Viewer';
}

export interface DemoSettings {
  profile: {
    name: string;
    email: string;
    avatar: string;
  };
  workspace: {
    firmName: string;
    address: string;
    phone: string;
    website: string;
    timeZone: string;
    defaultDeadline: number;
    logo: string;
  };
  branding: {
    primaryColor: string;
    emailSignature: string;
  };
  team: TeamMember[];
  preferences: {
    reminderDefaults: boolean;
    emailNotifications: boolean;
    inAppNotifications: boolean;
    dateFormat: string;
    accountingPeriod: string;
  };
}

export interface DemoInvoice {
  id: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Upcoming';
}

export interface DemoBilling {
  plan: 'Starter' | 'Growth' | 'Agency';
  cycle: 'monthly' | 'annual';
  cancelled: boolean;
  invoices: DemoInvoice[];
}

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastNotice {
  id: number;
  message: string;
  kind: ToastKind;
}
