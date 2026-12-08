import React, { useMemo, useState } from 'react';
import { ArrowRight, Lightbulb, Sparkles, TrendingUp } from 'lucide-react';
import { useDashboard } from '../../context/DashboardContext';
import CompanyLogo from '../CompanyLogo';

function generateRecommendations(company) {
  if (!company) return [];
  const recs = [];
  const seo = company.scores?.seo;
  const aeo = company.scores?.aeo;
  const ai = company.scores?.aiVisibility;

  if (aeo == null || aeo < 80) {
    recs.push({
      category: 'AEO Optimization',
      impact: 'High Impact',
      title: `Add structured FAQ & How-To schema for ${company.name}`,
      description: `${
        aeo != null ? `Current AEO score is ${aeo}/100. ` : ''
      }Adding concise Q&A blocks tailored to ${company.industry} queries will boost featured snippet & voice-answer capture.`,
    });
  } else {
    recs.push({
      category: 'AEO Expansion',
      impact: 'Medium Impact',
      title: `Expand comparison tables for ${company.name}`,
      description: `Strong AEO base (${aeo}/100). Publish side-by-side buyer guides to defend top answer-engine positions.`,
    });
  }

  if (ai == null || ai < 85) {
    recs.push({
      category: 'AI Visibility',
      impact: 'High Impact',
      title: `Strengthen entity citations in ${company.industry}`,
      description: `${
        ai != null ? `AI Visibility is ${ai}/100. ` : ''
      }Publishing original benchmarks and third-party directory mentions increases citation frequency in AI search engines.`,
    });
  }

  recs.push({
    category: 'Growth & Visibility',
    impact: 'Medium Impact',
    title: `Expand omnichannel brand presence for ${company.name}`,
    description: `${company.name} (${company.industry}) is currently at ${
      seo != null ? `SEO ${seo}/100` : 'baseline SEO'
    }. Focus on conversion-ready landing pages and AI search citations.`,
  });

  return recs;
}

export default function AiInsightsView({ selectedCompanyId }) {
  const { companies } = useDashboard();
  const [targetId, setTargetId] = useState(
    selectedCompanyId !== 'all' ? selectedCompanyId : companies[0]?.id || ''
  );
  const [analyzedAt, setAnalyzedAt] = useState('Ready');

  const company = companies.find((c) => c.id === targetId) || companies[0];
  const recommendations = useMemo(() => generateRecommendations(company), [company]);

  const handleAnalyze = () => {
    setAnalyzedAt(`Updated at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#EC4899] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Xeedesign AI Strategy Assistant
            </h2>
            <p className="text-xs text-slate-500">
              Analyzes client business info, SEO/AEO/AI scores, and spend to suggest growth
              opportunities
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleAnalyze}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EC4899] text-white text-xs font-semibold hover:bg-[#DB2777] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Analyze Client
          </button>
        </div>
      </div>

      {company && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Client Snapshot */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
            <div className="flex items-center gap-3">
              <CompanyLogo
                name={company.name}
                logoUrl={company.logoUrl}
                brandColor={company.brandColor}
                size="md"
              />
              <div>
                <h3 className="text-sm font-bold text-slate-900">{company.name}</h3>
                <p className="text-xs text-slate-500">{company.industry}</p>
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <span className="font-semibold text-slate-800 block mb-1">Business Focus</span>
              {company.requirements}
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-2">
              <div className="p-2.5 rounded-xl bg-slate-50">
                <div className="text-lg font-extrabold text-slate-900">
                  {company.scores?.seo ?? '—'}
                </div>
                <div className="text-[11px] text-slate-500">SEO</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50">
                <div className="text-lg font-extrabold text-[#0D9488]">
                  {company.scores?.aeo ?? '—'}
                </div>
                <div className="text-[11px] text-slate-500">AEO</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50">
                <div className="text-lg font-extrabold text-blue-600">
                  {company.scores?.aiVisibility ?? '—'}
                </div>
                <div className="text-[11px] text-slate-500">AI Vis.</div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 pt-1">Status: {analyzedAt}</div>
          </div>

          {/* Recommendations */}
          <div className="lg:col-span-2 space-y-4">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex items-start gap-4 hover:border-[#0D9488]/50 transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center shrink-0 mt-0.5">
                  {idx === 0 ? (
                    <Lightbulb className="w-4 h-4" />
                  ) : (
                    <TrendingUp className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488]">
                      {rec.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                      {rec.impact}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{rec.title}</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rec.description}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 shrink-0 mt-1" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
