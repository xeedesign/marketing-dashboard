import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_COMPANIES,
  INITIAL_INDUSTRIES,
  INITIAL_LEADS,
  INITIAL_LINKS,
  INITIAL_LINK_LOGS,
  INITIAL_WHATSAPP_LOGS,
} from '../data/initialData';
import { slugify } from '../utils/color';
import { apiRequest } from '../services/api';

const STORAGE_KEY = 'xeedesign_marketing_dashboard_live_v2';
const AUTH_USERS_KEY = 'xeedesign_admin_users_v1';
const AUTH_SESSION_KEY = 'xeedesign_admin_session_v1';

const DashboardContext = createContext(null);

export function buildClientUrl(slug) {
  if (typeof window === 'undefined') return `#c/${slug}`;
  return `${window.location.origin}${window.location.pathname}#c/${slug}`;
}

export const DEFAULT_SERVICES = {
  logo: false,
  brandGuidelines: false,
  website: false,
  emailHosting: { enabled: false, provider: 'GSuite' },
  companyProfile: false,
  video: false,
  seo: false,
  emailSignature: false,
  aiSearch: false,
  software: false,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        industries: parsed.industries || INITIAL_INDUSTRIES,
        companies: parsed.companies || INITIAL_COMPANIES,
        leads: parsed.leads || INITIAL_LEADS,
        links: parsed.links || INITIAL_LINKS,
        linkLogs: parsed.linkLogs || INITIAL_LINK_LOGS,
        whatsappLogs: parsed.whatsappLogs || INITIAL_WHATSAPP_LOGS,
        notifications: parsed.notifications || [],
        teamMembers: parsed.teamMembers || [
          { id: 'tm-1', name: 'Tanush S.', role: 'Admin', email: 'admin@xeedesign.com' },
        ],
        aiApiKey: parsed.aiApiKey || '',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    industries: INITIAL_INDUSTRIES,
    companies: INITIAL_COMPANIES,
    leads: INITIAL_LEADS,
    links: INITIAL_LINKS,
    linkLogs: INITIAL_LINK_LOGS,
    whatsappLogs: INITIAL_WHATSAPP_LOGS,
    notifications: [],
    teamMembers: [
      { id: 'tm-1', name: 'Tanush S.', role: 'Admin', email: 'admin@xeedesign.com' },
    ],
    aiApiKey: '',
  };
}

const DEFAULT_ADMIN_USERS = [
  {
    id: 'user-admin-1',
    name: 'Xeedesign Admin',
    email: 'admin@xeedesign.com',
    password: 'xeedesign123',
    role: 'Admin',
    createdAt: '2026-11-30',
  },
];

function loadUsers() {
  try {
    const raw = localStorage.getItem(AUTH_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const hasDefault = parsed.some((u) => u.email === 'admin@xeedesign.com');
        return hasDefault ? parsed : [...DEFAULT_ADMIN_USERS, ...parsed];
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_ADMIN_USERS;
}

function loadSession() {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return null;
}

export function DashboardProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [users, setUsers] = useState(loadUsers);
  const [currentUser, setCurrentUser] = useState(loadSession);
  const [backendConnected, setBackendConnected] = useState(false);

  // Sync with MongoDB backend on startup if available
  useEffect(() => {
    let active = true;
    apiRequest('/api/health')
      .then((health) => {
        if (!active || health.mongoState !== 'connected') return;
        setBackendConnected(true);
        return apiRequest('/api/bootstrap').then((data) => {
          if (!active || !data) return;
          setState((prev) => ({
            ...prev,
            industries: data.industries?.length ? data.industries : prev.industries,
            teamMembers: data.teamMembers?.length ? data.teamMembers : prev.teamMembers,
            aiApiKey: data.aiApiKey ?? prev.aiApiKey,
            companies: data.companies || [],
            leads: data.leads || [],
            links: data.links || [],
            linkLogs: data.linkLogs || [],
            whatsappLogs: data.whatsappLogs || [],
            notifications: data.notifications || [],
          }));
        });
      })
      .catch(() => {
        if (active) setBackendConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
    } catch {
      // ignore
    }
  }, [users]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentUser]);

  const registerAdmin = ({ name, email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Email and password are required.' };
    }
    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      name: (name || 'Xeedesign Admin').trim(),
      email: cleanEmail,
      password,
      role: 'Admin',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setUsers((prev) => [...prev, newUser]);
    const session = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
    setCurrentUser(session);
    return { ok: true, user: session };
  };

  const loginAdmin = ({ email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();
    const allUsers = users.some((u) => u.email === 'admin@xeedesign.com')
      ? users
      : [...DEFAULT_ADMIN_USERS, ...users];
    const found = allUsers.find(
      (u) => u.email === cleanEmail && u.password === cleanPassword
    );
    if (!found) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    const session = { id: found.id, name: found.name, email: found.email, role: found.role };
    setCurrentUser(session);
    return { ok: true, user: session };
  };

  const logoutAdmin = () => {
    setCurrentUser(null);
  };

  const addNotification = (title, detail, color = '#EC4899') => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          title,
          detail,
          color,
          read: false,
          timestamp: now,
        },
        ...(prev.notifications || []),
      ].slice(0, 40),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: (prev.notifications || []).map((n) => ({ ...n, read: true })),
    }));
  };

  const addTeamMember = ({ name, role, email }) => {
    if (!name?.trim()) return;
    setState((prev) => ({
      ...prev,
      teamMembers: [
        ...(prev.teamMembers || []),
        {
          id: `tm-${Date.now()}`,
          name: name.trim(),
          role: role || 'Account Manager',
          email: email || '',
        },
      ],
    }));
  };

  const removeTeamMember = (id) => {
    setState((prev) => ({
      ...prev,
      teamMembers: (prev.teamMembers || []).filter((m) => m.id !== id),
    }));
  };

  const setAiApiKey = (key) => {
    setState((prev) => ({ ...prev, aiApiKey: key.trim() }));
  };

  const addIndustry = (name) => {
    const clean = (name || '').trim();
    if (!clean) return;
    setState((prev) => {
      if (prev.industries.some((i) => i.toLowerCase() === clean.toLowerCase())) return prev;
      return { ...prev, industries: [...prev.industries, clean] };
    });
  };

  const removeIndustry = (name) => {
    setState((prev) => ({
      ...prev,
      industries: prev.industries.filter((i) => i !== name),
    }));
  };

  const addCompany = (input, autoCreateLink = true) => {
    const id = `comp-${Date.now()}`;
    const baseSlug = slugify(input.name);
    const existingSlugs = new Set(state.companies.map((c) => c.slug));
    let slug = baseSlug;
    let suffix = 2;
    while (existingSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const newCompany = {
      id,
      name: input.name.trim(),
      slug,
      status: input.status || 'New Enquiry',
      lastReportSent: input.lastReportSent || null,
      monthlyAutoSend: Boolean(input.monthlyAutoSend),
      portalPin: input.portalPin || '',
      hasWebsite:
        input.hasWebsite !== undefined ? Boolean(input.hasWebsite) : Boolean(input.websiteUrl),
      currentMarketingBy: input.currentMarketingBy || 'Other Agency',
      brandColor: input.brandColor || '#EC4899',
      logoUrl: input.logoUrl || '',
      websiteUrl: input.websiteUrl || '',
      industry: input.industry || state.industries[0] || 'General Business',
      contactName: input.contactName || 'Client Contact',
      contactPhone: input.contactPhone || '',
      contactEmail: input.contactEmail || '',
      address: input.address || '',
      contacts: Array.isArray(input.contacts) ? input.contacts : [],
      requirements: input.requirements || '',
      team: input.team?.length ? input.team : [currentUser?.name || 'Xeedesign Team'],
      assets: input.assets?.length ? input.assets : [],
      services: input.services || { ...DEFAULT_SERVICES },
      jobs: Array.isArray(input.jobs) ? input.jobs : [],
      subscriptions: Array.isArray(input.subscriptions) ? input.subscriptions : [],
      scores: {
        seo: input.seo !== undefined && input.seo !== '' ? Number(input.seo) : null,
        aeo: input.aeo !== undefined && input.aeo !== '' ? Number(input.aeo) : null,
        aiVisibility:
          input.aiVisibility !== undefined && input.aiVisibility !== ''
            ? Number(input.aiVisibility)
            : null,
      },
      auditIssues: Array.isArray(input.auditIssues) ? input.auditIssues : [],
      fixPlan: Array.isArray(input.fixPlan) ? input.fixPlan : [],
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const newLink = autoCreateLink
      ? {
          id: `link-${Date.now()}`,
          companyId: id,
          slug,
          label: `${newCompany.name} Brand Portal`,
          clicks: 0,
          uniqueVisitors: 0,
          active: true,
          createdAt: new Date().toISOString().slice(0, 10),
        }
      : null;

    setState((prev) => ({
      ...prev,
      companies: [newCompany, ...prev.companies],
      links: newLink ? [newLink, ...prev.links] : prev.links,
    }));

    if (backendConnected) {
      apiRequest('/api/companies', {
        method: 'POST',
        body: JSON.stringify({ company: newCompany, link: newLink }),
      }).catch(() => {});
    }

    return { company: newCompany, link: newLink };
  };

  const updateCompany = (id, patch) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    if (backendConnected) {
      apiRequest(`/api/companies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      }).catch(() => {});
    }
  };

  const deleteCompany = (id) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.filter((c) => c.id !== id),
      links: prev.links.filter((l) => l.companyId !== id),
      leads: prev.leads.filter((l) => l.companyId !== id),
      linkLogs: prev.linkLogs.filter((l) => l.companyId !== id),
      whatsappLogs: prev.whatsappLogs.filter((w) => w.companyId !== id),
    }));
    if (backendConnected) {
      apiRequest(`/api/companies/${id}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  const addCompanyJob = (companyId, job) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) =>
        c.id === companyId
          ? {
              ...c,
              jobs: [
                {
                  id: `job-${Date.now()}`,
                  title: job.title.trim(),
                  category: job.category || 'Website',
                  assignee: job.assignee || '',
                  status: job.status || 'In Progress',
                  approvalStatus: job.approvalStatus || 'Pending',
                  dueDate: job.dueDate || new Date().toISOString().slice(0, 10),
                },
                ...(c.jobs || []),
              ],
            }
          : c
      ),
    }));
  };

  const updateCompanyJobStatus = (companyId, jobId, status) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) =>
        c.id === companyId
          ? {
              ...c,
              jobs: (c.jobs || []).map((j) => (j.id === jobId ? { ...j, status } : j)),
            }
          : c
      ),
    }));
  };

  const updateCompanyJob = (companyId, jobId, patch) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) =>
        c.id === companyId
          ? {
              ...c,
              jobs: (c.jobs || []).map((j) => (j.id === jobId ? { ...j, ...patch } : j)),
            }
          : c
      ),
    }));
  };

  const addCompanySubscription = (companyId, sub) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) =>
        c.id === companyId
          ? {
              ...c,
              subscriptions: [
                {
                  id: `sub-${Date.now()}`,
                  name: sub.name.trim(),
                  provider: sub.provider || 'Other',
                  billingCycle: sub.billingCycle || 'Monthly',
                  renewalDate: sub.renewalDate || new Date().toISOString().slice(0, 10),
                  status: sub.status || 'Active',
                  paymentStatus: sub.paymentStatus || 'Paid',
                },
                ...(c.subscriptions || []),
              ],
            }
          : c
      ),
    }));
  };

  const updateCompanySubscription = (companyId, subId, patch) => {
    setState((prev) => ({
      ...prev,
      companies: prev.companies.map((c) =>
        c.id === companyId
          ? {
              ...c,
              subscriptions: (c.subscriptions || []).map((s) =>
                s.id === subId ? { ...s, ...patch } : s
              ),
            }
          : c
      ),
    }));
  };

  const generateLink = (companyId, label) => {
    const company = state.companies.find((c) => c.id === companyId);
    if (!company) return null;

    const existingForCompany = state.links.filter((l) => l.companyId === companyId).length;
    const slug =
      existingForCompany === 0 ? company.slug : `${company.slug}-${existingForCompany + 1}`;

    const newLink = {
      id: `link-${Date.now()}`,
      companyId,
      slug,
      label: label?.trim() || `${company.name} Brand Portal`,
      clicks: 0,
      uniqueVisitors: 0,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      links: [newLink, ...prev.links],
    }));

    return newLink;
  };

  const recordLinkVisit = (
    slug,
    source = 'Direct Branded Link',
    action = 'Viewed Branded Portal'
  ) => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}`;

    setState((prev) => {
      const link = prev.links.find((l) => l.slug === slug);
      const company = link
        ? prev.companies.find((c) => c.id === link.companyId)
        : prev.companies.find((c) => c.slug === slug);

      if (!company) return prev;

      const updatedLinks = prev.links.map((l) =>
        l.slug === slug || (!link && l.companyId === company.id)
          ? {
              ...l,
              clicks: l.clicks + 1,
              uniqueVisitors: l.uniqueVisitors + 1,
            }
          : l
      );

      const newLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        linkId: link?.id || `direct-${company.id}`,
        companyId: company.id,
        companyName: company.name,
        brandColor: company.brandColor,
        slug: link?.slug || company.slug,
        timestamp,
        source,
        device: /Mobile|Android|iPhone/i.test(navigator.userAgent)
          ? 'Mobile · Browser'
          : 'Desktop · Web',
        action,
      };

      const notif = {
        id: `notif-${Date.now()}`,
        title: `${company.name}: ${action}`,
        detail: `${source} · ${timestamp}`,
        color: company.brandColor,
        read: false,
        timestamp,
      };

      return {
        ...prev,
        links: updatedLinks,
        linkLogs: [newLog, ...prev.linkLogs].slice(0, 100),
        notifications: [notif, ...(prev.notifications || [])].slice(0, 40),
      };
    });
  };

  const addLead = (leadInput) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newLead = {
      id: `lead-${Date.now()}`,
      companyId: leadInput.companyId,
      name: leadInput.name.trim(),
      email: leadInput.email || '',
      phone: leadInput.phone || '',
      source: leadInput.source || 'Direct',
      priority: leadInput.priority || 'Warm',
      status: leadInput.status || 'New',
      followUpDate: leadInput.followUpDate || new Date().toISOString().slice(0, 10),
      meeting: leadInput.meeting || null,
      notes: leadInput.notes || '',
      activities: [
        {
          id: `act-${Date.now()}`,
          text: 'Lead created',
          timestamp: now,
        },
      ],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      leads: [newLead, ...prev.leads],
    }));
    return newLead;
  };

  const updateLeadStatus = (leadId, status) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) =>
        l.id === leadId
          ? {
              ...l,
              status,
              activities: [
                { id: `act-${Date.now()}`, text: `Status changed to ${status}`, timestamp: now },
                ...(l.activities || []),
              ],
            }
          : l
      ),
    }));
  };

  const updateLead = (leadId, patch) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? { ...l, ...patch } : l)),
    }));
  };

  const deleteLead = (leadId) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.filter((l) => l.id !== leadId),
    }));
  };

  const addLeadActivity = (leadId, text) => {
    if (!text?.trim()) return;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) =>
        l.id === leadId
          ? {
              ...l,
              activities: [
                { id: `act-${Date.now()}`, text: text.trim(), timestamp: now },
                ...(l.activities || []),
              ],
            }
          : l
      ),
    }));
  };

  const addLeadMeeting = (leadId, meeting) => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) =>
        l.id === leadId
          ? {
              ...l,
              meeting: {
                date: meeting.date,
                time: meeting.time,
                topic: meeting.topic.trim(),
                link: meeting.link || '',
              },
              activities: [
                {
                  id: `act-${Date.now()}`,
                  text: `Meeting scheduled: ${meeting.topic.trim()} (${meeting.date} ${meeting.time})`,
                  timestamp: now,
                },
                ...(l.activities || []),
              ],
            }
          : l
      ),
    }));
  };

  const sendWhatsappMessage = ({ companyId, recipient, phone, type, message }) => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}`;

    const entry = {
      id: `wa-${Date.now()}`,
      companyId,
      recipient,
      phone,
      type: type || 'Follow-up',
      message,
      status: 'Sent',
      timestamp,
    };

    setState((prev) => ({
      ...prev,
      whatsappLogs: [entry, ...prev.whatsappLogs],
      companies:
        type === 'Monthly Stats'
          ? prev.companies.map((c) =>
              c.id === companyId
                ? { ...c, lastReportSent: new Date().toISOString().slice(0, 10) }
                : c
            )
          : prev.companies,
    }));
    return entry;
  };

  const clearAllData = () => {
    setState({
      industries: INITIAL_INDUSTRIES,
      companies: [],
      leads: [],
      links: [],
      linkLogs: [],
      whatsappLogs: [],
      notifications: [],
      teamMembers: [
        { id: 'tm-1', name: 'Tanush S.', role: 'Admin', email: 'admin@xeedesign.com' },
      ],
      aiApiKey: '',
    });
  };

  return (
    <DashboardContext.Provider
      value={{
        ...state,
        backendConnected,
        users,
        currentUser,
        registerAdmin,
        loginAdmin,
        logoutAdmin,
        addNotification,
        markAllNotificationsRead,
        addTeamMember,
        removeTeamMember,
        setAiApiKey,
        addIndustry,
        removeIndustry,
        addCompany,
        updateCompany,
        deleteCompany,
        addCompanyJob,
        updateCompanyJobStatus,
        updateCompanyJob,
        addCompanySubscription,
        updateCompanySubscription,
        generateLink,
        recordLinkVisit,
        addLead,
        updateLead,
        deleteLead,
        addLeadActivity,
        updateLeadStatus,
        addLeadMeeting,
        sendWhatsappMessage,
        clearAllData,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}
