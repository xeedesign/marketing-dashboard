import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Globe,
  Layers,
  MapPin,
  Palette,
  Plus,
  Settings2,
  Sparkles,
  Trash2,
  Upload,
  User,
  Wrench,
  X,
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
import { getContrastText, hexWithAlpha, slugify } from '../../utils/color';

const BRAND_SWATCHES = [
  '#EC4899',
  '#DB2777',
  '#0D9488',
  '#2563EB',
  '#7C3AED',
  '#D97706',
  '#E11D48',
  '#0F172A',
];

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

export default function AddClientPage({ onCancel, onCreated }) {
  const { industries, addIndustry, removeIndustry, addCompany } = useDashboard();
  const [manageIndustries, setManageIndustries] = useState(false);
  const [newIndustry, setNewIndustry] = useState('');

  const [form, setForm] = useState({
    name: '',
    status: 'New Enquiry',
    hasWebsite: true,
    currentMarketingBy: 'Other Agency',
    industry: industries[0] || 'Health & Wellness',
    websiteUrl: '',
    brandColor: '#EC4899',
    logoUrl: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    address: '',
    team: 'Tanush S., Riya K.',
    assets: 'Brand Kit, Company Profile',
    requirements: '',
    seo: '',
    aeo: '',
    aiVisibility: '',
    services: {
      ...DEFAULT_SERVICES,
      emailHosting: { enabled: false, provider: 'GSuite' },
    },
    auditIssues: [],
    fixPlanText:
      'Fix mobile speed & Core Web Vitals\nAdd SEO + AEO schema for Google & AI search\nUpgrade hero & WhatsApp lead capture funnel',
    autoLink: true,
  });

  const [customIssue, setCustomIssue] = useState({
    title: '',
    severity: 'High',
    impact: '',
  });

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logoUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const toggleService = (key) => {
    setForm((prev) => {
      if (key === 'emailHosting') {
        return {
          ...prev,
          services: {
            ...prev.services,
            emailHosting: {
              ...prev.services.emailHosting,
              enabled: !prev.services.emailHosting.enabled,
            },
          },
        };
      }
      return {
        ...prev,
        services: { ...prev.services, [key]: !prev.services[key] },
      };
    });
  };

  const togglePresetIssue = (preset) => {
    setForm((prev) => {
      const exists = prev.auditIssues.some((i) => i.title === preset.title);
      return {
        ...prev,
        auditIssues: exists
          ? prev.auditIssues.filter((i) => i.title !== preset.title)
          : [...prev.auditIssues, preset],
      };
    });
  };

  const addCustomIssue = () => {
    if (!customIssue.title.trim()) return;
    setForm((prev) => ({
      ...prev,
      auditIssues: [...prev.auditIssues, { ...customIssue, title: customIssue.title.trim() }],
    }));
    setCustomIssue({ title: '', severity: 'High', impact: '' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const fixPlan = form.fixPlanText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const result = addCompany(
      {
        ...form,
        team: form.team
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        assets: form.assets
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        fixPlan,
      },
      form.autoLink
    );
    onCreated?.(result);
  };

  const activeServicesCount = SERVICE_OPTIONS.filter((s) =>
    s.key === 'emailHosting' ? form.services.emailHosting?.enabled : Boolean(form.services[s.key])
  ).length;
  const previewSlug = slugify(form.name || 'new-client');
  const previewUrl = buildClientUrl(previewSlug);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-fade-slide">
      {/* Top Full-Page Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Add New Client / Enquiry</h2>
            <p className="text-xs text-slate-500">
              Configure brand identity, present services, website audit & generate their Client View
              link
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-bold shadow-sm shadow-pink-500/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Save Client & Generate Link
          </button>
        </div>
      </div>

      {/* Main 2-Column Full Page Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Structured Full-Page Sections */}
        <div className="xl:col-span-2 space-y-6">
          {/* Section 1: Company & Website Status */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-[#EC4899]" />
              <h3 className="text-sm font-bold text-slate-900">Company & Website Details</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Solace Studio"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">Industry</label>
                  <button
                    type="button"
                    onClick={() => setManageIndustries((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DB2777] hover:underline cursor-pointer"
                  >
                    <Settings2 className="w-3 h-3" />
                    {manageIndustries ? 'Done' : 'Manage Industries'}
                  </button>
                </div>
                <select
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                  {industries.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {manageIndustries && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-bold text-slate-700">Manage Industry List</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add new industry..."
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newIndustry.trim()) return;
                      addIndustry(newIndustry);
                      setForm((prev) => ({ ...prev, industry: newIndustry.trim() }));
                      setNewIndustry('');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {industries.map((ind) => (
                    <span
                      key={ind}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                    >
                      {ind}
                      <button
                        type="button"
                        onClick={() => removeIndustry(ind)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Client Stage
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                  <option value="New Enquiry">New Enquiry</option>
                  <option value="Existing Client">Existing Client</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Current Marketing Setup
                </label>
                <select
                  value={form.currentMarketingBy}
                  onChange={(e) => setForm({ ...form, currentMarketingBy: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                  <option value="Other Agency">With Another Agency</option>
                  <option value="In-House Team">In-House / Self-Managed</option>
                  <option value="Xeedesign">Xeedesign</option>
                  <option value="None Yet">No Marketing Running</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Website Status
                </label>
                <select
                  value={form.hasWebsite ? 'yes' : 'no'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hasWebsite: e.target.value === 'yes',
                      websiteUrl: e.target.value === 'yes' ? form.websiteUrl : '',
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                  <option value="yes">Has Website</option>
                  <option value="no">No Website Yet</option>
                </select>
              </div>
            </div>

            {form.hasWebsite && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Client Website URL
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                  <input
                    type="url"
                    placeholder="https://clientwebsite.com"
                    value={form.websiteUrl}
                    onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Section 2: Primary Contact & Address */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <User className="w-4 h-4 text-[#EC4899]" />
              <h3 className="text-sm font-bold text-slate-900">Contact & Address</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Primary Contact
                </label>
                <input
                  type="text"
                  placeholder="Contact Name"
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="client@company.com"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  placeholder="+91 98..."
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company Address
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="e.g. 402, Linking Road, Bandra West, Mumbai"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Assigned Xeedesign Team
                </label>
                <input
                  type="text"
                  value={form.team}
                  onChange={(e) => setForm({ ...form, team: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Brand Color & Logo */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Palette className="w-4 h-4 text-[#EC4899]" />
              <h3 className="text-sm font-bold text-slate-900">Brand Identity & Assets</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Client Brand Color
                </label>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <input
                    type="color"
                    value={form.brandColor}
                    onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
                    className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer p-0.5"
                  />
                  {BRAND_SWATCHES.map((swatch) => (
                    <button
                      type="button"
                      key={swatch}
                      onClick={() => setForm({ ...form, brandColor: swatch })}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                        form.brandColor.toLowerCase() === swatch.toLowerCase()
                          ? 'border-slate-900 scale-110'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Company Logo (Upload or URL)
                </label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    placeholder="Or paste logo URL..."
                    value={form.logoUrl.startsWith('data:') ? '' : form.logoUrl}
                    onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Brand Assets (comma-separated)
              </label>
              <input
                type="text"
                value={form.assets}
                onChange={(e) => setForm({ ...form, assets: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
          </section>

          {/* Section 4: Present Services Checklist */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#EC4899]" />
                <h3 className="text-sm font-bold text-slate-900">
                  Present Services & Brand Assets Checklist
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#DB2777]">
                {activeServicesCount} selected
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {SERVICE_OPTIONS.map((srv) => {
                const checked =
                  srv.key === 'emailHosting'
                    ? form.services.emailHosting?.enabled
                    : Boolean(form.services[srv.key]);
                return (
                  <label
                    key={srv.key}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#FDF2F8] border-[#EC4899] text-slate-900 font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleService(srv.key)}
                      className="rounded border-slate-300 text-[#EC4899] focus:ring-pink-500"
                    />
                    <span className="truncate">{srv.label}</span>
                  </label>
                );
              })}
            </div>

            {form.services.emailHosting?.enabled && (
              <div className="flex items-center gap-3 pt-2">
                <span className="text-xs font-semibold text-slate-700">Email Hosting Provider:</span>
                <select
                  value={form.services.emailHosting.provider}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      services: {
                        ...prev.services,
                        emailHosting: { ...prev.services.emailHosting, provider: e.target.value },
                      },
                    }))
                  }
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                >
                  {EMAIL_HOSTING_PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </section>

          {/* Section 5: Website Audit, Scores & Fix Plan */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Wrench className="w-4 h-4 text-[#EC4899]" />
              <h3 className="text-sm font-bold text-slate-900">
                Website Audit Scores, Issues & Fix Plan
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  SEO Score (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Optional"
                  value={form.seo}
                  onChange={(e) => setForm({ ...form, seo: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  AEO Score (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Optional"
                  value={form.aeo}
                  onChange={(e) => setForm({ ...form, aeo: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  AI Visibility (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Optional"
                  value={form.aiVisibility}
                  onChange={(e) => setForm({ ...form, aiVisibility: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Website Issues Found
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_AUDIT_PRESETS.map((preset) => {
                  const active = form.auditIssues.some((i) => i.title === preset.title);
                  return (
                    <button
                      type="button"
                      key={preset.title}
                      onClick={() => togglePresetIssue(preset)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#EC4899] text-white border-[#EC4899]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {preset.title}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Custom issue title..."
                  value={customIssue.title}
                  onChange={(e) => setCustomIssue({ ...customIssue, title: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <select
                  value={customIssue.severity}
                  onChange={(e) => setCustomIssue({ ...customIssue, severity: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                </select>
                <button
                  type="button"
                  onClick={addCustomIssue}
                  className="px-3 py-2 rounded-lg bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
                >
                  + Add Issue
                </button>
              </div>

              {form.auditIssues.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {form.auditIssues.map((issue) => (
                    <div
                      key={issue.title}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs"
                    >
                      <span>
                        <strong>{issue.title}</strong>{' '}
                        <span className="text-[10px] text-amber-700 font-semibold">
                          ({issue.severity})
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => togglePresetIssue(issue)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Xeedesign Fix Plan (one step per line)
                </label>
                <textarea
                  rows={3}
                  value={form.fixPlanText}
                  onChange={(e) => setForm({ ...form, fixPlanText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Client Requirements & Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe SEO, AEO, AI visibility, or website fix goals..."
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Column: Live Client View Portal Preview */}
        <div className="xl:sticky xl:top-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
            <div
              className="p-6 transition-colors"
              style={{
                backgroundColor: form.brandColor,
                color: getContrastText(form.brandColor),
              }}
            >
              <div className="flex items-center gap-3">
                <CompanyLogo
                  name={form.name || 'New Client'}
                  logoUrl={form.logoUrl}
                  brandColor="#FFFFFF"
                  size="lg"
                  className="ring-2 ring-white/35"
                />
                <div className="min-w-0">
                  <div className="text-base font-extrabold truncate">
                    {form.name || 'Company Name'}
                  </div>
                  <div className="text-xs opacity-85 truncate">{form.industry}</div>
                </div>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
                <Sparkles className="w-3 h-3" />
                {form.status} · Live Portal Preview
              </div>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Brand Color</span>
                <span className="font-mono font-bold text-slate-900">{form.brandColor}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Website</span>
                <span className="font-semibold text-slate-900 truncate max-w-[160px]">
                  {form.hasWebsite ? form.websiteUrl || 'Has Website' : 'No Website Yet'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Present Services</span>
                <span className="font-bold text-slate-900">{activeServicesCount} / 10</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Audit Issues</span>
                <span className="font-bold text-slate-900">{form.auditIssues.length}</span>
              </div>

              <div
                className="p-3 rounded-xl border text-[11px] space-y-1"
                style={{
                  backgroundColor: hexWithAlpha(form.brandColor, 0.06),
                  borderColor: hexWithAlpha(form.brandColor, 0.25),
                }}
              >
                <div className="font-bold text-slate-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: form.brandColor }} />
                  Generated Client Link
                </div>
                <div className="font-mono text-slate-600 break-all">{previewUrl}</div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={form.autoLink}
                  onChange={(e) => setForm({ ...form, autoLink: e.target.checked })}
                  className="rounded border-slate-300 text-[#EC4899] focus:ring-pink-500"
                />
                Generate branded link on save
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-bold shadow-md shadow-pink-500/20 cursor-pointer"
              >
                Save Client & Generate Link
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
