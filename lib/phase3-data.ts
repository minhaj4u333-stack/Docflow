import {
  AppNotification,
  DemoBilling,
  DemoSettings,
  ReminderRecord,
  ReminderTemplate,
} from './types';

export const INITIAL_REMINDER_TEMPLATES: ReminderTemplate[] = [
  {
    id: 'template-standard',
    name: 'Standard collection sequence',
    steps: [
      {
        id: 'step-0',
        delayDays: 0,
        label: 'Initial document request',
        subject: 'Documents needed for {{document_list}}',
        body: 'Hi {{client_name}},\n\nWhen you have a moment, please upload {{document_list}} for {{company_name}} by {{due_date}}.\n\nUse your secure upload link: {{upload_link}}\n\nThanks,\nApex Accounting',
        enabled: true,
      },
      {
        id: 'step-3',
        delayDays: 3,
        label: 'Friendly reminder',
        subject: 'A quick reminder for {{company_name}}',
        body: 'Hi {{client_name}},\n\nJust a friendly reminder that we are still waiting for {{document_list}}. Please send these by {{due_date}}.\n\nUpload securely here: {{upload_link}}\n\nThanks,\nApex Accounting',
        enabled: true,
      },
      {
        id: 'step-7',
        delayDays: 7,
        label: 'Follow-up reminder',
        subject: 'Following up on your documents',
        body: 'Hi {{client_name}},\n\nWe are following up on the outstanding documents for {{company_name}}: {{document_list}}. The target date is {{due_date}}.\n\nUpload securely here: {{upload_link}}\n\nThanks,\nApex Accounting',
        enabled: true,
      },
      {
        id: 'step-10',
        delayDays: 10,
        label: 'Final reminder',
        subject: 'Final reminder: documents due {{due_date}}',
        body: 'Hi {{client_name}},\n\nThis is our final scheduled reminder for {{document_list}}. Please upload any outstanding items by {{due_date}}.\n\nUpload securely here: {{upload_link}}\n\nPlease contact us if you need help.\n\nApex Accounting',
        enabled: true,
      },
    ],
  },
];

export const INITIAL_REMINDER_RECORDS: ReminderRecord[] = [
  {
    id: 'rem-101-1',
    requestId: 'req-101',
    clientName: 'David Reynolds',
    companyName: 'Apex Media Dynamics Ltd',
    requestTitle: 'November 2026 Monthly Bookkeeping & VAT Close',
    reminderType: 'Friendly reminder',
    scheduledAt: '2026-11-30T09:00:00Z',
    status: 'Scheduled',
    history: [
      {
        id: 'rem-hist-101-1',
        timestamp: '2026-11-27T09:00:00Z',
        event: 'Scheduled',
        detail: 'Friendly reminder queued in demo mode.',
      },
    ],
  },
  {
    id: 'rem-102-1',
    requestId: 'req-102',
    clientName: 'Elena Rostova',
    companyName: 'Northstar Logistics Inc',
    requestTitle: 'Northstar Logistics Q3 & Nov Pre-Audit Pack',
    reminderType: 'Follow-up reminder',
    scheduledAt: '2026-11-29T09:00:00Z',
    status: 'Simulated Sent',
    history: [
      {
        id: 'rem-hist-102-1',
        timestamp: '2026-11-29T09:00:00Z',
        event: 'Simulated Sent',
        detail: 'Demo reminder previewed; no email was sent.',
      },
    ],
  },
  {
    id: 'rem-103-1',
    requestId: 'req-103',
    clientName: 'Marcus Sterling',
    companyName: 'Sterling & Croft Architecture',
    requestTitle: 'Q3 2026 Partnership Tax & Financial Accounts',
    reminderType: 'Friendly reminder',
    scheduledAt: '2026-12-02T09:00:00Z',
    status: 'Scheduled',
    history: [],
  },
  {
    id: 'rem-104-1',
    requestId: 'req-104',
    clientName: 'Amira Patel',
    companyName: 'GreenLeaf Botanicals Co',
    requestTitle: 'GreenLeaf Botanicals Initial Onboarding Records',
    reminderType: 'Initial document request',
    scheduledAt: '2026-11-28T09:00:00Z',
    status: 'Paused',
    history: [
      {
        id: 'rem-hist-104-1',
        timestamp: '2026-11-27T16:00:00Z',
        event: 'Paused',
        detail: 'Sequence paused by Sarah Jenkins.',
      },
    ],
  },
  {
    id: 'rem-105-1',
    requestId: 'req-105',
    clientName: 'Robert Vance',
    companyName: 'Vance Artisanal Bakery',
    requestTitle: 'October 2026 Sole Trader Self-Assessment Batch',
    reminderType: 'Follow-up reminder',
    scheduledAt: '2026-11-16T09:00:00Z',
    status: 'Cancelled',
    history: [
      {
        id: 'rem-hist-105-1',
        timestamp: '2026-11-16T15:45:00Z',
        event: 'Cancelled',
        detail: 'Request completed; remaining reminders cancelled.',
      },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notification-1',
    type: 'Document uploaded',
    title: 'New document uploaded',
    message: 'David Reynolds uploaded Supplier_Invoices_Nov_Batch.pdf.',
    timestamp: '2026-11-27T14:30:00Z',
    read: false,
    requestId: 'req-101',
  },
  {
    id: 'notification-2',
    type: 'Document rejected',
    title: 'Replacement requested',
    message: 'Director Expense Receipts need an updated scan.',
    timestamp: '2026-11-26T16:45:00Z',
    read: false,
    requestId: 'req-101',
  },
  {
    id: 'notification-3',
    type: 'Deadline approaching',
    title: 'Deadline approaching',
    message: 'Apex Media Dynamics Ltd is due to submit by 5 Dec.',
    timestamp: '2026-11-27T08:00:00Z',
    read: true,
    requestId: 'req-101',
  },
  {
    id: 'notification-4',
    type: 'Client overdue',
    title: 'Request is overdue',
    message: 'Northstar Logistics Inc missed its 25 Nov deadline.',
    timestamp: '2026-11-26T09:12:00Z',
    read: true,
    requestId: 'req-102',
  },
];

export const INITIAL_DEMO_SETTINGS: DemoSettings = {
  profile: {
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@apexaccounting.com',
    avatar: '',
  },
  workspace: {
    firmName: 'Apex Accounting Ltd',
    address: '18 Finsbury Square, London, EC2A 1AH',
    phone: '+44 20 7946 0912',
    website: 'apexaccounting.co.uk',
    timeZone: 'Europe/London',
    defaultDeadline: 14,
    logo: '',
  },
  branding: {
    primaryColor: '#2563eb',
    emailSignature: 'Sarah Jenkins\nLead Accountant | Apex Accounting Ltd\nsarah.jenkins@apexaccounting.com',
  },
  team: [
    { id: 'member-1', name: 'Sarah Jenkins', email: 'sarah.jenkins@apexaccounting.com', role: 'Admin' },
    { id: 'member-2', name: 'Liam Vance', email: 'liam.vance@apexaccounting.com', role: 'Accountant' },
    { id: 'member-3', name: 'Olivia Chen', email: 'olivia.chen@apexaccounting.com', role: 'Viewer' },
  ],
  preferences: {
    reminderDefaults: true,
    emailNotifications: true,
    inAppNotifications: true,
    dateFormat: 'DD MMM YYYY',
    accountingPeriod: 'Monthly',
  },
};

export const INITIAL_DEMO_BILLING: DemoBilling = {
  plan: 'Growth',
  cycle: 'monthly',
  cancelled: false,
  invoices: [
    { id: 'INV-2026-11', date: '2026-11-01', amount: 79, status: 'Paid' },
    { id: 'INV-2026-10', date: '2026-10-01', amount: 79, status: 'Paid' },
    { id: 'INV-2026-09', date: '2026-09-01', amount: 79, status: 'Paid' },
  ],
};

export const HISTORICAL_MONTHLY_ACTIVITY = [
  { month: 'Jun', submitted: 28, completed: 22, reminders: 18 },
  { month: 'Jul', submitted: 35, completed: 29, reminders: 22 },
  { month: 'Aug', submitted: 31, completed: 27, reminders: 20 },
  { month: 'Sep', submitted: 42, completed: 36, reminders: 25 },
  { month: 'Oct', submitted: 38, completed: 34, reminders: 21 },
  { month: 'Nov', submitted: 46, completed: 40, reminders: 28 },
];
