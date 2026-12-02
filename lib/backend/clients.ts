import type { Client, ClientInput } from '@/lib/types';
import type { Database } from '@/lib/database.types';

type ClientRow = Database['public']['Tables']['clients']['Row'];

export function mapClientRow(row: ClientRow): Client {
  return {
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    businessType: row.business_type as Client['businessType'],
    status: row.status as Client['status'],
    assignedManager: '',
    assignedAccountant: '',
    currentPeriod: row.accounting_period ?? '',
    accountingPeriod: row.accounting_period ?? '',
    financialYearEnd: row.fiscal_year_end ?? '',
    fiscalYearEnd: row.fiscal_year_end ?? '',
    industry: row.industry ?? '',
    taxId: row.tax_id ?? '',
    notes: row.notes,
    progress: 0,
    documentsReceived: 0,
    documentsRequired: 0,
    outstandingDocuments: [],
    lastActivity: row.updated_at,
    monthlyDocuments: [],
  };
}

export function mapClientInput(input: ClientInput, organizationId: string) {
  return {
    organization_id: organizationId,
    name: input.name.trim(),
    company: input.company.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    business_type: input.businessType,
    industry: input.industry ?? null,
    tax_id: input.taxId ?? input.vatNumber ?? null,
    status: input.status,
    accounting_period: input.accountingPeriod ?? input.currentPeriod ?? null,
    fiscal_year_end: input.fiscalYearEnd ?? input.financialYearEnd ?? null,
    notes: input.notes?.trim() ?? '',
    assigned_to: null,
  };
}
