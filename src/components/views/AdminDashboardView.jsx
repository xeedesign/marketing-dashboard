import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  Link2,
  MousePointerClick,
  Plus,
  PlusSquare,
  Users,
} from 'lucide-react';
import { SERVICE_OPTIONS } from '../../data/initialData';
import { buildClientUrl, useDashboard } from '../../context/DashboardContext';
import KpiCard from '../KpiCard';
import CompanyLogo from '../CompanyLogo';
import Pagination from '../Pagination';
import { hexWithAlpha } from '../../utils/color';

export default function AdminDashboardView({
  selectedCompanyId,
  clientSearch = '',
  onNavigate,
  onOpenBrandedPage,
  onOpenAddClient,
}) {
  const { companies, leads, links } = useDashboard();
  const [copiedSlug, setCopiedSlug] = useState('');
  const [clientPage, setClientPage] = useState(1);

  const q = clientSearch.trim().toLowerCase();
  const visibleCompanies = companies.filter((c) => {
    if (selectedCompanyId !== 'all' && c.id !== selectedCompanyId) return false;
    if (q) {
      return (
        c.name?.toLowerCase().includes(q) ||
        c.industry?.toLowerCase().includes(q) ||
        c.contactName?.toLowerCase().includes(q) ||
        c.contactEmail?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pagedCompanies = visibleCompanies.slice((clientPage - 1) * 5, clientPage * 5);
  const newEnquiries = visibleCompanies.filter((c) => c.status !== 'Existing Client').length;
  const existingClients = visibleCompanies.filter((c) => c.status === 'Existing Client').length;
  const totalClicks = links
    .filter((l) => selectedCompanyId === 'all' || l.companyId === selectedCompanyId)
    .reduce((sum, l) => sum + l.clicks, 0);
  const visibleLeads = leads.filter(
    (l) => selectedCompanyId === 'all' || l.companyId === selectedCompanyId
  );
  const scheduledMeetings = visibleLeads.filter((l) => l.meeting).length;
  const totalActiveJobs = visibleCompanies.reduce(
    (sum, c) => sum + (c.jobs?.filter((j) => j.status !== 'Completed').length || 0),
    0
  );
  const totalSubs = visibleCompanies.reduce(
    (sum, c) => sum + (c.subscriptions?.length || 0),
    0
  );

  const handleCopy = (slug) => {
    navigator.clipboard?.writeText(buildClientUrl(slug));
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(''), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Row + Dashed "+ Add client" Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Clients & Enquiries"
          value={visibleCompanies.length}
          subtext={`${newEnquiries} new · ${existingClients} existing`}
          icon={Building2}
        />
        <KpiCard
          label="Active Jobs"
          value={totalActiveJobs}
          subtext="deliverables in progress"
          icon={Briefcase}
        />
        <KpiCard
          label="Leads & Meetings"
          value={visibleLeads.length}
          subtext={`${scheduledMeetings} scheduled meetings`}
          icon={Users}
        />
        <KpiCard
          label="Subscriptions"
          value={totalSubs}
          subtext={`${totalClicks} portal visits`}
          icon={CreditCard}
        />
        <button
          onClick={onOpenAddClient}
          className="rounded-2xl border-2 border-dashed border-slate-200 hover:border-pink-400 hover:bg-[#FDF2F8]/60 p-5 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-[#DB2777] transition-colors cursor-pointer min-h-[112px]"
        >
          <PlusSquare className="w-5 h-5" />
          <span className="text-xs font-semibold">Add client</span>
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Clients Directory Card */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Clients & Enquiries</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Quick access to each company’s Client View portal
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('clients')}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  View All
                </button>
                <button
                  onClick={onOpenAddClient}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Client
                </button>
              </div>
            </div>

            {visibleCompanies.length === 0 ? (
              <div className="px-6 py-14 text-center space-y-3">
                <p className="text-xs text-slate-500">
                  No companies found. Add your first client or enquiry to get started.
                </p>
                <button
                  onClick={onOpenAddClient}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FDF2F8] text-[#DB2777] border border-pink-200 text-xs font-bold hover:bg-[#EC4899] hover:text-white transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add First Company
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pagedCompanies.map((company) => {
                  const companyLink = links.find((l) => l.companyId === company.id);
                  const fullUrl = companyLink ? buildClientUrl(companyLink.slug) : '';
                  const activeCount = SERVICE_OPTIONS.filter((s) =>
                    s.key === 'emailHosting'
                      ? company.services?.emailHosting?.enabled
                      : Boolean(company.services?.[s.key])
                  ).length;

                  return (
                    <div
                      key={company.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <CompanyLogo
                          name={company.name}
                          logoUrl={company.logoUrl}
                          brandColor={company.brandColor}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-slate-900 truncate">
                              {company.name}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                company.status === 'Existing Client'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {company.status || 'New Enquiry'}
                            </span>
                            <span
                              className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                              style={{
                                backgroundColor: hexWithAlpha(company.brandColor, 0.12),
                                color: company.brandColor,
                              }}
                            >
                              {activeCount}/10 services
                            </span>
                          </div>
                          {companyLink ? (
                            <a
                              href={fullUrl}
                              onClick={(e) => {
                                e.preventDefault();
                                onOpenBrandedPage(companyLink.slug);
                              }}
                              className="text-xs font-mono text-[#DB2777] hover:underline truncate block mt-1"
                            >
                              {fullUrl}
                            </a>
                          ) : (
                            <p className="text-xs text-slate-400 mt-1">
                              {company.industry} · {company.contactEmail || company.contactPhone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {companyLink ? (
                          <>
                            <button
                              onClick={() => handleCopy(companyLink.slug)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              {copiedSlug === companyLink.slug ? (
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
                              onClick={() => onOpenBrandedPage(companyLink.slug)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                              style={{ backgroundColor: company.brandColor }}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Client View
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => onNavigate('links')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            Generate Link
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Pagination
            totalItems={visibleCompanies.length}
            pageSize={5}
            currentPage={clientPage}
            onPageChange={setClientPage}
          />
        </div>

        {/* Present Services Overview Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-slate-900">Present Services</h2>
              <button
                onClick={() => onNavigate('clients')}
                className="text-xs font-semibold text-[#DB2777] hover:underline cursor-pointer"
              >
                Manage →
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Service adoption across {visibleCompanies.length} client(s)
            </p>
            <div className="space-y-3">
              {SERVICE_OPTIONS.map((srv) => {
                const count = visibleCompanies.filter((c) =>
                  srv.key === 'emailHosting'
                    ? c.services?.emailHosting?.enabled
                    : Boolean(c.services?.[srv.key])
                ).length;
                const pct =
                  visibleCompanies.length > 0
                    ? Math.round((count / visibleCompanies.length) * 100)
                    : 0;
                return (
                  <div key={srv.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{srv.label}</span>
                      <span className="font-bold text-slate-900">
                        {count}/{visibleCompanies.length}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#EC4899] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <MousePointerClick className="w-4 h-4 text-[#EC4899]" />
              <span>{totalClicks} total portal opens</span>
            </div>
            <button
              onClick={() => onNavigate('jobs')}
              className="text-xs font-semibold text-[#DB2777] hover:underline cursor-pointer"
            >
              Manage Jobs →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
