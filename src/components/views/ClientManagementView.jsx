import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  FolderKanban,
  Globe,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import {
  EMAIL_HOSTING_PROVIDERS,
  SERVICE_OPTIONS,
} from '../../data/initialData';
import {
  buildClientUrl,
  DEFAULT_SERVICES,
  useDashboard,
} from '../../context/DashboardContext';
import CompanyLogo from '../CompanyLogo';
import Pagination from '../Pagination';
import { hexWithAlpha } from '../../utils/color';

const COMMON_AUDIT_PRESETS = [
  {
    title: 'Slow Mobile Load Speed',
    severity: 'Critical',
    impact: 'Visitors leave before the page finishes loading on mobile.',
  },
  {
    title: 'No Clear Lead / WhatsApp CTA Above Fold',
    severity: 'Critical',
    impact: 'Potential customers land on the site without an obvious way to contact you.',
  },
  {
    title: 'Missing SEO & AEO Schema Markup',
    severity: 'High',
    impact: 'Site is invisible to AI answer engines (ChatGPT, Perplexity) and rich Google results.',
  },
  {
    title: 'Outdated Mobile Layout & UX',
    severity: 'Medium',
    impact: 'Hard-to-read sections reduce trust and lower conversion rates.',
  },
];

export default function ClientManagementView({
  clientSearch = '',
  onOpenAddClient,
  onOpenEditClient,
  onOpenBrandedPage,
}) {
  const { companies, links, generateLink, updateCompany, deleteCompany } = useDashboard();
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [stageFilter, setStageFilter] = useState('all');
  const [localSearch, setLocalSearch] = useState('');
  const [page, setPage] = useState(1);
  const [copiedSlug, setCopiedSlug] = useState('');
  const [editingAudit, setEditingAudit] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [newIssue, setNewIssue] = useState({ title: '', severity: 'High', impact: '' });
  const [newFixStep, setNewFixStep] = useState('');

  const q = (localSearch || clientSearch).trim().toLowerCase();
  const filteredCompanies = companies.filter((c) => {
    if (stageFilter !== 'all' && (c.status || 'New Enquiry') !== stageFilter) return false;
    if (q) {
      return (
        c.name?.toLowerCase().includes(q) ||
        c.industry?.toLowerCase().includes(q) ||
        c.contactName?.toLowerCase().includes(q) ||
        c.contactEmail?.toLowerCase().includes(q) ||
        c.contactPhone?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pagedCompanies = filteredCompanies.slice((page - 1) * 9, page * 9);
  const activeCompany = selectedClientId
    ? companies.find((c) => c.id === selectedClientId)
    : null;

  const handleCopy = (slug) => {
    navigator.clipboard?.writeText(buildClientUrl(slug));
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(''), 1800);
  };

  // =====================================================================
  // FULL-PAGE CLIENT PROFILE VIEW (when a client card/row is clicked)
  // =====================================================================
  if (activeCompany) {
    const activeLinks = links.filter((l) => l.companyId === activeCompany.id);
    const activeServices = activeCompany.services || DEFAULT_SERVICES;

    const toggleProfileService = (key) => {
      if (key === 'emailHosting') {
        updateCompany(activeCompany.id, {
          services: {
            ...activeServices,
            emailHosting: {
              ...activeServices.emailHosting,
              enabled: !activeServices.emailHosting?.enabled,
            },
          },
        });
        return;
      }
      updateCompany(activeCompany.id, {
        services: { ...activeServices, [key]: !activeServices[key] },
      });
    };

    const handleAddAuditIssue = (preset) => {
      const item = preset || {
        title: newIssue.title.trim(),
        severity: newIssue.severity,
        impact: newIssue.impact.trim() || 'Affects website conversion and search visibility.',
      };
      if (!item.title) return;
      const current = activeCompany.auditIssues || [];
      if (current.some((i) => i.title === item.title)) return;
      updateCompany(activeCompany.id, { auditIssues: [...current, item] });
      if (!preset) setNewIssue({ title: '', severity: 'High', impact: '' });
    };

    return (
      <div className="space-y-6 animate-fade-slide">
        {/* Back Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              setSelectedClientId(null);
              setEditingAudit(false);
              setConfirmDeleteId(null);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Manage Clients
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenEditClient?.(activeCompany.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Full Profile
            </button>
            {confirmDeleteId === activeCompany.id ? (
              <button
                onClick={() => {
                  deleteCompany(activeCompany.id);
                  setConfirmDeleteId(null);
                  setSelectedClientId(null);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                Confirm Delete
              </button>
            ) : (
              <button
                onClick={() => setConfirmDeleteId(activeCompany.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            )}
          </div>
        </div>

        {/* Full-Page Client Profile Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div
            className="px-6 sm:px-8 py-6 text-white flex flex-wrap items-center justify-between gap-4"
            style={{ backgroundColor: activeCompany.brandColor }}
          >
            <div className="flex items-center gap-4">
              <CompanyLogo
                name={activeCompany.name}
                logoUrl={activeCompany.logoUrl}
                brandColor="#FFFFFF"
                size="xl"
                className="ring-2 ring-white/40"
              />
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-2xl font-extrabold">{activeCompany.name}</h2>
                  <button
                    onClick={() =>
                      updateCompany(activeCompany.id, {
                        status:
                          activeCompany.status === 'Existing Client'
                            ? 'New Enquiry'
                            : 'Existing Client',
                      })
                    }
                    className="px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-xs font-semibold cursor-pointer transition-colors"
                    title="Click to switch stage"
                  >
                    {activeCompany.status || 'New Enquiry'} · Switch Stage
                  </button>
                </div>
                <p className="text-xs opacity-90 mt-1">
                  {activeCompany.industry} · Last Monthly Stats:{' '}
                  {activeCompany.lastReportSent || 'Not sent yet'}
                </p>
                {activeCompany.websiteUrl && (
                  <div className="inline-flex items-center gap-1.5 text-xs opacity-90 mt-1">
                    <Globe className="w-3.5 h-3.5" /> {activeCompany.websiteUrl}
                  </div>
                )}
              </div>
            </div>

            {activeLinks[0] ? (
              <button
                onClick={() => onOpenBrandedPage(activeLinks[0].slug)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold shadow-sm hover:bg-slate-100 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Client View
              </button>
            ) : (
              <button
                onClick={() => generateLink(activeCompany.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold shadow-sm hover:bg-slate-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Generate Branded Link
              </button>
            )}
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            {/* Contact, Address & Team */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="text-xs font-semibold text-slate-500">
                  Primary Contact & Location
                </div>
                <div className="text-base font-bold text-slate-900">
                  {activeCompany.contactName}
                </div>
                <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {activeCompany.contactEmail || 'Not set'}
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {activeCompany.contactPhone || 'Not set'}
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{activeCompany.address || 'Address not set'}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Xeedesign Team & Current Setup
                </div>
                <div className="text-xs text-slate-700">
                  Current Marketing: <strong>{activeCompany.currentMarketingBy || 'Other'}</strong>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(activeCompany.team || []).map((member) => (
                    <span
                      key={member}
                      className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      {member}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Present Services Checklist */}
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/60 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Present Services Checklist
                </h3>
                <span className="text-xs text-slate-500">
                  Synced to Client View → Brand Dashboard
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {SERVICE_OPTIONS.map((srv) => {
                  const checked =
                    srv.key === 'emailHosting'
                      ? activeServices.emailHosting?.enabled
                      : Boolean(activeServices[srv.key]);
                  return (
                    <label
                      key={srv.key}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                        checked
                          ? 'bg-white border-[#EC4899] text-slate-900 font-semibold shadow-2xs'
                          : 'bg-white/60 border-slate-200 text-slate-500'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProfileService(srv.key)}
                        className="rounded border-slate-300 text-[#EC4899] focus:ring-pink-500"
                      />
                      <span className="truncate">{srv.label}</span>
                    </label>
                  );
                })}
              </div>

              {activeServices.emailHosting?.enabled && (
                <div className="flex items-center gap-3 pt-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Email Hosting Provider:
                  </span>
                  <select
                    value={activeServices.emailHosting.provider || 'GSuite'}
                    onChange={(e) =>
                      updateCompany(activeCompany.id, {
                        services: {
                          ...activeServices,
                          emailHosting: {
                            ...activeServices.emailHosting,
                            provider: e.target.value,
                          },
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                  >
                    {EMAIL_HOSTING_PROVIDERS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Website Audit & Fix Plan */}
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-[#EC4899]" />
                    Website Audit Issues & Fix Plan
                  </h3>
                  <p className="text-xs text-slate-500">
                    Shown on {activeCompany.name}’s Client View
                  </p>
                </div>
                <button
                  onClick={() => setEditingAudit((v) => !v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {editingAudit ? 'Done Editing' : 'Edit Audit & Fix Plan'}
                </button>
              </div>

              {editingAudit && (
                <div className="space-y-4 pt-2 border-t border-slate-200/70">
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_AUDIT_PRESETS.map((preset) => (
                      <button
                        type="button"
                        key={preset.title}
                        onClick={() => handleAddAuditIssue(preset)}
                        className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        + {preset.title}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="Issue title..."
                      value={newIssue.title}
                      onChange={(e) => setNewIssue({ ...newIssue, title: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Business impact..."
                      value={newIssue.impact}
                      onChange={(e) => setNewIssue({ ...newIssue, impact: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <select
                      value={newIssue.severity}
                      onChange={(e) => setNewIssue({ ...newIssue, severity: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                    >
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleAddAuditIssue()}
                      className="px-3 py-2 rounded-lg bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
                    >
                      + Add Issue
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a fix step..."
                      value={newFixStep}
                      onChange={(e) => setNewFixStep(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newFixStep.trim()) return;
                        updateCompany(activeCompany.id, {
                          fixPlan: [...(activeCompany.fixPlan || []), newFixStep.trim()],
                        });
                        setNewFixStep('');
                      }}
                      className="px-4 py-2 rounded-lg bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
                    >
                      + Add Fix Step
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Issues Found ({activeCompany.auditIssues?.length || 0})
                  </div>
                  {(activeCompany.auditIssues || []).map((issue) => (
                    <div
                      key={issue.title}
                      className="p-3 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-800">{issue.title}</span>
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-semibold">
                          {issue.severity}
                        </span>
                        {issue.impact && (
                          <p className="text-[11px] text-slate-500 mt-0.5">{issue.impact}</p>
                        )}
                      </div>
                      {editingAudit && (
                        <button
                          onClick={() =>
                            updateCompany(activeCompany.id, {
                              auditIssues: (activeCompany.auditIssues || []).filter(
                                (i) => i.title !== issue.title
                              ),
                            })
                          }
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Xeedesign Fix Plan ({activeCompany.fixPlan?.length || 0})
                  </div>
                  {(activeCompany.fixPlan || []).map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#EC4899] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-slate-700 font-medium">{step}</span>
                      </div>
                      {editingAudit && (
                        <button
                          onClick={() =>
                            updateCompany(activeCompany.id, {
                              fixPlan: (activeCompany.fixPlan || []).filter((_, i) => i !== idx),
                            })
                          }
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Brand Assets & Client Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                  <FolderKanban className="w-3.5 h-3.5" /> Brand Assets
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(activeCompany.assets || []).map((asset) => (
                    <span
                      key={asset}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-medium text-slate-700"
                    >
                      {asset}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Client View Links
                  </h3>
                  <button
                    onClick={() => generateLink(activeCompany.id)}
                    className="text-xs font-semibold text-[#DB2777] hover:underline cursor-pointer"
                  >
                    + New Link
                  </button>
                </div>
                <div className="space-y-2">
                  {activeLinks.map((lnk) => (
                    <div
                      key={lnk.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-200/80 bg-slate-50/50"
                    >
                      <a
                        href={buildClientUrl(lnk.slug)}
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenBrandedPage(lnk.slug);
                        }}
                        className="text-xs font-mono text-[#DB2777] hover:underline truncate max-w-[260px]"
                      >
                        {buildClientUrl(lnk.slug)}
                      </a>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopy(lnk.slug)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          {copiedSlug === lnk.slug ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => onOpenBrandedPage(lnk.slug)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer"
                          style={{ backgroundColor: activeCompany.brandColor }}
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Open
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =====================================================================
  // FULL-WIDTH CLIENT DIRECTORY (Clean Cards + Filter Pills + Pagination)
  // =====================================================================
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {/* Stage Filter Pills */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Clients', count: companies.length },
              {
                id: 'New Enquiry',
                label: 'New Enquiry',
                count: companies.filter((c) => (c.status || 'New Enquiry') === 'New Enquiry')
                  .length,
              },
              {
                id: 'Existing Client',
                label: 'Existing Client',
                count: companies.filter((c) => c.status === 'Existing Client').length,
              },
            ].map((tab) => {
              const active = stageFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setStageFilter(tab.id);
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    active
                      ? 'bg-[#EC4899] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search clients..."
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
            <button
              onClick={onOpenAddClient}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Client
            </button>
          </div>
        </div>

        {/* Clean 3-Column Card Grid with Generous Margins */}
        {filteredCompanies.length === 0 ? (
          <div className="p-14 text-center space-y-3">
            <p className="text-xs text-slate-500">
              No clients found. Click <strong>Add Client</strong> to add your first company.
            </p>
          </div>
        ) : (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {pagedCompanies.map((c) => {
              const clientLink = links.find((l) => l.companyId === c.id);
              const activeCount = SERVICE_OPTIONS.filter((s) =>
                s.key === 'emailHosting'
                  ? c.services?.emailHosting?.enabled
                  : Boolean(c.services?.[s.key])
              ).length;

              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedClientId(c.id)}
                  className="group rounded-2xl border border-slate-200/80 bg-white p-5 hover:border-pink-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <CompanyLogo
                          name={c.name}
                          logoUrl={c.logoUrl}
                          brandColor={c.brandColor}
                          size="md"
                        />
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-[#DB2777] transition-colors">
                            {c.name}
                          </h3>
                          <p className="text-xs text-slate-500 truncate">{c.industry}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          c.status === 'Existing Client'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {c.status || 'New Enquiry'}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-600">
                      <div className="truncate">
                        {c.contactName} · {c.contactEmail || c.contactPhone || 'No contact'}
                      </div>
                      {c.address && (
                        <div className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" /> {c.address}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
                      style={{
                        backgroundColor: hexWithAlpha(c.brandColor, 0.12),
                        color: c.brandColor,
                      }}
                    >
                      {activeCount}/10 services
                    </span>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {clientLink && (
                        <button
                          onClick={() => onOpenBrandedPage(clientLink.slug)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-white cursor-pointer"
                          style={{ backgroundColor: c.brandColor }}
                        >
                          <ExternalLink className="w-3 h-3" /> Client View
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedClientId(c.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Open →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Pagination
          totalItems={filteredCompanies.length}
          pageSize={9}
          currentPage={page}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
