import React, { useState } from 'react';
import { CheckCheck, ExternalLink, MessageCircle, Send } from 'lucide-react';
import { buildClientUrl, useDashboard } from '../../context/DashboardContext';
import CompanyLogo from '../CompanyLogo';
import Pagination from '../Pagination';
import { hexWithAlpha } from '../../utils/color';

export default function WhatsappCommsView({ selectedCompanyId, clientSearch = '' }) {
  const { companies, links, whatsappLogs, sendWhatsappMessage } = useDashboard();
  const initialCompany =
    companies.find((c) => c.id === selectedCompanyId) || companies[0];

  const [companyId, setCompanyId] = useState(initialCompany?.id || '');
  const [type, setType] = useState('Monthly Stats');
  const [message, setMessage] = useState('');
  const [waPage, setWaPage] = useState(1);

  const selectedCompany = companies.find((c) => c.id === companyId) || companies[0];
  const selectedLink = links.find((l) => l.companyId === selectedCompany?.id);

  const applyTemplate = (tplType) => {
    setType(tplType);
    if (!selectedCompany) return;
    const portalUrl = selectedLink
      ? buildClientUrl(selectedLink.slug)
      : buildClientUrl(selectedCompany.slug);

    if (tplType === 'Monthly Stats') {
      setMessage(
        `Hi ${selectedCompany.contactName}, here is your Xeedesign monthly stats & website audit for ${selectedCompany.name}: ${portalUrl} — Let us know if you'd like us to fix the highlighted issues!`
      );
    } else if (tplType === 'Follow-up') {
      setMessage(
        `Hi ${selectedCompany.contactName}, checking in on ${selectedCompany.name}'s monthly stats link (${portalUrl}). Happy to walk you through the fixes anytime!`
      );
    } else {
      setMessage(
        `Hi ${selectedCompany.contactName}, we updated ${selectedCompany.name}'s performance & audit report: ${portalUrl}`
      );
    }
  };

  const handleSend = (openWa = false) => {
    if (!selectedCompany || !message.trim()) return;
    sendWhatsappMessage({
      companyId: selectedCompany.id,
      recipient: selectedCompany.contactName,
      phone: selectedCompany.contactPhone || 'Not provided',
      type,
      message: message.trim(),
    });
    if (openWa && selectedCompany.contactPhone) {
      const digits = selectedCompany.contactPhone.replace(/[^0-9]/g, '');
      window.open(
        `https://wa.me/${digits}?text=${encodeURIComponent(message.trim())}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
    setMessage('');
  };

  const q = clientSearch.trim().toLowerCase();
  const visibleLogs = whatsappLogs.filter((w) => {
    if (selectedCompanyId !== 'all' && w.companyId !== selectedCompanyId) return false;
    if (q) {
      const compName = companies.find((c) => c.id === w.companyId)?.name?.toLowerCase() || '';
      return compName.includes(q) || w.recipient?.toLowerCase().includes(q);
    }
    return true;
  });
  const pagedLogs = visibleLogs.slice((waPage - 1) * 6, waPage * 6);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Compose WhatsApp Update */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">WhatsApp API (Future)</h2>
              <p className="text-xs text-slate-500">Automated Cloud API coming soon</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
            Future API
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Client</label>
          <select
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.contactName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['Monthly Stats', 'Follow-up', 'Campaign Update'].map((tpl) => (
            <button
              key={tpl}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                type === tpl
                  ? 'bg-[#04343B] text-white border-[#04343B]'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tpl}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
          <textarea
            rows={4}
            placeholder="Write a WhatsApp report or follow-up message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSend(false)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#EC4899] text-white text-xs font-semibold hover:bg-[#DB2777] cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Log Update
          </button>
          <button
            type="button"
            onClick={() => handleSend(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
            title="Log and open in WhatsApp Web"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            WhatsApp
          </button>
        </div>
        <Pagination
          totalItems={visibleLogs.length}
          pageSize={6}
          currentPage={waPage}
          onPageChange={setWaPage}
        />
      </div>

      {/* Communication History */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Communication History</h2>
          <p className="text-xs text-slate-500">
            All reports, campaign updates, and follow-ups sent by Xeedesign
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {pagedLogs.map((item) => {
            const company = companies.find((c) => c.id === item.companyId);
            return (
              <div key={item.id} className="px-6 py-4 space-y-2 hover:bg-slate-50/70">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {company && (
                      <CompanyLogo
                        name={company.name}
                        logoUrl={company.logoUrl}
                        brandColor={company.brandColor}
                        size="xs"
                      />
                    )}
                    <span className="text-xs font-bold text-slate-900">
                      {company?.name || 'Client'}
                    </span>
                    <span className="text-xs text-slate-500">→ {item.recipient}</span>
                    {company && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                        style={{
                          backgroundColor: hexWithAlpha(company.brandColor, 0.12),
                          color: company.brandColor,
                        }}
                      >
                        {item.type}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                      <CheckCheck className="w-3.5 h-3.5" />
                      {item.status}
                    </span>
                    <span>· {item.timestamp}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100">
                  {item.message}
                </p>
              </div>
            );
          })}
        </div>
        <Pagination
          totalItems={visibleLogs.length}
          pageSize={6}
          currentPage={waPage}
          onPageChange={setWaPage}
        />
      </div>
    </div>
  );
}
