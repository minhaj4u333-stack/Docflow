export type ClientStatus = 'Active' | 'Pending' | 'Onboarding' | 'Review Needed' | 'Inactive';

export type BusinessType = 
  | 'LLC' 
  | 'Corporation' 
  | 'Sole Proprietorship' 
  | 'Partnership' 
  | 'Limited Company';

export type DocumentItemStatus = 'received' | 'pending' | 'review_needed' | 'overdue';

export interface MonthlyDocumentItem {
  id: string;
  name: string;
  category: 'Bank Statements' | 'Payroll Records' | 'Sales Invoices' | 'Expense Receipts' | 'Tax Returns' | 'Financial Reports';
  status: DocumentItemStatus;
  dueDate: string;
  uploadedDate?: string;
  fileSize?: string;
  fileName?: string;
  notes?: string;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: 'Marketing Agency' | 'Retail' | 'Construction' | 'Consulting' | 'Restaurant' | 'E-commerce' | 'Logistics' | 'Healthcare' | 'Real Estate' | 'Technology';
  businessType: BusinessType;
  taxId: string;
  status: ClientStatus;
  assignedAccountant: string;
  accountingPeriod: string;
  fiscalYearEnd: string;
  progress: number; // 0 - 100
  documentsRequired: number;
  documentsReceived: number;
  outstandingDocuments: string[];
  lastActivity: string;
  notes: string;
  monthlyDocuments: MonthlyDocumentItem[];
}

export interface ActivityItem {
  id: string;
  clientId: string;
  clientName: string;
  clientCompany: string;
  action: string;
  timestamp: string;
  type: 'upload' | 'review' | 'reminder' | 'created' | 'status_change';
  details?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'urgent' | 'info' | 'success';
  clientId?: string;
}

export interface UpcomingDeadline {
  id: string;
  title: string;
  clientCompany: string;
  clientId: string;
  dueDate: string;
  category: string;
  status: 'critical' | 'upcoming' | 'normal';
  daysLeft: number;
}

export interface MonthlyProgressDataPoint {
  month: string;
  collected: number;
  pending: number;
  overdue: number;
  rate: number;
}

export interface SubmissionTrendDataPoint {
  date: string;
  submissions: number;
  approvals: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  firmName: string;
  avatar?: string;
}

export interface KPIMetrics {
  totalClients: number;
  activeRequests: number;
  documentsReceived: number;
  pendingDocuments: number;
  overdueRequests: number;
  averageCollectionRate: number;
}
