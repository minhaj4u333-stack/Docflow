'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Client, 
  ActivityItem, 
  NotificationItem, 
  KPIMetrics, 
  UserProfile, 
  MonthlyDocumentItem 
} from './types';
import { 
  INITIAL_CLIENTS, 
  INITIAL_ACTIVITIES, 
  INITIAL_NOTIFICATIONS, 
  CURRENT_USER 
} from './mock-data';

interface CreateClientInput {
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: Client['industry'];
  businessType: Client['businessType'];
  taxId: string;
  status: Client['status'];
  accountingPeriod: string;
  fiscalYearEnd: string;
  notes?: string;
}

interface DocFlowContextType {
  clients: Client[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  user: UserProfile | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  metrics: KPIMetrics;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  // Client CRUD
  addClient: (data: CreateClientInput) => Client;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  getClientById: (id: string) => Client | undefined;
  updateClientNotes: (id: string, notes: string) => void;
  // Notifications
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  // Auth mock
  login: (email?: string, password?: string) => boolean;
  signup: (name: string, email: string, firmName: string) => boolean;
  logout: () => void;
  // Reset demo
  resetToDemoData: () => void;
}

const STORAGE_KEYS = {
  CLIENTS: 'docflow_clients_v3',
  ACTIVITIES: 'docflow_activities_v3',
  NOTIFICATIONS: 'docflow_notifications_v3',
  AUTH: 'docflow_auth_v3',
  SIDEBAR: 'docflow_sidebar_collapsed',
};

const DocFlowContext = createContext<DocFlowContextType | null>(null);

export function DocFlowProvider({ children }: { children: React.ReactNode }) {
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [user, setUser] = useState<UserProfile | null>(CURRENT_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const storedClients = localStorage.getItem(STORAGE_KEYS.CLIENTS);
      const storedActivities = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
      const storedNotifications = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      const storedAuth = localStorage.getItem(STORAGE_KEYS.AUTH);
      const storedSidebar = localStorage.getItem(STORAGE_KEYS.SIDEBAR);

      if (storedClients) {
        setClients(JSON.parse(storedClients));
      }
      if (storedActivities) {
        setActivities(JSON.parse(storedActivities));
      }
      if (storedNotifications) {
        setNotifications(JSON.parse(storedNotifications));
      }
      if (storedAuth !== null) {
        const isAuth = JSON.parse(storedAuth);
        setIsAuthenticated(isAuth);
        if (!isAuth) setUser(null);
      }
      if (storedSidebar !== null) {
        setIsSidebarCollapsed(JSON.parse(storedSidebar));
      }
    } catch (e) {
      console.warn('Failed to load DocFlow state from localStorage:', e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Save clients to localStorage on change
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
    } catch (e) {
      console.error('Failed to save clients:', e);
    }
  }, [clients, isHydrated]);

  // Save activities to localStorage on change
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
    } catch (e) {
      console.error('Failed to save activities:', e);
    }
  }, [activities, isHydrated]);

  // Save notifications to localStorage on change
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    } catch (e) {
      console.error('Failed to save notifications:', e);
    }
  }, [notifications, isHydrated]);

  // Toggle sidebar
  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.SIDEBAR, JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  }, []);

  // Compute metrics dynamically from current clients
  const metrics = useMemo<KPIMetrics>(() => {
    const totalClients = clients.length;
    let totalReq = 0;
    let totalRec = 0;
    let overdueCount = 0;
    let activeReqCount = 0;

    clients.forEach((c) => {
      totalReq += c.documentsRequired;
      totalRec += c.documentsReceived;
      if (c.status === 'Active' || c.status === 'Pending' || c.status === 'Review Needed') {
        activeReqCount++;
      }
      const hasOverdue = c.monthlyDocuments.some((d) => d.status === 'overdue');
      if (hasOverdue) {
        overdueCount++;
      }
    });

    const pendingDocs = Math.max(0, totalReq - totalRec);
    const avgRate = totalReq > 0 ? Math.round((totalRec / totalReq) * 100) : 0;

    return {
      totalClients,
      activeRequests: activeReqCount,
      documentsReceived: totalRec,
      pendingDocuments: pendingDocs,
      overdueRequests: overdueCount,
      averageCollectionRate: avgRate,
    };
  }, [clients]);

  // Client CRUD
  const addClient = useCallback((data: CreateClientInput): Client => {
    const newId = `cli-${Date.now().toString().slice(-4)}`;
    
    // Default initial monthly documents to track
    const defaultMonthlyDocs: MonthlyDocumentItem[] = [
      {
        id: `doc-${newId}-1`,
        name: 'Operating Account Bank Statement',
        category: 'Bank Statements',
        status: 'pending',
        dueDate: '2026-12-08',
      },
      {
        id: `doc-${newId}-2`,
        name: 'Sales Receipts & Customer Invoices',
        category: 'Sales Invoices',
        status: 'pending',
        dueDate: '2026-12-08',
      },
      {
        id: `doc-${newId}-3`,
        name: 'Monthly Payroll Register',
        category: 'Payroll Records',
        status: 'pending',
        dueDate: '2026-12-08',
      },
      {
        id: `doc-${newId}-4`,
        name: 'Vendor & Expense Invoices',
        category: 'Expense Receipts',
        status: 'pending',
        dueDate: '2026-12-08',
      },
    ];

    const newClient: Client = {
      id: newId,
      name: data.name.trim(),
      company: data.company.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      industry: data.industry,
      businessType: data.businessType,
      taxId: data.taxId.trim() || 'XX-XXX0000',
      status: data.status,
      assignedAccountant: 'Sarah Jenkins, CPA',
      accountingPeriod: data.accountingPeriod || 'November 2026',
      fiscalYearEnd: data.fiscalYearEnd || 'Dec 31',
      progress: 0,
      documentsRequired: 4,
      documentsReceived: 0,
      outstandingDocuments: [
        'Operating Account Bank Statement',
        'Sales Receipts & Customer Invoices',
        'Monthly Payroll Register',
        'Vendor & Expense Invoices',
      ],
      lastActivity: new Date().toISOString(),
      notes: data.notes || '',
      monthlyDocuments: defaultMonthlyDocs,
    };

    setClients((prev) => [newClient, ...prev]);

    // Record activity
    const newActivity: ActivityItem = {
      id: `act-${Date.now()}`,
      clientId: newClient.id,
      clientName: newClient.name,
      clientCompany: newClient.company,
      action: 'Client onboarding profile created',
      timestamp: new Date().toISOString(),
      type: 'created',
      details: `New ${newClient.industry} client added by Sarah Jenkins, CPA`,
    };
    setActivities((prev) => [newActivity, ...prev]);

    return newClient;
  }, []);

  const updateClient = useCallback((id: string, updates: Partial<Client>) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const updated = { ...c, ...updates, lastActivity: new Date().toISOString() };
          return updated;
        }
        return c;
      })
    );

    // Record activity if status changed
    if (updates.status) {
      const client = clients.find((c) => c.id === id);
      if (client) {
        const newAct: ActivityItem = {
          id: `act-${Date.now()}`,
          clientId: id,
          clientName: client.name,
          clientCompany: client.company,
          action: `Client status updated to ${updates.status}`,
          timestamp: new Date().toISOString(),
          type: 'status_change',
          details: `Status changed from ${client.status} to ${updates.status}`,
        };
        setActivities((prev) => [newAct, ...prev]);
      }
    }
  }, [clients]);

  const deleteClient = useCallback((id: string) => {
    const target = clients.find((c) => c.id === id);
    setClients((prev) => prev.filter((c) => c.id !== id));

    if (target) {
      const newAct: ActivityItem = {
        id: `act-${Date.now()}`,
        clientId: id,
        clientName: target.name,
        clientCompany: target.company,
        action: `Client record deleted`,
        timestamp: new Date().toISOString(),
        type: 'status_change',
        details: `${target.company} removed from active firm portfolio`,
      };
      setActivities((prev) => [newAct, ...prev]);
    }
  }, [clients]);

  const getClientById = useCallback(
    (id: string) => clients.find((c) => c.id === id),
    [clients]
  );

  const updateClientNotes = useCallback((id: string, notes: string) => {
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, notes, lastActivity: new Date().toISOString() } : c))
    );
  }, []);

  // Notifications
  const markNotificationAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // Auth mock
  const login = useCallback((email?: string) => {
    setIsAuthenticated(true);
    setUser({
      ...CURRENT_USER,
      email: email || CURRENT_USER.email,
    });
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(true));
    } catch (e) {
      console.error(e);
    }
    return true;
  }, []);

  const signup = useCallback((name: string, email: string, firmName: string) => {
    setIsAuthenticated(true);
    setUser({
      id: `usr-${Date.now()}`,
      name: name || 'Demo Accountant',
      email: email || 'demo@docflow.io',
      role: 'Principal Accountant',
      firmName: firmName || 'Apex Accounting Partners',
    });
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(true));
    } catch (e) {
      console.error(e);
    }
    return true;
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setUser(null);
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(false));
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Reset demo
  const resetToDemoData = useCallback(() => {
    setClients(INITIAL_CLIENTS);
    setActivities(INITIAL_ACTIVITIES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setUser(CURRENT_USER);
    setIsAuthenticated(true);
    try {
      localStorage.removeItem(STORAGE_KEYS.CLIENTS);
      localStorage.removeItem(STORAGE_KEYS.ACTIVITIES);
      localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
      localStorage.removeItem(STORAGE_KEYS.AUTH);
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(true));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const value = {
    clients,
    activities,
    notifications,
    user,
    isAuthenticated,
    isHydrated,
    metrics,
    isSidebarCollapsed,
    toggleSidebar,
    addClient,
    updateClient,
    deleteClient,
    getClientById,
    updateClientNotes,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    login,
    signup,
    logout,
    resetToDemoData,
  };

  return (
    <DocFlowContext.Provider value={value}>
      {children}
    </DocFlowContext.Provider>
  );
}

export function useDocFlowStore() {
  const context = useContext(DocFlowContext);
  if (!context) {
    throw new Error('useDocFlowStore must be used within a DocFlowProvider');
  }
  return context;
}
