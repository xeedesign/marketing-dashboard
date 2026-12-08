import React, { useEffect, useState } from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageCircle,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { buildClientUrl, DashboardProvider, useDashboard } from './context/DashboardContext';
import CompanyLogo from './components/CompanyLogo';
import LoginPage from './components/LoginPage';
import AdminDashboardView from './components/views/AdminDashboardView';
import ClientManagementView from './components/views/ClientManagementView';
import AddClientPage from './components/views/AddClientPage';
import EditClientPage from './components/views/EditClientPage';
import JobsView from './components/views/JobsView';
import SubscriptionsView from './components/views/SubscriptionsView';
import TeamSettingsView from './components/views/TeamSettingsView';
import LeadManagementView from './components/views/LeadManagementView';
import LinkTrackingView from './components/views/LinkTrackingView';
import WhatsappCommsView from './components/views/WhatsappCommsView';
import BrandedClientPage from './components/BrandedClientPage';

const NAV_GROUPS = [
  {
    heading: 'MARKETING',
    items: [
      { id: 'admin', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'clients', label: 'Manage Clients', icon: Building2 },
      { id: 'leads', label: 'Manage Leads', icon: Users },
      { id: 'links', label: 'Link Tracking', icon: Link2 },
    ],
  },
  {
    heading: 'OPERATIONS & BILLING',
    items: [
      { id: 'jobs', label: 'Manage Jobs', icon: Briefcase },
      { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    ],
  },
  {
    heading: 'COMMUNICATION & SETTINGS',
    items: [
      { id: 'whatsapp', label: 'WhatsApp API (Future)', icon: MessageCircle },
      { id: 'settings', label: 'Team & Settings', icon: Settings },
    ],
  },
];

const PAGE_TITLES = {
  admin: 'Dashboard',
  clients: 'Manage Clients',
  'add-client': 'Add New Client',
  'edit-client': 'Edit Client',
  leads: 'Manage Leads',
  links: 'Link Tracking',
  jobs: 'Manage Jobs',
  subscriptions: 'Subscriptions & Renewals',
  whatsapp: 'WhatsApp API (Future)',
  settings: 'Team & Settings',
};

function parseHashRoute() {
  const hash = window.location.hash || '';
  if (hash.startsWith('#c/')) {
    return { mode: 'branded', slug: hash.slice(3) };
  }
  return { mode: 'dashboard', slug: '' };
}

function DashboardShell() {
  const {
    companies,
    notifications,
    markAllNotificationsRead,
    currentUser,
    logoutAdmin,
    clearAllData,
  } = useDashboard();
  const [route, setRoute] = useState(parseHashRoute);
  const [activeTab, setActiveTab] = useState('admin');
  const [editingCompanyId, setEditingCompanyId] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState('all');
  const [clientSearch, setClientSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [justCreatedLink, setJustCreatedLink] = useState(null);
  const [copiedBanner, setCopiedBanner] = useState(false);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openBrandedPage = (slug) => {
    window.location.hash = `#c/${slug}`;
  };

  const backToDashboard = () => {
    window.location.hash = '';
    setRoute({ mode: 'dashboard', slug: '' });
  };

  if (route.mode === 'branded') {
    return <BrandedClientPage slug={route.slug} onBackToDashboard={backToDashboard} />;
  }

  if (!currentUser) {
    return <LoginPage />;
  }

  const pageTitle = PAGE_TITLES[activeTab] || 'Dashboard';

  const searchMatches = clientSearch.trim()
    ? companies.filter((c) => {
        const q = clientSearch.toLowerCase();
        return (
          c.name?.toLowerCase().includes(q) ||
          c.industry?.toLowerCase().includes(q) ||
          c.contactName?.toLowerCase().includes(q) ||
          c.contactEmail?.toLowerCase().includes(q) ||
          c.contactPhone?.toLowerCase().includes(q)
        );
      })
    : [];

  return (
    <div className="h-screen overflow-hidden flex bg-[#FFFFFF] text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Non-Moving Light Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 h-screen shrink-0 bg-[#F8F9FA] border-r border-slate-200/80 flex flex-col justify-between overflow-y-auto transition-all duration-200 ${
          collapsed ? 'w-[74px]' : 'w-64'
        } ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div>
          {/* Xeedesign Brand Header + Collapse Toggle */}
          <div className="px-4 py-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#DB2777] to-[#EC4899] text-white flex items-center justify-center font-extrabold text-sm shadow-xs shrink-0">
                X
              </div>
              {!collapsed && (
                <span className="text-base font-extrabold tracking-tight text-slate-900 truncate">
                  Xeedesign
                </span>
              )}
            </div>

            <button
              onClick={() => setCollapsed((v) => !v)}
              className="hidden lg:flex w-6 h-6 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 items-center justify-center cursor-pointer shadow-2xs"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronLeft className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 rounded-lg hover:bg-slate-200/60"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>

          {/* Grouped Navigation */}
          <nav className="px-3 space-y-5 mt-2">
            {NAV_GROUPS.map((group) => (
              <div key={group.heading} className="space-y-1">
                {!collapsed ? (
                  <div className="px-3 pb-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    {group.heading}
                  </div>
                ) : (
                  <div className="px-3 pb-1 text-[10px] font-bold text-slate-400 text-center">
                    {group.heading[0]}
                  </div>
                )}

                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      title={collapsed ? item.label : undefined}
                      className={`w-full flex items-center ${
                        collapsed ? 'justify-center px-2' : 'gap-3 px-3'
                      } py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FDF2F8] text-[#DB2777]'
                          : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-[#EC4899]' : 'text-slate-400'
                        }`}
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom User Profile & Actions */}
        <div className="p-3 border-t border-slate-200/80 space-y-2">
          {!collapsed && (
            <div className="flex items-center gap-2.5 px-2 py-1.5">
              <div className="w-8 h-8 rounded-full bg-pink-100 text-[#DB2777] font-bold text-xs flex items-center justify-center shrink-0">
                {(currentUser.name || 'X')[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</div>
                <div className="text-[10px] text-slate-400 truncate">Admin Manager</div>
              </div>
            </div>
          )}

          <button
            onClick={logoutAdmin}
            title="Log out"
            className={`w-full flex items-center ${
              collapsed ? 'justify-center' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 transition-colors cursor-pointer`}
          >
            <LogOut className="w-4 h-4 text-slate-400 shrink-0" />
            {!collapsed && <span>Log out</span>}
          </button>

          {!collapsed && (
            <button
              onClick={clearAllData}
              className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[11px] font-medium text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>Clear All Data</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area — Fixed Header + Independent Scrollable Page Body */}
      <div className="flex-1 min-w-0 h-screen flex flex-col bg-white overflow-hidden">
        {/* Clean Top Header Bar with Global Client Search */}
        <header className="px-4 sm:px-8 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-white z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
              {pageTitle}
            </h1>
          </div>

          {/* Global Client Search */}
          <div className="relative flex-1 min-w-[200px] max-w-md order-3 sm:order-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search clients by name, industry, email, phone..."
              value={clientSearch}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setClientSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            {clientSearch && (
              <button
                type="button"
                onClick={() => setClientSearch('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {searchFocused && clientSearch.trim() && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 max-h-64 overflow-y-auto divide-y divide-slate-100">
                {searchMatches.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    No matching clients for “{clientSearch}”
                  </div>
                ) : (
                  searchMatches.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onMouseDown={() => {
                        setSelectedCompanyId(c.id);
                        setClientSearch('');
                        setActiveTab('clients');
                      }}
                      className="w-full text-left px-4 py-2.5 flex items-center justify-between gap-2 hover:bg-[#FDF2F8]/60 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CompanyLogo
                          name={c.name}
                          logoUrl={c.logoUrl}
                          brandColor={c.brandColor}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">{c.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {c.industry} · {c.contactEmail || c.contactPhone}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold text-[#DB2777] shrink-0">
                        Open →
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 order-2 sm:order-3">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {(notifications || []).filter((n) => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EC4899] text-white text-[10px] font-bold flex items-center justify-center">
                    {(notifications || []).filter((n) => !n.read).length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Notifications</span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-[#DB2777] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {(notifications || []).length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-xs ${n.read ? 'bg-white' : 'bg-[#FDF2F8]/60'}`}
                        >
                          <div className="font-semibold text-slate-900">{n.title}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{n.detail}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-pink-500 cursor-pointer"
            >
              <option value="all">All Clients ({companies.length})</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => setActiveTab('add-client')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FDF2F8] text-[#DB2777] border border-pink-200 hover:bg-[#EC4899] hover:text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Client
            </button>
          </div>
        </header>

        {/* Scrollable Main Workspace */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
          <div className="max-w-7xl w-full mx-auto">
          {justCreatedLink && (
            <div
              className="mb-6 p-4 rounded-2xl bg-[#FDF2F8] border border-pink-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">
                  Branded Link Generated for {justCreatedLink.companyName}
                </div>
                <a
                  href={justCreatedLink.url}
                  onClick={(e) => {
                    e.preventDefault();
                    openBrandedPage(justCreatedLink.slug);
                  }}
                  className="text-xs font-mono text-[#DB2777] hover:underline break-all"
                >
                  {justCreatedLink.url}
                </a>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(justCreatedLink.url);
                    setCopiedBanner(true);
                    setTimeout(() => setCopiedBanner(false), 1800);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-slate-700 hover:bg-pink-50 cursor-pointer"
                >
                  {copiedBanner ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy URL
                    </>
                  )}
                </button>
                <button
                  onClick={() => openBrandedPage(justCreatedLink.slug)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: justCreatedLink.brandColor }}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Client View
                </button>
                <button
                  onClick={() => setJustCreatedLink(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'admin' && (
            <AdminDashboardView
              selectedCompanyId={selectedCompanyId}
              clientSearch={clientSearch}
              onNavigate={setActiveTab}
              onOpenBrandedPage={openBrandedPage}
              onOpenAddClient={() => setActiveTab('add-client')}
            />
          )}
          {activeTab === 'clients' && (
            <ClientManagementView
              clientSearch={clientSearch}
              onOpenAddClient={() => setActiveTab('add-client')}
              onOpenEditClient={(id) => {
                setEditingCompanyId(id);
                setActiveTab('edit-client');
              }}
              onOpenBrandedPage={openBrandedPage}
            />
          )}
          {activeTab === 'edit-client' && (
            <EditClientPage
              companyId={editingCompanyId}
              onCancel={() => setActiveTab('clients')}
              onSaved={() => setActiveTab('clients')}
            />
          )}
          {activeTab === 'jobs' && (
            <JobsView selectedCompanyId={selectedCompanyId} clientSearch={clientSearch} />
          )}
          {activeTab === 'subscriptions' && (
            <SubscriptionsView
              selectedCompanyId={selectedCompanyId}
              clientSearch={clientSearch}
            />
          )}
          {activeTab === 'settings' && <TeamSettingsView />}
          {activeTab === 'add-client' && (
            <AddClientPage
              onCancel={() => setActiveTab('clients')}
              onCreated={({ company, link }) => {
                setSelectedCompanyId(company.id);
                setActiveTab('clients');
                if (link) {
                  setJustCreatedLink({
                    companyName: company.name,
                    brandColor: company.brandColor,
                    slug: link.slug,
                    url: buildClientUrl(link.slug),
                  });
                }
              }}
            />
          )}
          {activeTab === 'leads' && (
            <LeadManagementView
              selectedCompanyId={selectedCompanyId}
              clientSearch={clientSearch}
            />
          )}
          {activeTab === 'links' && (
            <LinkTrackingView
              selectedCompanyId={selectedCompanyId}
              clientSearch={clientSearch}
              onOpenBrandedPage={openBrandedPage}
            />
          )}
          {activeTab === 'whatsapp' && (
            <WhatsappCommsView
              selectedCompanyId={selectedCompanyId}
              clientSearch={clientSearch}
            />
          )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <DashboardShell />
    </DashboardProvider>
  );
}
