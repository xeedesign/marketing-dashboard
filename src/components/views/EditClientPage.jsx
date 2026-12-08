import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Globe,
  KeyRound,
  Layers,
  MapPin,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  User,
  Users,
} from 'lucide-react';
import {
  EMAIL_HOSTING_PROVIDERS,
  SERVICE_OPTIONS,
} from '../../data/initialData';
import { DEFAULT_SERVICES, useDashboard } from '../../context/DashboardContext';
import CompanyLogo from '../CompanyLogo';
import { getContrastText } from '../../utils/color';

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

export default function EditClientPage({ companyId, onCancel, onSaved }) {
  const { companies, industries, updateCompany } = useDashboard();
  const company = companies.find((c) => c.id === companyId);

  const [form, setForm] = useState(() =>
    company
      ? {
          name: company.name || '',
          status: company.status || 'New Enquiry',
          hasWebsite: company.hasWebsite !== false,
          currentMarketingBy: company.currentMarketingBy || 'Other Agency',
          industry: company.industry || industries[0] || '',
          websiteUrl: company.websiteUrl || '',
          brandColor: company.brandColor || '#EC4899',
          logoUrl: company.logoUrl || '',
          contactName: company.contactName || '',
          contactPhone: company.contactPhone || '',
          contactEmail: company.contactEmail || '',
          address: company.address || '',
          portalPin: company.portalPin || '',
          monthlyAutoSend: Boolean(company.monthlyAutoSend),
          contacts: company.contacts || [],
          team: (company.team || []).join(', '),
          assets: (company.assets || []).join(', '),
          requirements: company.requirements || '',
          seo: company.scores?.seo ?? '',
          aeo: company.scores?.aeo ?? '',
          aiVisibility: company.scores?.aiVisibility ?? '',
          services: company.services || { ...DEFAULT_SERVICES },
        }
      : null
  );

  const [newContact, setNewContact] = useState({ name: '', role: '', email: '', phone: '' });
  const [auditing, setAuditing] = useState(false);
  const [auditMsg, setAuditMsg] = useState('');

  if (!company || !form) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Company not found.{' '}
        <button onClick={onCancel} className="text-[#DB2777] font-semibold underline cursor-pointer">
          Go back
        </button>
      </div>
    );
  }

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
              enabled: !prev.services.emailHosting?.enabled,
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

  const handleAutoAudit = async () => {
    if (!form.websiteUrl) {
      setAuditMsg('Please enter a Website URL first.');
      return;
    }
    setAuditing(true);
    setAuditMsg('');
    try {
      const target = form.websiteUrl.startsWith('http')
        ? form.websiteUrl
        : `https://${form.websiteUrl}`;
      const res = await fetch(
        `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
          target
        )}&category=seo&category=performance&strategy=mobile`
      );
      if (!res.ok) {
        throw new Error(`PageSpeed API returned ${res.status}`);
      }
      const data = await res.json();
      const seoScore = Math.round((data?.lighthouseResult?.categories?.seo?.score || 0) * 100);
      const perfScore = Math.round(
        (data?.lighthouseResult?.categories?.performance?.score || 0) * 100
      );
      setForm((prev) => ({
        ...prev,
        seo: seoScore,
      }));
      setAuditMsg(`Live PageSpeed Audit complete: SEO ${seoScore}/100 · Mobile Perf ${perfScore}/100`);
    } catch (err) {
      setAuditMsg(`Could not fetch PageSpeed API (${err.message}). You can enter scores manually.`);
    } finally {
      setAuditing(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    updateCompany(company.id, {
      name: form.name.trim(),
      status: form.status,
      hasWebsite: form.hasWebsite,
      currentMarketingBy: form.currentMarketingBy,
      industry: form.industry,
      websiteUrl: form.hasWebsite ? form.websiteUrl : '',
      brandColor: form.brandColor,
      logoUrl: form.logoUrl,
      contactName: form.contactName,
      contactPhone: form.contactPhone,
      contactEmail: form.contactEmail,
      address: form.address,
      portalPin: form.portalPin.trim(),
      monthlyAutoSend: form.monthlyAutoSend,
      contacts: form.contacts,
      team: form.team
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      assets: form.assets
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: form.requirements,
      scores: {
        seo: form.seo !== '' ? Number(form.seo) : null,
        aeo: form.aeo !== '' ? Number(form.aeo) : null,
        aiVisibility: form.aiVisibility !== '' ? Number(form.aiVisibility) : null,
      },
      services: form.services,
    });
    onSaved?.();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-fade-slide">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Edit Client: {company.name}</h2>
            <p className="text-xs text-slate-500">
              Update profile, multi-contacts, portal PIN, present services, and audit scores
            </p>
          </div>
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-bold cursor-pointer"
        >
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-6">
          {/* Basic & Website */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-[#EC4899]" />
              <h3 className="text-sm font-bold text-slate-900">Company & Website</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Industry</label>
                <select
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {industries.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stage</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="New Enquiry">New Enquiry</option>
                  <option value="Existing Client">Existing Client</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Website Status
                </label>
                <select
                  value={form.hasWebsite ? 'yes' : 'no'}
                  onChange={(e) => setForm({ ...form, hasWebsite: e.target.value === 'yes' })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="yes">Has Website</option>
                  <option value="no">No Website Yet</option>
                </select>
              </div>
            </div>

            {form.hasWebsite && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Website URL</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="url"
                      placeholder="https://clientwebsite.com"
                      value={form.websiteUrl}
                      onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoAudit}
                    disabled={auditing}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF2F8] text-[#DB2777] border border-pink-200 text-xs font-bold hover:bg-[#EC4899] hover:text-white cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {auditing ? 'Auditing...' : 'Auto-Audit URL'}
                  </button>
                </div>
                {auditMsg && <div className="text-[11px] text-slate-600">{auditMsg}</div>}
              </div>
            )}
          </section>

          {/* Contact, Address & Multi-Contacts */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <User className="w-4 h-4 text-[#EC4899]" />
              <h3 className="text-sm font-bold text-slate-900">Contacts & Address</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Primary Contact"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="email"
                placeholder="Email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="text"
                placeholder="WhatsApp Phone"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Company Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            {/* Additional Contacts */}
            <div className="pt-2 border-t border-slate-100 space-y-2.5">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#EC4899]" />
                Additional Stakeholders ({form.contacts.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                <input
                  type="text"
                  placeholder="Name"
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Role (e.g. CMO)"
                  value={newContact.role}
                  onChange={(e) => setNewContact({ ...newContact, role: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newContact.email}
                  onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newContact.name.trim()) return;
                    setForm((prev) => ({
                      ...prev,
                      contacts: [...prev.contacts, { id: `ct-${Date.now()}`, ...newContact }],
                    }));
                    setNewContact({ name: '', role: '', email: '', phone: '' });
                  }}
                  className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {form.contacts.map((ct) => (
                <div
                  key={ct.id}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                >
                  <span>
                    <strong>{ct.name}</strong> {ct.role && `(${ct.role})`} · {ct.email || ct.phone}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        contacts: prev.contacts.filter((x) => x.id !== ct.id),
                      }))
                    }
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Brand Color & Logo */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Palette className="w-4 h-4 text-[#EC4899]" />
              <h3 className="text-sm font-bold text-slate-900">Brand Color & Logo</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="color"
                  value={form.brandColor}
                  onChange={(e) => setForm({ ...form, brandColor: e.target.value })}
                  className="w-10 h-10 rounded-xl border border-slate-200 cursor-pointer p-0.5"
                />
                {BRAND_SWATCHES.map((sw) => (
                  <button
                    type="button"
                    key={sw}
                    onClick={() => setForm({ ...form, brandColor: sw })}
                    className="w-6 h-6 rounded-full border border-slate-200 cursor-pointer"
                    style={{ backgroundColor: sw }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                <input
                  type="url"
                  placeholder="Logo URL..."
                  value={form.logoUrl.startsWith('data:') ? '' : form.logoUrl}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>
          </section>

          {/* Present Services */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Layers className="w-4 h-4 text-[#EC4899]" />
              <h3 className="text-sm font-bold text-slate-900">Present Services</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {SERVICE_OPTIONS.map((srv) => {
                const checked =
                  srv.key === 'emailHosting'
                    ? form.services.emailHosting?.enabled
                    : Boolean(form.services[srv.key]);
                return (
                  <label
                    key={srv.key}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer ${
                      checked
                        ? 'bg-[#FDF2F8] border-[#EC4899] font-semibold'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleService(srv.key)}
                      className="rounded text-[#EC4899]"
                    />
                    <span className="truncate">{srv.label}</span>
                  </label>
                );
              })}
            </div>
            {form.services.emailHosting?.enabled && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-700">Provider:</span>
                <select
                  value={form.services.emailHosting.provider || 'GSuite'}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      services: {
                        ...prev.services,
                        emailHosting: { ...prev.services.emailHosting, provider: e.target.value },
                      },
                    }))
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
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
        </div>

        {/* Right Sticky Column: Security PIN, Monthly Auto-Send & Scores */}
        <div className="space-y-4 xl:sticky xl:top-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div
              className="p-5 flex items-center gap-3"
              style={{
                backgroundColor: form.brandColor,
                color: getContrastText(form.brandColor),
              }}
            >
              <CompanyLogo
                name={form.name}
                logoUrl={form.logoUrl}
                brandColor="#FFFFFF"
                size="md"
              />
              <div>
                <div className="font-bold text-sm">{form.name}</div>
                <div className="text-xs opacity-85">{form.industry}</div>
              </div>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5 text-[#EC4899]" />
                  Client Portal PIN (Optional)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Leave blank for public link"
                  value={form.portalPin}
                  onChange={(e) => setForm({ ...form, portalPin: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                />
              </div>

              <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.monthlyAutoSend}
                  onChange={(e) => setForm({ ...form, monthlyAutoSend: e.target.checked })}
                  className="rounded text-[#EC4899]"
                />
                Schedule Monthly Stats Reminder
              </label>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">SEO</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.seo}
                    onChange={(e) => setForm({ ...form, seo: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">AEO</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.aeo}
                    onChange={(e) => setForm({ ...form, aeo: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">AI Vis.</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.aiVisibility}
                    onChange={(e) => setForm({ ...form, aiVisibility: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white font-bold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
