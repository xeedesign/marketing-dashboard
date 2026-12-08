import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Flame,
  FolderKanban,
  Globe,
  Layers,
  LayoutGrid,
  List,
  Lock,
  MapPin,
  MessageCircle,
  MessageSquarePlus,
  Plus,
  Search,
  Sparkles,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { SERVICE_OPTIONS } from '../data/initialData';
import {
  buildClientUrl,
  DEFAULT_SERVICES,
  useDashboard,
} from '../context/DashboardContext';
import CompanyLogo from './CompanyLogo';
import { ScoreRing } from './Charts';
import { darkenHex, getContrastText, hexWithAlpha } from '../utils/color';

const SERVICE_DESCRIPTIONS = {
  logo: 'Memorable, scalable brand mark & vector files for web, print, and social.',
  brandGuidelines: 'Consistent typography, color system, and visual rules across all touchpoints.',
  website: 'High-converting, fast, mobile-first website built to capture enquiries.',
  emailHosting: 'Professional @yourcompany.com email setup (GSuite, Microsoft, or Zoho).',
  companyProfile: 'Executive PDF & digital pitch deck to win enterprise clients & partners.',
  video: 'Short-form reels, brand intro, or product explainer videos that build trust.',
  seo: 'On-page & technical search optimization so customers find you on Google.',
  emailSignature: 'Branded HTML email signatures for every team member.',
  aiSearch: 'AEO & structured schema so ChatGPT, Perplexity, and Google AI recommend you.',
  software: 'Custom CRM, booking, or automation tools tailored to your workflow.',
};

const SEVERITY_STYLES = {
  Critical: 'bg-rose-50 text-rose-700 border-rose-200',
  High: 'bg-amber-50 text-amber-700 border-amber-200',
  Medium: 'bg-sky-50 text-sky-700 border-sky-200',
};

const CLIENT_TABS = [
  { id: 'dashboard', label: 'Brand Dashboard', icon: LayoutGrid },
  { id: 'assets', label: 'Brand Assets', icon: Layers },
  { id: 'leads', label: 'Manage Leads', icon: Users },
  { id: 'jobs', label: 'Manage Jobs', icon: Briefcase },
  { id: 'subscriptions', label: 'Manage Subscriptions', icon: CreditCard },
];

export default function BrandedClientPage({ slug, onBackToDashboard }) {
  const {
    companies,
    links,
    leads,
    teamMembers,
    recordLinkVisit,
    addLead,
    updateLeadStatus,
    addLeadActivity,
    addLeadMeeting,
    addCompanyJob,
    updateCompanyJobStatus,
    updateCompanyJob,
    addCompanySubscription,
  } = useDashboard();

  const loggedRef = useRef('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedHex, setCopiedHex] = useState(false);
  const [requestedServices, setRequestedServices] = useState([]);
  const [pinInput, setPinInput] = useState('');
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');

  // Advanced Manage Leads state
  const [leadView, setLeadView] = useState('kanban');
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('all');
  const [showAddLead, setShowAddLead] = useState(false);
  const [leadForm, setLeadForm] = useState({
    name: '',
    email: '',
    phone: '',
    source: 'Brand Portal',
    priority: 'Warm',
    followUpDate: new Date().toISOString().slice(0, 10),
  });
  const [meetingLead, setMeetingLead] = useState(null);
  const [meetingForm, setMeetingForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    time: '11:00',
    topic: '',
    link: '',
  });
  const [timelineLeadId, setTimelineLeadId] = useState(null);
  const [timelineNote, setTimelineNote] = useState('');

  // Advanced Manage Jobs state
  const [jobView, setJobView] = useState('board');
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('all');
  const [showAddJob, setShowAddJob] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: '',
    category: 'Website',
    assignee: '',
    dueDate: new Date().toISOString().slice(0, 10),
  });
  const [feedbackJobId, setFeedbackJobId] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');

  const [subForm, setSubForm] = useState({
    category: 'Email Hosting',
    name: '',
    provider: 'GSuite',
    billingCycle: 'Monthly',
    renewalDate: '',
  });

  const link = links.find((l) => l.slug === slug);
  const company = link
    ? companies.find((c) => c.id === link.companyId)
    : companies.find((c) => c.slug === slug);

  useEffect(() => {
    if (company && loggedRef.current !== slug) {
      loggedRef.current = slug;
      recordLinkVisit(slug, 'Branded Client Link', 'Viewed Branded Portal');
    }
  }, [slug, company, recordLinkVisit]);

  if (!company) {
    return (
      <div className="min-h-screen bg-[#FAFAFB] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md shadow-sm space-y-4">
          <h1 className="text-xl font-bold text-slate-900">Branded Link Not Found</h1>
          <p className="text-sm text-slate-500">
            The client link <code className="font-mono text-slate-700">#c/{slug}</code> could not
            be matched to an active company.
          </p>
          <button
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Xeedesign Dashboard
          </button>
        </div>
      </div>
    );
  }

  const brandColor = company.brandColor || '#EC4899';
  const contrastText = getContrastText(brandColor);

  if (company.portalPin && !pinUnlocked) {
    return (
      <div className="min-h-screen bg-[#FAFAFB] flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-200/80 shadow-xl p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-slate-50 border border-slate-200">
            <Lock className="w-5 h-5" style={{ color: brandColor }} />
          </div>
          <CompanyLogo
            name={company.name}
            logoUrl={company.logoUrl}
            brandColor={brandColor}
            size="xl"
            className="mx-auto"
          />
          <div>
            <h1 className="text-lg font-extrabold text-slate-900">{company.name}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Enter your portal PIN to view your brand overview.
            </p>
          </div>
          {pinError && (
            <div className="text-xs font-semibold text-rose-600 bg-rose-50 p-2.5 rounded-xl">
              {pinError}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput.trim() === company.portalPin) {
                setPinUnlocked(true);
                setPinError('');
              } else {
                setPinError('Incorrect PIN. Please try again.');
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              required
              placeholder="Enter PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-center font-mono text-sm tracking-widest focus:outline-none focus:ring-2"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
              style={{ backgroundColor: brandColor, color: contrastText }}
            >
              Unlock Brand Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  const companyLeads = leads.filter((l) => l.companyId === company.id);
  const companyJobs = company.jobs || [];
  const companySubs = company.subscriptions || [];
  const services = company.services || DEFAULT_SERVICES;
  const fullUrl = buildClientUrl(slug);
  const auditIssues = company.auditIssues || [];
  const fixPlan = company.fixPlan || [];

  const activeServices = SERVICE_OPTIONS.filter((s) =>
    s.key === 'emailHosting' ? services.emailHosting?.enabled : Boolean(services[s.key])
  );
  const missingServices = SERVICE_OPTIONS.filter((s) =>
    s.key === 'emailHosting' ? !services.emailHosting?.enabled : !services[s.key]
  );
  const completenessPct = Math.round((activeServices.length / SERVICE_OPTIONS.length) * 100);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(fullUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  const handleRequestService = (srv) => {
    if (!requestedServices.includes(srv.key)) {
      setRequestedServices((prev) => [...prev, srv.key]);
    }
    recordLinkVisit(slug, 'Branded Client Link', `Requested Service: ${srv.label}`);
  };

  const handleWhatsappCta = (customText) => {
    recordLinkVisit(slug, 'Branded Client Link', 'Clicked WhatsApp CTA');
    const missingList = missingServices.map((m) => m.label).join(', ');
    const text =
      customText ||
      `Hi Xeedesign team, reviewing ${company.name}'s Brand Portal. We'd love help with: ${
        missingList || 'upgrading our brand & website'
      }.`;
    if (company.contactPhone) {
      const digits = company.contactPhone.replace(/[^0-9]/g, '');
      window.open(
        `https://wa.me/${digits}?text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900">
      {/* Aesthetic Luxury Hero Header */}
      <header
        className="relative pb-28 pt-6 px-4 sm:px-8 overflow-hidden"
        style={{
          background: `radial-gradient(circle at 80% 10%, ${hexWithAlpha(
            '#FFFFFF',
            0.22
          )} 0%, transparent 45%), linear-gradient(135deg, ${darkenHex(
            brandColor,
            0.32
          )} 0%, ${brandColor} 100%)`,
          color: contrastText,
        }}
      >
        <div className="max-w-6xl mx-auto relative z-10">
          {/* Top Utility Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/15">
            <div className="flex items-center gap-3.5">
              <CompanyLogo
                name={company.name}
                logoUrl={company.logoUrl}
                brandColor="#FFFFFF"
                size="md"
                className="ring-2 ring-white/40 shadow-md"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold tracking-tight">{company.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wider">
                    {company.industry}
                  </span>
                </div>
                {company.address && (
                  <div className="text-xs opacity-80 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" /> {company.address}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-xs text-xs font-semibold transition-colors cursor-pointer"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUrl ? 'Copied' : 'Share'}
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-xs text-xs font-semibold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Save PDF
              </button>
              <button
                onClick={onBackToDashboard}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-xs text-xs font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Xeedesign Admin
              </button>
            </div>
          </div>

          {/* Hero Title */}
          <div className="pt-9 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[11px] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Brand Readiness & Services Portal · Curated by Xeedesign
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {company.name} Brand & Digital Checklist
              </h1>
              <p className="text-sm opacity-90 leading-relaxed">
                See what brand essentials are already in place for {company.name} — and the key
                digital gaps Xeedesign can build or fix for you.
              </p>
              {company.hasWebsite !== false && company.websiteUrl ? (
                <div className="inline-flex items-center gap-1.5 text-xs opacity-90 pt-1">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{company.websiteUrl}</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 text-xs bg-white/20 px-3 py-1 rounded-full mt-1 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>No Website Detected — Opportunity Available</span>
                </div>
              )}
            </div>

            <button
              onClick={() => handleWhatsappCta()}
              className="no-print inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white text-slate-900 text-xs font-extrabold shadow-xl hover:scale-[1.02] transition-transform cursor-pointer shrink-0"
            >
              <MessageCircle className="w-4 h-4" style={{ color: brandColor }} />
              Let’s Upgrade {company.name}
            </button>
          </div>
        </div>
      </header>

      {/* Main Overlapping Luxury Surface */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 -mt-20 pb-16 space-y-6 relative z-20">
        <div className="bg-white rounded-[28px] border border-slate-200/80 shadow-xl p-6 sm:p-10 space-y-9">
          {/* Floating Segmented Tab Bar */}
          <div className="no-print flex flex-wrap items-center gap-2 pb-6 border-b border-slate-100">
            {CLIENT_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'shadow-md'
                      : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70'
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: brandColor, color: contrastText }
                      : undefined
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* ============================================================ */}
          {/* TAB 1: BRAND DASHBOARD (Present vs Missing Services)         */}
          {/* ============================================================ */}
          {activeTab === 'dashboard' && (
            <div className="space-y-9 animate-fade-slide">
              {/* Brand Readiness Summary Card */}
              <div
                className="rounded-3xl border p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6"
                style={{
                  backgroundColor: hexWithAlpha(brandColor, 0.04),
                  borderColor: hexWithAlpha(brandColor, 0.18),
                }}
              >
                <div className="flex items-center gap-6">
                  <ScoreRing
                    label="Brand Readiness"
                    score={completenessPct}
                    color={brandColor}
                  />
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Brand & Digital Checklist
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                      {activeServices.length} of {SERVICE_OPTIONS.length} Essentials Active
                    </h2>
                    <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
                      {missingServices.length > 0
                        ? `${company.name} is missing ${missingServices.length} high-impact brand & digital essentials that Xeedesign can set up and manage for you.`
                        : `${company.name} has all 10 brand & digital essentials active!`}
                    </p>
                  </div>
                </div>

                {missingServices.length > 0 && (
                  <button
                    onClick={() => handleWhatsappCta()}
                    className="no-print px-5 py-3 rounded-2xl text-xs font-bold shadow-md hover:opacity-95 cursor-pointer shrink-0"
                    style={{ backgroundColor: brandColor, color: contrastText }}
                  >
                    Get Missing {missingServices.length} Items →
                  </button>
                )}
              </div>

              {/* Missing Services — Things They Are NOT Doing That Xeedesign Can Provide */}
              {missingServices.length > 0 && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        What {company.name} Is Missing (Xeedesign Can Provide)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Select any missing service below to request setup or a quick walkthrough
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
                      {missingServices.length} Opportunities
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {missingServices.map((srv) => {
                      const isRequested = requestedServices.includes(srv.key);
                      return (
                        <div
                          key={srv.key}
                          className="rounded-2xl border border-slate-200/90 bg-white p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-slate-900">{srv.label}</span>
                              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[10px] font-bold">
                                Not Active
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">
                              {SERVICE_DESCRIPTIONS[srv.key]}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRequestService(srv)}
                            className={`no-print w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              isRequested
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {isRequested ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Requested from Xeedesign
                              </>
                            ) : (
                              <>
                                Request {srv.label}
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Present Services — What They Already Have */}
              <section className="space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    What {company.name} Already Has ({activeServices.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Active brand & digital components currently in place
                  </p>
                </div>

                {activeServices.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
                    None of the 10 brand essentials are active yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {activeServices.map((srv) => (
                      <div
                        key={srv.key}
                        className="p-4 rounded-2xl border flex flex-col justify-between gap-2"
                        style={{
                          borderColor: hexWithAlpha(brandColor, 0.35),
                          backgroundColor: hexWithAlpha(brandColor, 0.04),
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">{srv.label}</span>
                          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: brandColor }} />
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {srv.key === 'emailHosting'
                            ? `Provider: ${services.emailHosting?.provider || 'GSuite'}`
                            : 'Active'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Website Gaps & How Xeedesign Fixes Them (No Traffic Stats) */}
              {(company.hasWebsite === false || auditIssues.length > 0 || fixPlan.length > 0) && (
                <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="rounded-2xl border border-slate-200/80 p-6 space-y-4">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <h3 className="text-sm font-bold text-slate-900">
                        Website & Digital Gaps Found
                      </h3>
                    </div>

                    {company.hasWebsite === false && (
                      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
                        No active website detected for {company.name}. Customers searching online
                        cannot find or contact you.
                      </div>
                    )}

                    <div className="space-y-3">
                      {auditIssues.map((issue, i) => (
                        <div
                          key={i}
                          className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900">{issue.title}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                SEVERITY_STYLES[issue.severity] || SEVERITY_STYLES.High
                              }`}
                            >
                              {issue.severity}
                            </span>
                          </div>
                          {issue.impact && (
                            <p className="text-xs text-slate-600 leading-relaxed">{issue.impact}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="rounded-2xl border p-6 flex flex-col justify-between space-y-5"
                    style={{
                      backgroundColor: hexWithAlpha(brandColor, 0.04),
                      borderColor: hexWithAlpha(brandColor, 0.22),
                    }}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Wrench className="w-4 h-4" style={{ color: brandColor }} />
                        <h3 className="text-sm font-bold text-slate-900">
                          How Xeedesign Can Fix & Upgrade This
                        </h3>
                      </div>

                      {fixPlan.length === 0 ? (
                        <p className="text-xs text-slate-600">
                          We can design, build, and launch your missing brand & web essentials end
                          to end.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {fixPlan.map((step, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                              <span
                                className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                                style={{ backgroundColor: brandColor, color: contrastText }}
                              >
                                {idx + 1}
                              </span>
                              <p className="text-xs text-slate-800 font-medium leading-relaxed pt-0.5">
                                {step}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleWhatsappCta()}
                      className="no-print w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold cursor-pointer transition-opacity hover:opacity-90"
                      style={{ backgroundColor: brandColor, color: contrastText }}
                    >
                      <MessageCircle className="w-4 h-4" />
                      Discuss With Xeedesign on WhatsApp
                    </button>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* ============================================================ */}
          {/* TAB 2: BRAND ASSETS                                          */}
          {/* ============================================================ */}
          {activeTab === 'assets' && (
            <div className="space-y-6 animate-fade-slide">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-slate-200/80 p-6 space-y-5">
                  <h3 className="text-sm font-bold text-slate-900">Brand Identity Kit</h3>
                  <div className="flex items-center gap-5 p-5 rounded-2xl bg-slate-50 border border-slate-100">
                    <CompanyLogo
                      name={company.name}
                      logoUrl={company.logoUrl}
                      brandColor={brandColor}
                      size="xl"
                    />
                    <div className="space-y-1.5">
                      <div className="text-base font-extrabold text-slate-900">{company.name}</div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(brandColor);
                          setCopiedHex(true);
                          setTimeout(() => setCopiedHex(false), 1500);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200 cursor-pointer"
                      >
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: brandColor }}
                        />
                        {copiedHex ? 'Copied Hex!' : brandColor}
                      </button>
                      {company.address && (
                        <div className="text-xs text-slate-500 flex items-center gap-1 pt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{company.address}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 p-6 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FolderKanban className="w-4 h-4" style={{ color: brandColor }} />
                    Deliverables & Brand Files
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(company.assets || []).length === 0 ? (
                      <p className="text-xs text-slate-500">No brand assets uploaded yet.</p>
                    ) : (
                      company.assets.map((asset) => (
                        <span
                          key={asset}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" style={{ color: brandColor }} />
                          {asset}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Brand Asset Checklist (Missing vs Ready) */}
              <div className="rounded-2xl border border-slate-200/80 p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Essential Brand Assets Checklist
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {['logo', 'brandGuidelines', 'companyProfile', 'emailSignature'].map((key) => {
                    const srv = SERVICE_OPTIONS.find((s) => s.key === key);
                    const hasIt = Boolean(services[key]);
                    const isReq = requestedServices.includes(key);
                    return (
                      <div
                        key={key}
                        className="p-4 rounded-xl border border-slate-200/80 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{srv?.label}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              hasIt
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-600'
                            }`}
                          >
                            {hasIt ? 'Ready' : 'Missing'}
                          </span>
                        </div>
                        {!hasIt && (
                          <button
                            type="button"
                            onClick={() => handleRequestService(srv)}
                            className="no-print py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                          >
                            {isReq ? '✓ Requested' : `Request ${srv?.label}`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================ */}
          {/* TAB 3: ADVANCED MANAGE LEADS                                 */}
          {/* ============================================================ */}
          {activeTab === 'leads' && (() => {
            const today = new Date().toISOString().slice(0, 10);
            const statuses = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
            const filteredClientLeads = companyLeads.filter((l) => {
              if (leadStatusFilter !== 'all' && l.status !== leadStatusFilter) return false;
              if (leadSearch.trim()) {
                const q = leadSearch.toLowerCase();
                return (
                  l.name?.toLowerCase().includes(q) ||
                  l.email?.toLowerCase().includes(q) ||
                  l.phone?.toLowerCase().includes(q) ||
                  l.source?.toLowerCase().includes(q)
                );
              }
              return true;
            });
            const activeTimelineLead = timelineLeadId
              ? companyLeads.find((l) => l.id === timelineLeadId)
              : null;

            const exportClientLeadsCsv = () => {
              const headers = ['Name', 'Email', 'Phone', 'Source', 'Priority', 'Status', 'Follow-up'];
              const rows = filteredClientLeads.map((l) =>
                [l.name, l.email, l.phone, l.source, l.priority || 'Warm', l.status, l.followUpDate]
                  .map((v) => `"${v || ''}"`)
                  .join(',')
              );
              const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
                type: 'text/csv;charset=utf-8;',
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${company.slug}-leads.csv`;
              a.click();
              URL.revokeObjectURL(url);
            };

            return (
              <div className="space-y-6 animate-fade-slide">
                {/* Lead KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl border border-slate-200/80 p-4">
                    <div className="text-[11px] text-slate-500 font-medium">Total Leads</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {companyLeads.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 p-4">
                    <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                      <Flame className="w-3 h-3 text-rose-500" /> Hot Priority
                    </div>
                    <div className="text-2xl font-extrabold text-rose-600 mt-1">
                      {companyLeads.filter((l) => l.priority === 'Hot').length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 p-4">
                    <div className="text-[11px] text-slate-500 font-medium">Meetings</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {companyLeads.filter((l) => l.meeting).length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 p-4">
                    <div className="text-[11px] text-slate-500 font-medium">Converted</div>
                    <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                      {companyLeads.filter((l) => l.status === 'Converted').length}
                    </div>
                  </div>
                </div>

                {/* Filter Pills + Search + Actions */}
                <div className="rounded-2xl border border-slate-200/80 overflow-hidden">
                  <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap items-center gap-2">
                    {[
                      { id: 'all', label: 'All', count: companyLeads.length },
                      ...statuses.map((s) => ({
                        id: s,
                        label: s,
                        count: companyLeads.filter((l) => l.status === s).length,
                      })),
                    ].map((tab) => {
                      const active = leadStatusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setLeadStatusFilter(tab.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                            active ? 'text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                          }`}
                          style={active ? { backgroundColor: brandColor, color: contrastText } : undefined}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              active ? 'bg-white/20' : 'bg-white text-slate-500'
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-[200px] max-w-xs">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search leads..."
                        value={leadSearch}
                        onChange={(e) => setLeadSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                        <button
                          onClick={() => setLeadView('kanban')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer ${
                            leadView === 'kanban' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                          }`}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" /> Pipeline
                        </button>
                        <button
                          onClick={() => setLeadView('table')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer ${
                            leadView === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                          }`}
                        >
                          <List className="w-3.5 h-3.5" /> Table
                        </button>
                      </div>
                      <button
                        onClick={exportClientLeadsCsv}
                        disabled={filteredClientLeads.length === 0}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> CSV
                      </button>
                      <button
                        onClick={() => setShowAddLead((v) => !v)}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: brandColor, color: contrastText }}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Lead
                      </button>
                    </div>
                  </div>

                  {showAddLead && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!leadForm.name.trim()) return;
                        addLead({ ...leadForm, companyId: company.id });
                        setLeadForm({
                          name: '',
                          email: '',
                          phone: '',
                          source: 'Brand Portal',
                          priority: 'Warm',
                          followUpDate: today,
                        });
                        setShowAddLead(false);
                      }}
                      className="p-5 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Lead Name *"
                        value={leadForm.name}
                        onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <input
                        type="email"
                        placeholder="Email"
                        value={leadForm.email}
                        onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Phone / WhatsApp"
                        value={leadForm.phone}
                        onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <select
                        value={leadForm.priority}
                        onChange={(e) => setLeadForm({ ...leadForm, priority: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                      >
                        <option value="Hot">Hot Priority</option>
                        <option value="Warm">Warm Priority</option>
                        <option value="Cold">Cold Priority</option>
                      </select>
                      <input
                        type="date"
                        value={leadForm.followUpDate}
                        onChange={(e) => setLeadForm({ ...leadForm, followUpDate: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: brandColor, color: contrastText }}
                      >
                        Save Lead
                      </button>
                    </form>
                  )}

                  {filteredClientLeads.length === 0 ? (
                    <div className="text-center py-10 text-xs text-slate-500">
                      No leads found for {company.name}.
                    </div>
                  ) : leadView === 'kanban' ? (
                    <div className="p-4 overflow-x-auto">
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 min-w-[820px]">
                        {statuses.map((st) => {
                          const list = filteredClientLeads.filter((l) => l.status === st);
                          return (
                            <div
                              key={st}
                              className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3 space-y-2.5 min-h-[220px]"
                            >
                              <div className="flex items-center justify-between text-xs font-bold text-slate-700 px-1">
                                <span>{st}</span>
                                <span className="text-slate-400">{list.length}</span>
                              </div>
                              {list.map((lead) => (
                                <div
                                  key={lead.id}
                                  className="bg-white rounded-xl border border-slate-200/80 p-3 space-y-2 shadow-2xs"
                                >
                                  <div className="flex items-start justify-between gap-1">
                                    <div>
                                      <div className="text-xs font-bold text-slate-900">
                                        {lead.name}
                                      </div>
                                      <div className="text-[11px] text-slate-400">
                                        {lead.phone || lead.email || lead.source}
                                      </div>
                                    </div>
                                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-700">
                                      {lead.priority || 'Warm'}
                                    </span>
                                  </div>
                                  {lead.meeting && (
                                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/60 text-[10px]">
                                      <div className="font-bold text-slate-800 truncate">
                                        {lead.meeting.topic}
                                      </div>
                                      <div className="text-slate-500">
                                        {lead.meeting.date} · {lead.meeting.time}
                                      </div>
                                    </div>
                                  )}
                                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                                    <select
                                      value={lead.status}
                                      onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                                      className="px-1.5 py-1 rounded border border-slate-200 text-[10px] font-semibold bg-slate-50"
                                    >
                                      {statuses.map((opt) => (
                                        <option key={opt} value={opt}>
                                          {opt}
                                        </option>
                                      ))}
                                    </select>
                                    <div className="flex items-center gap-1">
                                      <button
                                        onClick={() => setTimelineLeadId(lead.id)}
                                        className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
                                        title="Notes"
                                      >
                                        <MessageSquarePlus className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => setMeetingLead(lead)}
                                        className="p-1 rounded hover:bg-slate-100 cursor-pointer"
                                        style={{ color: brandColor }}
                                        title="Schedule Meeting"
                                      >
                                        <CalendarPlus className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
                          <tr>
                            <th className="px-5 py-3 font-semibold">Lead</th>
                            <th className="px-5 py-3 font-semibold">Priority</th>
                            <th className="px-5 py-3 font-semibold">Meeting</th>
                            <th className="px-5 py-3 font-semibold">Status</th>
                            <th className="px-5 py-3 font-semibold">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredClientLeads.map((lead) => (
                            <tr key={lead.id}>
                              <td className="px-5 py-3.5">
                                <div className="font-bold text-slate-900">{lead.name}</div>
                                <div className="text-slate-400">
                                  {lead.email || lead.phone} · {lead.source}
                                </div>
                              </td>
                              <td className="px-5 py-3.5 font-semibold text-slate-700">
                                {lead.priority || 'Warm'}
                              </td>
                              <td className="px-5 py-3.5">
                                {lead.meeting ? (
                                  <span
                                    className="inline-flex items-center gap-1 font-semibold"
                                    style={{ color: brandColor }}
                                  >
                                    <Clock className="w-3 h-3" /> {lead.meeting.topic} ({lead.meeting.date})
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => setMeetingLead(lead)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold cursor-pointer"
                                  >
                                    <CalendarPlus className="w-3 h-3" /> Add Meeting
                                  </button>
                                )}
                              </td>
                              <td className="px-5 py-3.5">
                                <select
                                  value={lead.status}
                                  onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                                  className="px-2.5 py-1 rounded-full border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                                >
                                  {statuses.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="px-5 py-3.5">
                                <button
                                  onClick={() => setTimelineLeadId(lead.id)}
                                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                                  title="Notes"
                                >
                                  <MessageSquarePlus className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Inline Schedule Meeting Panel */}
                {meetingLead && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900">
                        Schedule Meeting · {meetingLead.name}
                      </h4>
                      <button
                        onClick={() => setMeetingLead(null)}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!meetingForm.topic.trim()) return;
                        addLeadMeeting(meetingLead.id, meetingForm);
                        setMeetingLead(null);
                      }}
                      className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Meeting Topic *"
                        value={meetingForm.topic}
                        onChange={(e) => setMeetingForm({ ...meetingForm, topic: e.target.value })}
                        className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <input
                        type="date"
                        required
                        value={meetingForm.date}
                        onChange={(e) => setMeetingForm({ ...meetingForm, date: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: brandColor, color: contrastText }}
                      >
                        Save Meeting
                      </button>
                    </form>
                  </div>
                )}

                {/* Inline Activity Timeline Panel */}
                {activeTimelineLead && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900">
                        Activity Timeline · {activeTimelineLead.name}
                      </h4>
                      <button
                        onClick={() => setTimelineLeadId(null)}
                        className="text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!timelineNote.trim()) return;
                        addLeadActivity(activeTimelineLead.id, timelineNote);
                        setTimelineNote('');
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        placeholder="Add call or follow-up note..."
                        value={timelineNote}
                        onChange={(e) => setTimelineNote(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: brandColor, color: contrastText }}
                      >
                        Add Note
                      </button>
                    </form>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {(activeTimelineLead.activities || []).map((act) => (
                        <div
                          key={act.id}
                          className="p-2.5 rounded-xl bg-white border border-slate-100 flex justify-between text-xs"
                        >
                          <span className="text-slate-800">{act.text}</span>
                          <span className="text-slate-400 text-[11px]">{act.timestamp}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* ============================================================ */}
          {/* TAB 4: ADVANCED MANAGE JOBS                                  */}
          {/* ============================================================ */}
          {activeTab === 'jobs' && (() => {
            const jobStatuses = ['In Progress', 'Review', 'Completed'];
            const today = new Date().toISOString().slice(0, 10);
            const filteredJobs = companyJobs.filter((j) => {
              if (jobStatusFilter !== 'all' && j.status !== jobStatusFilter) return false;
              if (jobSearch.trim()) {
                const q = jobSearch.toLowerCase();
                return (
                  j.title?.toLowerCase().includes(q) ||
                  j.category?.toLowerCase().includes(q) ||
                  j.assignee?.toLowerCase().includes(q)
                );
              }
              return true;
            });

            return (
              <div className="space-y-6 animate-fade-slide">
                {/* Job KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl border border-slate-200/80 p-4">
                    <div className="text-[11px] text-slate-500 font-medium">Total Jobs</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {companyJobs.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 p-4">
                    <div className="text-[11px] text-slate-500 font-medium">In Progress</div>
                    <div className="text-2xl font-extrabold text-amber-600 mt-1">
                      {companyJobs.filter((j) => j.status === 'In Progress').length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 p-4">
                    <div className="text-[11px] text-slate-500 font-medium">Ready for Review</div>
                    <div className="text-2xl font-extrabold text-indigo-600 mt-1">
                      {companyJobs.filter((j) => j.status === 'Review').length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 p-4">
                    <div className="text-[11px] text-slate-500 font-medium">Approved</div>
                    <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                      {companyJobs.filter((j) => j.approvalStatus === 'Approved').length}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 overflow-hidden">
                  <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap items-center gap-2">
                    {[
                      { id: 'all', label: 'All Jobs', count: companyJobs.length },
                      ...jobStatuses.map((s) => ({
                        id: s,
                        label: s,
                        count: companyJobs.filter((j) => j.status === s).length,
                      })),
                    ].map((tab) => {
                      const active = jobStatusFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setJobStatusFilter(tab.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                            active ? 'text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                          }`}
                          style={active ? { backgroundColor: brandColor, color: contrastText } : undefined}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              active ? 'bg-white/20' : 'bg-white text-slate-500'
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-[200px] max-w-xs">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search jobs, category, assignee..."
                        value={jobSearch}
                        onChange={(e) => setJobSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                        <button
                          onClick={() => setJobView('board')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer ${
                            jobView === 'board' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                          }`}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" /> Board
                        </button>
                        <button
                          onClick={() => setJobView('list')}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer ${
                            jobView === 'list' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                          }`}
                        >
                          <List className="w-3.5 h-3.5" /> List
                        </button>
                      </div>
                      <button
                        onClick={() => setShowAddJob((v) => !v)}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: brandColor, color: contrastText }}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Job
                      </button>
                    </div>
                  </div>

                  {showAddJob && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!jobForm.title.trim()) return;
                        addCompanyJob(company.id, jobForm);
                        setJobForm({ title: '', category: 'Website', assignee: '', dueDate: today });
                        setShowAddJob(false);
                      }}
                      className="p-5 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Job title *"
                        value={jobForm.title}
                        onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                        className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <select
                        value={jobForm.category}
                        onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      >
                        {SERVICE_OPTIONS.map((s) => (
                          <option key={s.key} value={s.label}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={jobForm.assignee}
                        onChange={(e) => setJobForm({ ...jobForm, assignee: e.target.value })}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                      >
                        <option value="">Assign Team</option>
                        {(teamMembers || []).map((m) => (
                          <option key={m.id} value={m.name}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                        style={{ backgroundColor: brandColor, color: contrastText }}
                      >
                        Save Job
                      </button>
                    </form>
                  )}

                  {filteredJobs.length === 0 ? (
                    <div className="text-center py-10 text-xs text-slate-500">
                      No jobs found for {company.name}.
                    </div>
                  ) : jobView === 'board' ? (
                    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                      {jobStatuses.map((st) => {
                        const list = filteredJobs.filter((j) => j.status === st);
                        return (
                          <div
                            key={st}
                            className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-3 min-h-[220px]"
                          >
                            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                              <span>{st}</span>
                              <span className="text-slate-400">{list.length}</span>
                            </div>
                            {list.map((job) => {
                              const isOverdue =
                                job.dueDate && job.dueDate < today && job.status !== 'Completed';
                              return (
                                <div
                                  key={job.id}
                                  className="bg-white rounded-xl border border-slate-200/80 p-3.5 space-y-2.5 shadow-2xs"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="text-xs font-bold text-slate-900">
                                      {job.title}
                                    </div>
                                    {job.approvalStatus && job.approvalStatus !== 'Pending' && (
                                      <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                          job.approvalStatus === 'Approved'
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'bg-rose-50 text-rose-700'
                                        }`}
                                      >
                                        {job.approvalStatus}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                                    <span>{job.category}</span>
                                    <span className={isOverdue ? 'text-rose-600 font-bold' : ''}>
                                      {isOverdue ? `Overdue (${job.dueDate})` : job.dueDate}
                                    </span>
                                  </div>
                                  {job.assignee && (
                                    <div className="text-[11px] text-slate-600 inline-flex items-center gap-1">
                                      <User className="w-3 h-3 text-slate-400" /> {job.assignee}
                                    </div>
                                  )}
                                  {job.clientNote && (
                                    <div className="p-2 rounded-lg bg-rose-50 text-[11px] text-rose-700">
                                      Note: {job.clientNote}
                                    </div>
                                  )}
                                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
                                    <div className="flex gap-1">
                                      <button
                                        onClick={() =>
                                          updateCompanyJob(company.id, job.id, {
                                            approvalStatus: 'Approved',
                                          })
                                        }
                                        className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold cursor-pointer"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        onClick={() => {
                                          setFeedbackJobId(job.id);
                                          setFeedbackText(job.clientNote || '');
                                        }}
                                        className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-bold cursor-pointer"
                                      >
                                        Changes
                                      </button>
                                    </div>
                                    <select
                                      value={job.status}
                                      onChange={(e) =>
                                        updateCompanyJobStatus(company.id, job.id, e.target.value)
                                      }
                                      className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[10px] font-semibold"
                                    >
                                      {jobStatuses.map((opt) => (
                                        <option key={opt} value={opt}>
                                          {opt}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {filteredJobs.map((job) => (
                        <div
                          key={job.id}
                          className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70"
                        >
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-slate-900">{job.title}</span>
                              {job.approvalStatus && job.approvalStatus !== 'Pending' && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    job.approvalStatus === 'Approved'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-rose-50 text-rose-700'
                                  }`}
                                >
                                  {job.approvalStatus}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                              <span>{job.category}</span>
                              {job.assignee && <span>· {job.assignee}</span>}
                              <span>· Due {job.dueDate}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                updateCompanyJob(company.id, job.id, { approvalStatus: 'Approved' })
                              }
                              className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                setFeedbackJobId(job.id);
                                setFeedbackText(job.clientNote || '');
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                            >
                              Request Changes
                            </button>
                            <select
                              value={job.status}
                              onChange={(e) =>
                                updateCompanyJobStatus(company.id, job.id, e.target.value)
                              }
                              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold cursor-pointer"
                            >
                              {jobStatuses.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Inline Change Request Note */}
                {feedbackJobId && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      updateCompanyJob(company.id, feedbackJobId, {
                        approvalStatus: 'Changes Requested',
                        clientNote: feedbackText.trim(),
                      });
                      setFeedbackJobId(null);
                      setFeedbackText('');
                    }}
                    className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-wrap gap-2"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Describe the changes requested..."
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-rose-200 bg-white text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Submit Change Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackJobId(null)}
                      className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </form>
                )}
              </div>
            );
          })()}

          {/* ============================================================ */}
          {/* TAB 5: MANAGE SUBSCRIPTIONS                                  */}
          {/* ============================================================ */}
          {activeTab === 'subscriptions' && (
            <div className="space-y-6 animate-fade-slide">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!subForm.name.trim()) return;
                  addCompanySubscription(company.id, subForm);
                  setSubForm({
                    category: 'Email Hosting',
                    name: '',
                    provider: 'GSuite',
                    billingCycle: 'Monthly',
                    renewalDate: '',
                  });
                }}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <select
                  value={subForm.category}
                  onChange={(e) => setSubForm({ ...subForm, category: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                >
                  <option value="Email Hosting">Email Hosting</option>
                  <option value="Website & Hosting">Website & Hosting</option>
                  <option value="SEO & Marketing">SEO & Marketing</option>
                  <option value="Software & Tools">Software & Tools</option>
                  <option value="Domain & SSL">Domain & SSL</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Subscription name *"
                  value={subForm.name}
                  onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder="Provider (GSuite, Zoho, etc.)"
                  value={subForm.provider}
                  onChange={(e) => setSubForm({ ...subForm, provider: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <select
                  value={subForm.billingCycle}
                  onChange={(e) => setSubForm({ ...subForm, billingCycle: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Annual">Annual</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: brandColor, color: contrastText }}
                >
                  <Plus className="w-3.5 h-3.5" /> Add Subscription
                </button>
              </form>

              {companySubs.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 bg-slate-50 rounded-2xl">
                  No subscriptions recorded for {company.name} yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {companySubs.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-5 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-slate-900">{sub.name}</span>
                          {sub.category && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                              {sub.category}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          Provider: <strong>{sub.provider}</strong> · {sub.billingCycle}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Renewal: {sub.renewalDate}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                        {sub.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Shareable Link Footer */}
          <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="font-mono truncate max-w-full">{fullUrl}</span>
            <span>{company.name} · Brand Portal</span>
          </div>
        </div>

        <footer className="text-center text-xs text-slate-400">
          Prepared exclusively for {company.name} by <strong className="text-slate-600">Xeedesign</strong>
        </footer>
      </main>
    </div>
  );
}
