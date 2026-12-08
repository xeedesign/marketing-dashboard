import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, CreditCard, Plus } from 'lucide-react';
import { useDashboard } from '../../context/DashboardContext';
import CompanyLogo from '../CompanyLogo';
import Pagination from '../Pagination';
import { hexWithAlpha } from '../../utils/color';

const SUB_CATEGORIES = [
  'Email Hosting',
  'Website & Hosting',
  'SEO & Marketing',
  'Software & Tools',
  'Domain & SSL',
  'Other',
];

const CATEGORY_STYLES = {
  'Email Hosting': 'bg-blue-50 text-blue-700 border-blue-200',
  'Website & Hosting': 'bg-pink-50 text-[#DB2777] border-pink-200',
  'SEO & Marketing': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Software & Tools': 'bg-purple-50 text-purple-700 border-purple-200',
  'Domain & SSL': 'bg-amber-50 text-amber-700 border-amber-200',
  Other: 'bg-slate-100 text-slate-700 border-slate-200',
};

const PAYMENT_STYLES = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Overdue: 'bg-rose-50 text-rose-700 border-rose-200',
};

function inferCategory(sub) {
  if (sub.category) return sub.category;
  const text = `${sub.name} ${sub.provider}`.toLowerCase();
  if (text.includes('email') || text.includes('gsuite') || text.includes('zoho') || text.includes('microsoft')) {
    return 'Email Hosting';
  }
  if (text.includes('ssl') || text.includes('domain')) return 'Domain & SSL';
  if (text.includes('website') || text.includes('hosting') || text.includes('vercel')) {
    return 'Website & Hosting';
  }
  if (text.includes('seo') || text.includes('marketing')) return 'SEO & Marketing';
  if (text.includes('software') || text.includes('crm')) return 'Software & Tools';
  return 'Other';
}

export default function SubscriptionsView({ selectedCompanyId, clientSearch = '' }) {
  const { companies, addCompanySubscription, updateCompanySubscription } = useDashboard();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [subPage, setSubPage] = useState(1);
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    companyId: companies[0]?.id || '',
    category: 'Email Hosting',
    name: '',
    provider: 'GSuite',
    billingCycle: 'Monthly',
    renewalDate: new Date().toISOString().slice(0, 10),
    paymentStatus: 'Paid',
  });

  const allSubs = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    const list = [];
    companies.forEach((c) => {
      if (selectedCompanyId !== 'all' && c.id !== selectedCompanyId) return;
      (c.subscriptions || []).forEach((s) => {
        const category = inferCategory(s);
        if (
          q &&
          !c.name?.toLowerCase().includes(q) &&
          !s.name?.toLowerCase().includes(q) &&
          !s.provider?.toLowerCase().includes(q) &&
          !category.toLowerCase().includes(q)
        ) {
          return;
        }
        list.push({ ...s, category, company: c });
      });
    });
    return list;
  }, [companies, selectedCompanyId, clientSearch]);

  const filteredSubs = useMemo(() => {
    return allSubs.filter((s) => {
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      if (paymentFilter !== 'all' && (s.paymentStatus || 'Paid') !== paymentFilter) return false;
      return true;
    });
  }, [allSubs, categoryFilter, paymentFilter]);

  const pagedSubs = filteredSubs.slice((subPage - 1) * 8, subPage * 8);

  const handleAdd = (e) => {
    e.preventDefault();
    const targetCompanyId = form.companyId || companies[0]?.id;
    if (!form.name.trim() || !targetCompanyId) return;
    addCompanySubscription(targetCompanyId, form);
    setForm((prev) => ({ ...prev, name: '' }));
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Total Subscriptions</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">{allSubs.length}</div>
          </div>
          <CreditCard className="w-5 h-5 text-[#EC4899]" />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Paid</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">
              {allSubs.filter((s) => (s.paymentStatus || 'Paid') === 'Paid').length}
            </div>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Pending / Overdue</div>
            <div className="text-2xl font-extrabold text-rose-600 mt-1">
              {allSubs.filter((s) => s.paymentStatus === 'Pending' || s.paymentStatus === 'Overdue').length}
            </div>
          </div>
          <AlertTriangle className="w-5 h-5 text-rose-500" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {/* Category Filter Tabs */}
        <div className="px-6 pt-4 pb-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Categories', count: allSubs.length },
              ...SUB_CATEGORIES.map((cat) => ({
                id: cat,
                label: cat,
                count: allSubs.filter((s) => s.category === cat).length,
              })),
            ].map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setCategoryFilter(tab.id);
                    setSubPage(1);
                  }}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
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

          <div className="flex items-center gap-2">
            <select
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value);
                setSubPage(1);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
            >
              <option value="all">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
            </select>
            <button
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Subscription
            </button>
          </div>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="p-6 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-6 gap-3"
          >
            {companies.length === 0 ? (
              <div className="sm:col-span-6 text-xs text-amber-700 bg-amber-50 p-3 rounded-xl">
                Add a client company first before adding subscriptions.
              </div>
            ) : (
              <>
                <select
                  value={form.companyId || companies[0]?.id || ''}
                  onChange={(e) => setForm({ ...form, companyId: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                >
                  {SUB_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Subscription name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder="Provider (GSuite, Zoho, etc.)"
                  value={form.provider}
                  onChange={(e) => setForm({ ...form, provider: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  type="date"
                  value={form.renewalDate}
                  onChange={(e) => setForm({ ...form, renewalDate: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
                >
                  Save
                </button>
              </>
            )}
          </form>
        )}

        {filteredSubs.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs text-slate-500">
            No subscriptions found in this category.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3 font-semibold">Subscription</th>
                  <th className="px-6 py-3 font-semibold">Category</th>
                  <th className="px-6 py-3 font-semibold">Client</th>
                  <th className="px-6 py-3 font-semibold">Provider</th>
                  <th className="px-6 py-3 font-semibold">Renewal Date</th>
                  <th className="px-6 py-3 font-semibold">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedSubs.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{sub.name}</div>
                      <div className="text-[11px] text-slate-400">{sub.billingCycle}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold ${
                          CATEGORY_STYLES[sub.category] || CATEGORY_STYLES.Other
                        }`}
                      >
                        {sub.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-2">
                        <CompanyLogo
                          name={sub.company.name}
                          logoUrl={sub.company.logoUrl}
                          brandColor={sub.company.brandColor}
                          size="xs"
                        />
                        <span
                          className="font-semibold px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: hexWithAlpha(sub.company.brandColor, 0.12),
                            color: sub.company.brandColor,
                          }}
                        >
                          {sub.company.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">{sub.provider}</td>
                    <td className="px-6 py-4 text-slate-600">{sub.renewalDate}</td>
                    <td className="px-6 py-4">
                      <select
                        value={sub.paymentStatus || 'Paid'}
                        onChange={(e) =>
                          updateCompanySubscription(sub.company.id, sub.id, {
                            paymentStatus: e.target.value,
                          })
                        }
                        className={`px-2.5 py-1 rounded-full border text-xs font-semibold cursor-pointer ${
                          PAYMENT_STYLES[sub.paymentStatus || 'Paid']
                        }`}
                      >
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          totalItems={filteredSubs.length}
          pageSize={8}
          currentPage={subPage}
          onPageChange={setSubPage}
        />
      </div>
    </div>
  );
}
