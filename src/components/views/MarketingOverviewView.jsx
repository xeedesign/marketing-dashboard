import React from 'react';
import { Briefcase, CheckSquare, MousePointerClick, Target, Users } from 'lucide-react';
import { SERVICE_OPTIONS } from '../../data/initialData';
import { useDashboard } from '../../context/DashboardContext';
import KpiCard from '../KpiCard';
import { ScoreRing } from '../Charts';
import CompanyLogo from '../CompanyLogo';

export default function MarketingOverviewView({ selectedCompanyId }) {
  const { companies, leads, links } = useDashboard();

  const filtered =
    selectedCompanyId === 'all'
      ? companies
      : companies.filter((c) => c.id === selectedCompanyId);

  const scoredCompanies = filtered.filter(
    (c) => c.scores?.seo != null || c.scores?.aeo != null || c.scores?.aiVisibility != null
  );

  const avgSeo =
    scoredCompanies.length > 0
      ? Math.round(
          scoredCompanies.reduce((s, c) => s + (c.scores?.seo || 0), 0) / scoredCompanies.length
        )
      : null;
  const avgAeo =
    scoredCompanies.length > 0
      ? Math.round(
          scoredCompanies.reduce((s, c) => s + (c.scores?.aeo || 0), 0) / scoredCompanies.length
        )
      : null;
  const avgAi =
    scoredCompanies.length > 0
      ? Math.round(
          scoredCompanies.reduce((s, c) => s + (c.scores?.aiVisibility || 0), 0) /
            scoredCompanies.length
        )
      : null;

  const totalClicks = links
    .filter((l) => selectedCompanyId === 'all' || l.companyId === selectedCompanyId)
    .reduce((s, l) => s + l.clicks, 0);
  const totalLeads = leads.filter(
    (l) => selectedCompanyId === 'all' || l.companyId === selectedCompanyId
  ).length;
  const totalJobs = filtered.reduce((s, c) => s + (c.jobs?.length || 0), 0);
  const totalActiveServices = filtered.reduce((sum, c) => {
    const count = SERVICE_OPTIONS.filter((srv) =>
      srv.key === 'emailHosting' ? c.services?.emailHosting?.enabled : Boolean(c.services?.[srv.key])
    ).length;
    return sum + count;
  }, 0);

  return (
    <div className="space-y-6">
      {/* 4 Real KPIs (Budget removed) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Active Services"
          value={totalActiveServices}
          subtext={`across ${filtered.length} company(s)`}
          icon={CheckSquare}
        />
        <KpiCard
          label="Tracked Jobs"
          value={totalJobs}
          subtext="deliverables in progress"
          icon={Briefcase}
        />
        <KpiCard
          label="Tracked Link Visits"
          value={totalClicks.toLocaleString()}
          subtext="real portal opens"
          icon={MousePointerClick}
        />
        <KpiCard
          label="Total Leads"
          value={totalLeads}
          subtext="stored in pipeline"
          icon={Users}
        />
      </div>

      {/* SEO, AEO, AI Visibility */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              SEO, AEO & AI Visibility Scores
            </h2>
            <p className="text-xs text-slate-500">
              Displays scores entered for each client
            </p>
          </div>
          <Target className="w-5 h-5 text-[#0D9488]" />
        </div>

        {scoredCompanies.length > 0 ? (
          <div className="grid grid-cols-3 gap-4 py-2 max-w-xl mx-auto">
            <ScoreRing label="SEO Score" score={avgSeo ?? 0} color="#DB2777" />
            <ScoreRing label="AEO Score" score={avgAeo ?? 0} color="#EC4899" />
            <ScoreRing label="AI Visibility" score={avgAi ?? 0} color="#2563EB" />
          </div>
        ) : (
          <div className="py-8 px-4 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-100">
            No SEO, AEO, or AI Visibility scores have been entered yet.
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
          {filtered.map((c) => (
            <div key={c.id} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <CompanyLogo
                  name={c.name}
                  logoUrl={c.logoUrl}
                  brandColor={c.brandColor}
                  size="xs"
                />
                <span className="font-semibold text-slate-800">{c.name}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <span>
                  SEO <strong className="text-slate-900">{c.scores?.seo ?? '—'}</strong>
                </span>
                <span>
                  AEO <strong className="text-slate-900">{c.scores?.aeo ?? '—'}</strong>
                </span>
                <span>
                  AI <strong className="text-slate-900">{c.scores?.aiVisibility ?? '—'}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
