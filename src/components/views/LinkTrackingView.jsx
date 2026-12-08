import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Link2, Plus } from 'lucide-react';
import { buildClientUrl, useDashboard } from '../../context/DashboardContext';
import CompanyLogo from '../CompanyLogo';
import Pagination from '../Pagination';
import { hexWithAlpha } from '../../utils/color';

export default function LinkTrackingView({
  selectedCompanyId,
  clientSearch = '',
  onOpenBrandedPage,
}) {
  const { companies, links, generateLink } = useDashboard();
  const [companyId, setCompanyId] = useState(
    selectedCompanyId !== 'all' ? selectedCompanyId : companies[0]?.id || ''
  );
  const [label, setLabel] = useState('');
  const [copiedSlug, setCopiedSlug] = useState('');
  const [linkPage, setLinkPage] = useState(1);

  const q = clientSearch.trim().toLowerCase();

  const visibleLinks = links.filter((l) => {
    if (selectedCompanyId !== 'all' && l.companyId !== selectedCompanyId) return false;
    if (q) {
      const compName = companies.find((c) => c.id === l.companyId)?.name?.toLowerCase() || '';
      return (
        compName.includes(q) ||
        l.label?.toLowerCase().includes(q) ||
        l.slug?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pagedLinks = visibleLinks.slice((linkPage - 1) * 8, linkPage * 8);

  const handleGenerate = (e) => {
    e.preventDefault();
    const targetId = companyId || companies[0]?.id;
    if (!targetId) return;
    generateLink(targetId, label);
    setLabel('');
  };

  const handleCopy = (slug) => {
    navigator.clipboard?.writeText(buildClientUrl(slug));
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(''), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Link Generator Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">Generate Branded Client Link</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Each generated link opens a dedicated Client View portal in that company’s name, logo,
            and brand color.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={companyId || companies[0]?.id || ''}
            onChange={(e) => setCompanyId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.brandColor})
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Portal label (e.g. Brand Checklist & Audit)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
          <button
            type="submit"
            disabled={companies.length === 0}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EC4899] text-white text-xs font-semibold hover:bg-[#DB2777] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Generate Branded Link
          </button>
        </form>
      </div>

      {/* Generated Links List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#EC4899]" />
            Generated Client Links ({visibleLinks.length})
          </h3>
        </div>
        {visibleLinks.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs text-slate-500">
            No client links generated yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pagedLinks.map((lnk) => {
              const company = companies.find((c) => c.id === lnk.companyId);
              if (!company) return null;
              const fullUrl = buildClientUrl(lnk.slug);

              return (
                <div
                  key={lnk.id}
                  className="px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <CompanyLogo
                      name={company.name}
                      logoUrl={company.logoUrl}
                      brandColor={company.brandColor}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900">{company.name}</span>
                        <span
                          className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                          style={{
                            backgroundColor: hexWithAlpha(company.brandColor, 0.12),
                            color: company.brandColor,
                          }}
                        >
                          {lnk.label}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <a
                          href={fullUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            onOpenBrandedPage(lnk.slug);
                          }}
                          className="text-xs font-mono text-[#DB2777] bg-slate-100 px-2.5 py-1 rounded-lg hover:underline truncate max-w-full"
                        >
                          {fullUrl}
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap shrink-0">
                    <div className="text-right mr-2">
                      <div className="text-sm font-extrabold text-slate-900">{lnk.clicks}</div>
                      <div className="text-[11px] text-slate-400">opens</div>
                    </div>

                    <button
                      onClick={() => handleCopy(lnk.slug)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      {copiedSlug === lnk.slug ? (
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
                      onClick={() => onOpenBrandedPage(lnk.slug)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white shadow-xs cursor-pointer hover:opacity-95"
                      style={{ backgroundColor: company.brandColor }}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Client View
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <Pagination
          totalItems={visibleLinks.length}
          pageSize={8}
          currentPage={linkPage}
          onPageChange={setLinkPage}
        />
      </div>
    </div>
  );
}
