'use client';

import React, { createContext, useCallback, useContext, useState, useEffect, useMemo } from 'react';
import {
  Client,
  ClientInput,
  DocumentRequest,
  RequestActivity,
  DocumentStatus,
  RequestStatus,
  DocumentRequirement,
  AppNotification,
  DemoBilling,
  DemoSettings,
  ReminderRecord,
  ReminderStatus,
  ReminderTemplate,
  ToastKind,
  ToastNotice,
  TeamMember,
} from './types';
import {
  INITIAL_DEMO_BILLING,
  INITIAL_DEMO_SETTINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REMINDER_RECORDS,
  INITIAL_REMINDER_TEMPLATES,
} from './phase3-data';
import { INITIAL_REQUESTS, INITIAL_ACTIVITIES } from './mock-data';
import { createClient as createSupabaseBrowserClient } from '@/utils/supabase/client';
import { hasSupabaseConfig } from '@/utils/supabase/config';
import { mapClientInput, mapClientRow } from './backend/clients';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { Database } from './database.types';

interface CreateRequestInput {
  clientId: string;
  title: string;
  accountingPeriod: string;
  dueDate: string;
  notes?: string;
  reminderFrequency?: 'none' | 'daily' | '3_days' | 'weekly';
  requirements: Array<{
    title: string;
    category: DocumentRequirement['category'];
    description?: string;
  }>;
  isDraft?: boolean;
}

interface AppUser {
  id: string;
  name: string;
  email: string;
  firmName: string;
  role: string;
}

interface ActiveOrganization {
  id: string;
  name: string;
  slug: string;
  role: Database['public']['Enums']['organization_role'];
  settings: Database['public']['Tables']['organizations']['Row']['settings'];
}

interface DocFlowStoreContextType {
  clients: Client[];
  teamMembers: TeamMember[];
  organization: ActiveOrganization | null;
  requests: DocumentRequest[];
  activities: RequestActivity[];
  reminders: ReminderRecord[];
  reminderTemplates: ReminderTemplate[];
  templateAssignments: Record<string, string>;
  notifications: AppNotification[];
  settings: DemoSettings;
  billing: DemoBilling;
  onboarding: Record<string, boolean>;
  toast: ToastNotice | null;
  user: AppUser | null;
  isSidebarCollapsed: boolean;
  isLoaded: boolean;
  createRequest: (input: CreateRequestInput) => DocumentRequest;
  updateRequest: (id: string, updates: Partial<DocumentRequest>) => void;
  deleteRequest: (id: string) => void;
  duplicateRequest: (id: string) => DocumentRequest;
  approveDocument: (requestId: string, docId: string) => void;
  rejectDocument: (requestId: string, docId: string, reason: string) => void;
  requestReplacement: (requestId: string, docId: string, note?: string) => void;
  uploadDocument: (
    requestId: string,
    docId: string,
    fileData: { name: string; size: number; type: string; blobUrl?: string; previewText?: string },
    actor?: 'Client' | 'Accountant'
  ) => void;
  addClient: (clientData: ClientInput) => Promise<Client>;
  updateClient: (id: string, updates: Partial<Client>) => Promise<void>;
  updateClientNotes: (id: string, notes: string) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, firmName: string, password?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateSettings: (settings: DemoSettings) => Promise<void>;
  createTeamInvitation: (email: string, role: TeamMember['role']) => Promise<string>;
  updateTeamMemberRole: (memberId: string, role: TeamMember['role']) => Promise<void>;
  changePassword: (currentPassword: string, nextPassword: string) => Promise<void>;
  resetToDemoData: () => void;
  toggleSidebar: () => void;
  resetDemoData: () => void;
  setReminderStatus: (id: string, status: ReminderStatus) => void;
  simulateReminder: (id: string) => void;
  saveReminderTemplate: (template: ReminderTemplate) => void;
  assignTemplateToRequest: (requestId: string, templateId: string) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  updateBilling: (billing: Partial<DemoBilling>) => void;
  markOnboardingStep: (id: string) => void;
  showToast: (message: string, kind?: ToastKind) => void;
  clearToast: (id: number) => void;
  getRequestById: (id: string) => DocumentRequest | undefined;
  getRequestByToken: (token: string) => DocumentRequest | undefined;
  getClientById: (id: string) => Client | undefined;
  metrics: {
    totalClients: number;
    totalRequests: number;
    pendingRequests: number;
    partiallyCompleteRequests: number;
    completedRequests: number;
    overdueRequests: number;
    documentsAwaitingReview: number;
    overallCompletionRate: number;
    activeRequests: number;
    documentsReceived: number;
    averageCollectionRate: number;
    pendingDocuments: number;
  };
}

const STORAGE_KEY_CLIENTS = 'docflow_v2_clients';
const STORAGE_KEY_REQUESTS = 'docflow_v2_requests';
const STORAGE_KEY_ACTIVITIES = 'docflow_v2_activities';
const STORAGE_KEY_PHASE3 = 'docflow_v3_phase3';

interface PhaseThreeStorage {
  reminders: ReminderRecord[];
  reminderTemplates: ReminderTemplate[];
  templateAssignments: Record<string, string>;
  notifications: AppNotification[];
  settings: DemoSettings;
  billing: DemoBilling;
  onboarding: Record<string, boolean>;
}

const DocFlowStoreContext = createContext<DocFlowStoreContextType | null>(null);

function computeRequestStatus(req: DocumentRequest): RequestStatus {
  if (req.status === 'Draft') return 'Draft';

  const total = req.requirements.length;
  if (total === 0) return 'Pending';

  const approvedCount = req.requirements.filter((r) => r.status === 'approved').length;
  const uploadedCount = req.requirements.filter((r) => r.status === 'uploaded').length;

  if (approvedCount === total) return 'Completed';
  if (approvedCount > 0 || uploadedCount > 0) return 'Partially Complete';

  const now = new Date();
  const due = new Date(req.dueDate + 'T23:59:59');
  if (now > due) return 'Overdue';

  return 'Pending';
}

export function DocFlowProvider({ children }: { children: React.ReactNode }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [requests, setRequests] = useState<DocumentRequest[]>(INITIAL_REQUESTS);
  const [activities, setActivities] = useState<RequestActivity[]>(INITIAL_ACTIVITIES);
  const [reminders, setReminders] = useState<ReminderRecord[]>(INITIAL_REMINDER_RECORDS);
  const [reminderTemplates, setReminderTemplates] = useState<ReminderTemplate[]>(INITIAL_REMINDER_TEMPLATES);
  const [templateAssignments, setTemplateAssignments] = useState<Record<string, string>>({});
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [settings, setSettings] = useState<DemoSettings>(INITIAL_DEMO_SETTINGS);
  const [billing, setBilling] = useState<DemoBilling>(INITIAL_DEMO_BILLING);
  const [onboarding, setOnboarding] = useState<Record<string, boolean>>({
    workspace: true,
    client: false,
    request: INITIAL_REQUESTS.length > 0,
    portal: false,
    reminders: false,
  });
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [organization, setOrganization] = useState<ActiveOrganization | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- Hydrate authenticated browser state. */
  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    const hydrate = async (authUser: SupabaseUser | null) => {
      if (!authUser || !hasSupabaseConfig()) {
        setUser(null);
        setOrganization(null);
        setTeamMembers([]);
        setClients([]);
        setIsLoaded(true);
        return;
      }

      const supabase = createSupabaseBrowserClient();

      const [profileResult, membershipResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', authUser.id).single(),
        supabase
          .from('organization_members')
          .select('organization_id, role')
          .eq('user_id', authUser.id)
          .limit(1)
          .single(),
      ]);

      if (membershipResult.error || !membershipResult.data) {
        setUser({
          id: authUser.id,
          name: profileResult.data?.full_name || authUser.email?.split('@')[0] || 'User',
          email: authUser.email || '',
          firmName: '',
          role: 'viewer',
        });
        setOrganization(null);
        setTeamMembers([]);
        setClients([]);
        setIsLoaded(true);
        return;
      }

      const membership = membershipResult.data;
      const [organizationResult, clientsResult, teamResult] = await Promise.all([
        supabase.from('organizations').select('*').eq('id', membership.organization_id).single(),
        supabase.from('clients').select('*').eq('organization_id', membership.organization_id).order('company'),
        supabase.from('organization_members').select('user_id, role').eq('organization_id', membership.organization_id),
      ]);
      const org = organizationResult.data;

      if (org) {
        setOrganization({
          id: org.id,
          name: org.name,
          slug: org.slug,
          role: membership.role,
          settings: org.settings,
        });
        setSettings((current) => ({
          ...current,
          workspace: { ...current.workspace, firmName: org.name },
        }));
        setOnboarding((current) => ({ ...current, workspace: true }));
      }

      setUser({
        id: authUser.id,
        name: profileResult.data?.full_name || authUser.email?.split('@')[0] || 'User',
        email: authUser.email || '',
        firmName: org?.name || '',
        role: membership.role,
      });
      setClients(clientsResult.data?.map(mapClientRow) ?? []);
      setOnboarding((current) => ({
        ...current,
        client: (clientsResult.data?.length ?? 0) > 0,
      }));

      if (teamResult.data?.length) {
        const profilesResult = await supabase
          .from('profiles')
          .select('id, full_name, email')
          .in('id', teamResult.data.map((member) => member.user_id));
        const profileById = new Map(
          profilesResult.data?.map((profile) => [profile.id, profile]) ?? []
        );
        setTeamMembers(teamResult.data.map((member) => {
          const profile = profileById.get(member.user_id);
          return {
            id: member.user_id,
            name: profile?.full_name || profile?.email || 'Team member',
            email: profile?.email || '',
            role: member.role === 'owner'
              ? 'Owner'
              : member.role === 'admin'
                ? 'Admin'
                : member.role === 'accountant'
                  ? 'Accountant'
                  : 'Viewer',
          };
        }));
      } else {
        setTeamMembers([]);
      }
      setIsLoaded(true);
    };

    if (hasSupabaseConfig()) {
      const supabase = createSupabaseBrowserClient();
      void supabase.auth.getUser().then(({ data }) => {
        if (!cancelled) void hydrate(data.user);
      });
      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!cancelled) void hydrate(session?.user ?? null);
      });
      unsubscribe = () => authListener.subscription.unsubscribe();
    } else {
      setIsLoaded(true);
    }

    try {
      const sr = localStorage.getItem(STORAGE_KEY_REQUESTS);
      const sa = localStorage.getItem(STORAGE_KEY_ACTIVITIES);
      const s3 = localStorage.getItem(STORAGE_KEY_PHASE3);
      if (sr) {
        const parsed: DocumentRequest[] = JSON.parse(sr);
        setRequests(parsed.map((r) => ({ ...r, status: computeRequestStatus(r) })));
      }
      if (sa) setActivities(JSON.parse(sa));
      if (s3) {
        const parsed: PhaseThreeStorage = JSON.parse(s3);
        setReminders(parsed.reminders || INITIAL_REMINDER_RECORDS);
        setReminderTemplates(parsed.reminderTemplates || INITIAL_REMINDER_TEMPLATES);
        setTemplateAssignments(parsed.templateAssignments || {});
        setNotifications(parsed.notifications || INITIAL_NOTIFICATIONS);
        setSettings(parsed.settings || INITIAL_DEMO_SETTINGS);
        setBilling(parsed.billing || INITIAL_DEMO_BILLING);
        setOnboarding((current) => parsed.onboarding || current);
      }
    } catch (e) {
      console.warn('localStorage read error:', e);
    }

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!isLoaded) return;
    try { localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(requests)); } catch {}
  }, [requests, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    try { localStorage.setItem(STORAGE_KEY_ACTIVITIES, JSON.stringify(activities)); } catch {}
  }, [activities, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    const data: PhaseThreeStorage = {
      reminders,
      reminderTemplates,
      templateAssignments,
      notifications,
      settings,
      billing,
      onboarding,
    };
    try { localStorage.setItem(STORAGE_KEY_PHASE3, JSON.stringify(data)); } catch {}
  }, [reminders, reminderTemplates, templateAssignments, notifications, settings, billing, onboarding, isLoaded]);

  const addActivity = (
    reqId: string,
    actor: 'Accountant' | 'Client' | 'System',
    action: string,
    details?: string
  ) => {
    const request = requests.find((item) => item.id === reqId);
    const normalizedAction = action.toLowerCase();
    const newAct: RequestActivity = {
      id: 'act-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      requestId: reqId,
      timestamp: new Date().toISOString(),
      actor,
      action,
      details,
      type: normalizedAction.includes('upload')
        ? 'upload'
        : normalizedAction.includes('approv') || normalizedAction.includes('reject')
          ? 'review'
          : normalizedAction.includes('reminder')
            ? 'reminder'
            : normalizedAction.includes('creat')
              ? 'created'
              : 'status_change',
      clientId: request?.clientId,
      clientCompany: request?.clientCompany,
    };
    setActivities((prev) => [newAct, ...prev]);
  };

  const addNotification = (
    type: AppNotification['type'],
    title: string,
    message: string,
    requestId?: string
  ) => {
    const newNotification: AppNotification = {
      id: `notification-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      requestId,
    };
    setNotifications((prev) => [newNotification, ...prev]);
  };

  const createRequest = (input: CreateRequestInput): DocumentRequest => {
    const client = clients.find((c) => c.id === input.clientId) || clients[0];
    const newId = 'req-' + Date.now();
    const token =
      'tok-' +
      client.company.toLowerCase().replace(/[^a-z0-9]/g, '') +
      '-' +
      Math.random().toString(36).substring(2, 8);

    const requirements: DocumentRequirement[] = input.requirements.map((r, idx) => ({
      id: `doc-${newId}-${idx + 1}`,
      title: r.title,
      category: r.category,
      description: r.description,
      status: 'pending' as DocumentStatus,
    }));

    const newReq: DocumentRequest = {
      id: newId,
      token,
      title: input.title,
      clientId: client.id,
      clientName: client.name,
      clientEmail: client.email,
      clientCompany: client.company,
      accountingPeriod: input.accountingPeriod,
      dueDate: input.dueDate,
      status: input.isDraft ? 'Draft' : 'Pending',
      notes: input.notes,
      reminderFrequency: input.reminderFrequency || 'weekly',
      requirements,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setRequests((prev) => [newReq, ...prev]);
    setOnboarding((prev) => ({ ...prev, request: true }));
    addActivity(
      newId,
      'Accountant',
      input.isDraft ? 'Draft Created' : 'Request Published',
      `Created "${newReq.title}" with ${requirements.length} document requirements.`
    );
    return newReq;
  };

  const updateRequest = (id: string, updates: Partial<DocumentRequest>) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated: DocumentRequest = { ...r, ...updates, updatedAt: new Date().toISOString() };
        updated.status = computeRequestStatus(updated);
        return updated;
      })
    );
  };

  const deleteRequest = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const duplicateRequest = (id: string): DocumentRequest => {
    const original = requests.find((r) => r.id === id);
    if (!original) throw new Error('Request not found');
    const newId = 'req-' + Date.now();
    const token =
      'tok-' +
      original.clientCompany.toLowerCase().replace(/[^a-z0-9]/g, '') +
      '-' +
      Math.random().toString(36).substring(2, 8);

    const duplicated: DocumentRequest = {
      ...original,
      id: newId,
      token,
      title: `${original.title} (Copy)`,
      status: 'Draft',
      requirements: original.requirements.map((r, idx) => ({
        id: `doc-${newId}-${idx + 1}`,
        title: r.title,
        category: r.category,
        description: r.description,
        status: 'pending' as DocumentStatus,
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setRequests((prev) => [duplicated, ...prev]);
    addActivity(newId, 'Accountant', 'Request Duplicated', `Duplicated from "${original.title}"`);
    return duplicated;
  };

  const approveDocument = (requestId: string, docId: string) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updatedReqs = r.requirements.map((d) =>
          d.id !== docId
            ? d
            : { ...d, status: 'approved' as DocumentStatus, rejectionReason: undefined, lastUpdated: new Date().toISOString() }
        );
        const updated: DocumentRequest = { ...r, requirements: updatedReqs, updatedAt: new Date().toISOString() };
        updated.status = computeRequestStatus(updated);
        return updated;
      })
    );
    const req = requests.find((r) => r.id === requestId);
    const doc = req?.requirements.find((d) => d.id === docId);
    addActivity(requestId, 'Accountant', 'Document Approved', `Approved "${doc?.title || 'document'}"`);
    if (req && doc) {
      const requestCompleted = req.requirements.every((item) => item.id === docId || item.status === 'approved');
      addNotification(
        requestCompleted ? 'Request completed' : 'Document approved',
        requestCompleted ? 'Request completed' : 'Document approved',
        requestCompleted
          ? `${req.clientCompany} has completed all requested documents.`
          : `${doc.title} for ${req.clientCompany} was approved.`,
        requestId
      );
    }
  };

  const rejectDocument = (requestId: string, docId: string, reason: string) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updatedReqs = r.requirements.map((d) =>
          d.id !== docId
            ? d
            : { ...d, status: 'rejected' as DocumentStatus, rejectionReason: reason, lastUpdated: new Date().toISOString() }
        );
        const updated: DocumentRequest = { ...r, requirements: updatedReqs, updatedAt: new Date().toISOString() };
        updated.status = computeRequestStatus(updated);
        return updated;
      })
    );
    const req = requests.find((r) => r.id === requestId);
    const doc = req?.requirements.find((d) => d.id === docId);
    addActivity(requestId, 'Accountant', 'Document Rejected', `Rejected "${doc?.title || 'document'}": ${reason}`);
    if (req && doc) {
      addNotification('Document rejected', 'Document needs an update', `${doc.title} for ${req.clientCompany} was rejected.`, requestId);
    }
  };

  const requestReplacement = (requestId: string, docId: string, note?: string) => {
    rejectDocument(requestId, docId, note || 'Replacement document requested by accountant.');
  };

  const uploadDocument = (
    requestId: string,
    docId: string,
    fileData: { name: string; size: number; type: string; blobUrl?: string; previewText?: string },
    actor: 'Client' | 'Accountant' = 'Client'
  ) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updatedReqs = r.requirements.map((d) =>
          d.id !== docId
            ? d
            : {
                ...d,
                status: 'uploaded' as DocumentStatus,
                rejectionReason: undefined,
                lastUpdated: new Date().toISOString(),
                file: {
                  id: 'file-' + Date.now(),
                  name: fileData.name,
                  size: fileData.size,
                  type: fileData.type,
                  blobUrl: fileData.blobUrl,
                  previewText: fileData.previewText || `Demo file: ${fileData.name}`,
                  uploadedAt: new Date().toISOString(),
                },
              }
        );
        const updated: DocumentRequest = { ...r, requirements: updatedReqs, updatedAt: new Date().toISOString() };
        updated.status = computeRequestStatus(updated);
        return updated;
      })
    );
    const req = requests.find((r) => r.id === requestId);
    const doc = req?.requirements.find((d) => d.id === docId);
    addActivity(
      requestId,
      actor,
      'Uploaded Document',
      `${actor} uploaded "${fileData.name}" for "${doc?.title || 'requirement'}"`
    );
    if (req && doc) {
      addNotification('Document uploaded', 'New document uploaded', `${req.clientName} uploaded ${fileData.name}.`, requestId);
    }
  };

  const addClient = async (clientData: ClientInput): Promise<Client> => {
    if (!organization) throw new Error('Create or join a workspace before adding clients.');
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from('clients')
      .insert(mapClientInput(clientData, organization.id))
      .select('*')
      .single();
    if (error) throw error;
    const created = mapClientRow(data);
    setClients((prev) => [...prev, created].sort((a, b) => a.company.localeCompare(b.company)));
    setOnboarding((prev) => ({ ...prev, client: true }));
    setToast({ id: Date.now(), message: 'Client saved to your workspace.', kind: 'success' });
    return created;
  };

  const updateClient = async (id: string, updates: Partial<Client>): Promise<void> => {
    if (!organization) throw new Error('Create or join a workspace first.');
    const supabase = createSupabaseBrowserClient();
    const definedUpdate: Database['public']['Tables']['clients']['Update'] = {};
    if (updates.name !== undefined) definedUpdate.name = updates.name;
    if (updates.company !== undefined) definedUpdate.company = updates.company;
    if (updates.email !== undefined) definedUpdate.email = updates.email.trim().toLowerCase();
    if (updates.phone !== undefined) definedUpdate.phone = updates.phone;
    if (updates.businessType !== undefined) definedUpdate.business_type = updates.businessType;
    if (updates.industry !== undefined) definedUpdate.industry = updates.industry;
    if (updates.taxId !== undefined || updates.vatNumber !== undefined) {
      definedUpdate.tax_id = updates.taxId ?? updates.vatNumber ?? null;
    }
    if (updates.status !== undefined) definedUpdate.status = updates.status;
    if (updates.accountingPeriod !== undefined || updates.currentPeriod !== undefined) {
      definedUpdate.accounting_period = updates.accountingPeriod ?? updates.currentPeriod ?? null;
    }
    if (updates.fiscalYearEnd !== undefined || updates.financialYearEnd !== undefined) {
      definedUpdate.fiscal_year_end = updates.fiscalYearEnd ?? updates.financialYearEnd ?? null;
    }
    if (updates.notes !== undefined) definedUpdate.notes = updates.notes;
    const { data, error } = await supabase
      .from('clients')
      .update(definedUpdate)
      .eq('id', id)
      .eq('organization_id', organization.id)
      .select('*')
      .single();
    if (error) throw error;
    const updated = mapClientRow(data);
    setClients((prev) => prev.map((client) => client.id === id ? updated : client));
    setToast({ id: Date.now(), message: 'Client updated.', kind: 'success' });
  };

  const updateClientNotes = async (id: string, notes: string): Promise<void> => {
    if (!organization) throw new Error('Create or join a workspace first.');
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from('clients')
      .update({ notes })
      .eq('id', id)
      .eq('organization_id', organization.id);
    if (error) throw error;
    setClients((prev) => prev.map((client) => client.id === id ? { ...client, notes } : client));
  };

  const deleteClient = async (id: string): Promise<void> => {
    if (!organization) throw new Error('Create or join a workspace first.');
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id)
      .eq('organization_id', organization.id);
    if (error) throw error;
    setClients((prev) => prev.filter((client) => client.id !== id));
    setToast({ id: Date.now(), message: 'Client deleted from your workspace.', kind: 'success' });
  };

  const login = async (email: string, password: string): Promise<void> => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;
  };

  const signup = async (
    name: string,
    email: string,
    firmName: string,
    password = ''
  ): Promise<void> => {
    if (password.length < 8) throw new Error('Password must be at least 8 characters.');
    const supabase = createSupabaseBrowserClient();
    const normalizedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: name.trim(),
          firm_name: firmName.trim(),
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) throw error;
    if (!data.session) {
      setToast({
        id: Date.now(),
        message: 'Check your email to verify your account before signing in.',
        kind: 'info',
      });
      return;
    }

    const baseSlug = firmName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${baseSlug}-${data.user?.id.slice(0, 8) ?? Date.now().toString(36)}`;
    const { error: organizationError } = await supabase.rpc('create_organization', {
      org_name: firmName.trim(),
      org_slug: slug,
    });
    if (organizationError) throw organizationError;
  };

  const logout = async (): Promise<void> => {
    if (hasSupabaseConfig()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    }
    setUser(null);
    setOrganization(null);
    setTeamMembers([]);
    setClients([]);
  };
  const toggleSidebar = () => setIsSidebarCollapsed((current) => !current);

  const resetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_CLIENTS);
      localStorage.removeItem(STORAGE_KEY_REQUESTS);
      localStorage.removeItem(STORAGE_KEY_ACTIVITIES);
      localStorage.removeItem(STORAGE_KEY_PHASE3);
    } catch {}
    setRequests(INITIAL_REQUESTS);
    setActivities(INITIAL_ACTIVITIES);
    setReminders(INITIAL_REMINDER_RECORDS);
    setReminderTemplates(INITIAL_REMINDER_TEMPLATES);
    setTemplateAssignments({});
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(INITIAL_DEMO_SETTINGS);
    setBilling(INITIAL_DEMO_BILLING);
    setOnboarding({
      workspace: true,
      client: clients.length > 0,
      request: INITIAL_REQUESTS.length > 0,
      portal: false,
      reminders: false,
    });
    setToast({ id: Date.now(), message: 'Demo data has been reset.', kind: 'success' });
  };

  const setReminderStatus = (id: string, status: ReminderStatus) => {
    const eventTime = new Date().toISOString();
    setReminders((prev) => {
      const selected = prev.find((reminder) => reminder.id === id);
      if (!selected) return prev;
      return prev.map((reminder) => reminder.requestId !== selected.requestId ? reminder : {
        ...reminder,
        status,
        history: [{
          id: `rem-hist-${Date.now()}-${reminder.id}`,
          timestamp: eventTime,
          event: status,
          detail: status === 'Paused'
            ? 'Sequence paused in demo mode.'
            : status === 'Scheduled'
              ? 'Sequence resumed in demo mode.'
              : 'Reminder cancelled in demo mode.',
        }, ...reminder.history],
      });
    });
  };

  const simulateReminder = (id: string) => {
    const eventTime = new Date().toISOString();
    setReminders((prev) => {
      const current = prev.find((reminder) => reminder.id === id || reminder.requestId === id);
      if (current) {
        return prev.map((reminder) => reminder.id !== current.id ? reminder : {
          ...reminder,
          status: 'Simulated Sent',
          history: [{
            id: `rem-hist-${Date.now()}`,
            timestamp: eventTime,
            event: 'Simulated Sent',
            detail: 'Reminder simulated in the frontend demo. No email was sent.',
          }, ...reminder.history],
        });
      }
      const request = requests.find((item) => item.id === id);
      if (!request) return prev;
      return [{
        id: `rem-${Date.now()}`,
        requestId: request.id,
        clientName: request.clientName,
        companyName: request.clientCompany,
        requestTitle: request.title,
        reminderType: 'Simulated reminder',
        scheduledAt: eventTime,
        status: 'Simulated Sent',
        history: [{
          id: `rem-hist-${Date.now()}`,
          timestamp: eventTime,
          event: 'Simulated Sent',
          detail: 'Reminder simulated in the frontend demo. No email was sent.',
        }],
      }, ...prev];
    });
    setToast({ id: Date.now(), message: 'Reminder simulated — no email was sent.', kind: 'success' });
  };

  const saveReminderTemplate = (template: ReminderTemplate) => {
    setReminderTemplates((prev) => {
      const exists = prev.some((item) => item.id === template.id);
      return exists
        ? prev.map((item) => item.id === template.id ? template : item)
        : [...prev, template];
    });
    setToast({ id: Date.now(), message: 'Reminder template saved in this demo.', kind: 'success' });
  };

  const assignTemplateToRequest = (requestId: string, templateId: string) => {
    setTemplateAssignments((prev) => ({ ...prev, [requestId]: templateId }));
    setToast({ id: Date.now(), message: 'Template assignment updated.', kind: 'success' });
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((notification) =>
      notification.id === id ? { ...notification, read: true } : notification
    ));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((notification) => ({ ...notification, read: true })));
  };

  const updateSettings = async (nextSettings: DemoSettings): Promise<void> => {
    const supabase = createSupabaseBrowserClient();
    if (organization) {
      const { error } = await supabase
        .from('organizations')
        .update({
          name: nextSettings.workspace.firmName,
          settings: nextSettings as unknown as Database['public']['Tables']['organizations']['Update']['settings'],
        })
        .eq('id', organization.id);
      if (error) throw error;
      setOrganization((current) => current ? { ...current, name: nextSettings.workspace.firmName } : current);

      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: nextSettings.profile.name,
          avatar_url: nextSettings.profile.avatar || null,
        })
        .eq('id', user?.id ?? '');
      if (profileError) throw profileError;
    }
    setSettings(nextSettings);
    setUser((current) => current ? {
      ...current,
      name: nextSettings.profile.name,
      email: nextSettings.profile.email,
      firmName: nextSettings.workspace.firmName,
    } : current);
    setToast({ id: Date.now(), message: 'Settings saved to your workspace.', kind: 'success' });
  };

  const createTeamInvitation = async (
    email: string,
    role: TeamMember['role']
  ): Promise<string> => {
    if (!organization) throw new Error('Create or join a workspace first.');
    if (!['Admin', 'Accountant', 'Viewer'].includes(role)) {
      throw new Error('Invalid staff role.');
    }
    const rawToken = crypto.randomUUID();
    const supabase = createSupabaseBrowserClient();
    const normalizedRole = role.toLowerCase() as 'admin' | 'accountant' | 'viewer';
    const { data, error } = await supabase.rpc('create_org_invitation', {
      target_org: organization.id,
      invite_email: email.trim().toLowerCase(),
      invite_role: normalizedRole,
      raw_token: rawToken,
    });
    if (error) throw error;
    if (!data?.length) throw new Error('Invitation could not be created.');
    return rawToken;
  };

  const updateTeamMemberRole = async (
    memberId: string,
    role: TeamMember['role']
  ): Promise<void> => {
    if (!organization) throw new Error('Create or join a workspace first.');
    if (role === 'Owner') throw new Error('Ownership cannot be assigned here.');
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.rpc('update_org_member_role', {
      target_org: organization.id,
      target_user: memberId,
      target_role: role.toLowerCase() as 'admin' | 'accountant' | 'viewer',
    });
    if (error) throw error;
    setTeamMembers((current) => current.map((member) =>
      member.id === memberId ? { ...member, role } : member
    ));
  };

  const changePassword = async (
    currentPassword: string,
    nextPassword: string
  ): Promise<void> => {
    if (nextPassword.length < 8) throw new Error('Use at least 8 characters.');
    const supabase = createSupabaseBrowserClient();
    if (user?.email) {
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (reauthError) throw reauthError;
    }
    const { error } = await supabase.auth.updateUser({ password: nextPassword });
    if (error) throw error;
  };

  const updateBilling = (updates: Partial<DemoBilling>) => {
    setBilling((prev) => ({ ...prev, ...updates }));
    setToast({
      id: Date.now(),
      message: updates.cancelled
        ? 'Subscription cancellation saved in demo mode. No payment action was taken.'
        : 'Billing preferences updated in demo mode. No charge was made.',
      kind: 'success',
    });
  };

  const markOnboardingStep = (id: string) => {
    setOnboarding((prev) => ({ ...prev, [id]: true }));
  };

  const showToast = (message: string, kind: ToastKind = 'info') => {
    setToast({ id: Date.now(), message, kind });
  };

  const clearToast = useCallback((id: number) => {
    setToast((current) => current?.id === id ? null : current);
  }, []);

  const getRequestById = (id: string) => requests.find((r) => r.id === id);
  const getRequestByToken = (token: string) => requests.find((r) => r.token === token);
  const getClientById = (id: string) => clients.find((c) => c.id === id);

  const metrics = useMemo(() => {
    const totalClients = clients.length;
    const totalRequests = requests.length;
    const pendingRequests = requests.filter((r) => r.status === 'Pending').length;
    const partiallyCompleteRequests = requests.filter((r) => r.status === 'Partially Complete').length;
    const completedRequests = requests.filter((r) => r.status === 'Completed').length;
    const overdueRequests = requests.filter((r) => r.status === 'Overdue').length;

    let awaitingReview = 0;
    let totalReq = 0;
    let approvedReq = 0;

    requests.forEach((r) =>
      r.requirements.forEach((d) => {
        totalReq++;
        if (d.status === 'uploaded') awaitingReview++;
        if (d.status === 'approved') approvedReq++;
      })
    );

    return {
      totalClients,
      totalRequests,
      pendingRequests,
      partiallyCompleteRequests,
      completedRequests,
      overdueRequests,
      documentsAwaitingReview: awaitingReview,
      overallCompletionRate: totalReq > 0 ? Math.round((approvedReq / totalReq) * 100) : 0,
      activeRequests: requests.filter((request) => request.status !== 'Draft' && request.status !== 'Completed').length,
      documentsReceived: requests.reduce((total, request) => total + request.requirements.filter((document) => document.status === 'uploaded' || document.status === 'approved').length, 0),
      averageCollectionRate: totalReq > 0 ? Math.round((approvedReq / totalReq) * 100) : 0,
      pendingDocuments: requests.reduce((total, request) => total + request.requirements.filter((document) => document.status === 'pending' || document.status === 'rejected').length, 0),
    };
  }, [clients, requests]);

  return (
    <DocFlowStoreContext.Provider
      value={{
        clients,
        teamMembers,
        organization,
        requests,
        activities,
        reminders,
        reminderTemplates,
        templateAssignments,
        notifications,
        settings,
        billing,
        onboarding,
        toast,
        user,
        isSidebarCollapsed,
        isLoaded,
        createRequest,
        updateRequest,
        deleteRequest,
        duplicateRequest,
        approveDocument,
        rejectDocument,
        requestReplacement,
        uploadDocument,
        addClient,
        updateClient,
        updateClientNotes,
        deleteClient,
        login,
        signup,
        logout,
        resetToDemoData: resetDemoData,
        toggleSidebar,
        resetDemoData,
        setReminderStatus,
        simulateReminder,
        saveReminderTemplate,
        assignTemplateToRequest,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        updateSettings,
        createTeamInvitation,
        updateTeamMemberRole,
        changePassword,
        updateBilling,
        markOnboardingStep,
        showToast,
        clearToast,
        getRequestById,
        getRequestByToken,
        getClientById,
        metrics,
      }}
    >
      {children}
    </DocFlowStoreContext.Provider>
  );
}

export function useDocFlowStore() {
  const context = useContext(DocFlowStoreContext);
  if (!context) {
    throw new Error('useDocFlowStore must be used within a DocFlowProvider');
  }
  return context;
}
