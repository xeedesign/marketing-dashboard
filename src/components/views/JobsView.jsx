import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Plus,
  User,
} from 'lucide-react';
import { SERVICE_OPTIONS } from '../../data/initialData';
import { useDashboard } from '../../context/DashboardContext';
import CompanyLogo from '../CompanyLogo';
import Pagination from '../Pagination';
import { hexWithAlpha } from '../../utils/color';

const APPROVAL_STYLES = {
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Changes Requested': 'bg-rose-50 text-rose-700 border-rose-200',
  Pending: 'bg-slate-100 text-slate-600 border-slate-200',
};

const PRIORITY_STYLES = {
  Urgent: 'bg-rose-50 text-rose-700 border-rose-200',
  High: 'bg-amber-50 text-amber-700 border-amber-200',
  Normal: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function JobsView({ selectedCompanyId, clientSearch = '' }) {
  const { companies, teamMembers, addCompanyJob, updateCompanyJob } = useDashboard();
  const [statusFilter, setStatusFilter] = useState('all');
  const [jobPage, setJobPage] = useState(1);
  const [expandedJobId, setExpandedJobId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    companyId: companies[0]?.id || '',
    title: '',
    category: 'Website',
    priority: 'High',
    assignee: teamMembers[0]?.name || '',
    dueDate: new Date().toISOString().slice(0, 10),
    description: '',
    deliverables: '',
  });

  const allJobs = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    const list = [];
    companies.forEach((c) => {
      if (selectedCompanyId !== 'all' && c.id !== selectedCompanyId) return;
      (c.jobs || []).forEach((j) => {
        if (
          q &&
          !c.name?.toLowerCase().includes(q) &&
          !j.title?.toLowerCase().includes(q) &&
          !j.category?.toLowerCase().includes(q) &&
          !j.description?.toLowerCase().includes(q)
        ) {
          return;
        }
        list.push({ ...j, company: c });
      });
    });
    return list;
  }, [companies, selectedCompanyId, clientSearch]);

  const filteredJobs = useMemo(
    () => (statusFilter === 'all' ? allJobs : allJobs.filter((j) => j.status === statusFilter)),
    [allJobs, statusFilter]
  );
  const pagedJobs = filteredJobs.slice((jobPage - 1) * 8, jobPage * 8);

  const handleAdd = (e) => {
    e.preventDefault();
    const targetCompanyId = form.companyId || companies[0]?.id;
    if (!form.title.trim() || !targetCompanyId) return;
    addCompanyJob(targetCompanyId, form);
    setForm((prev) => ({ ...prev, title: '', description: '', deliverables: '' }));
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Total Jobs</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">{allJobs.length}</div>
          </div>
          <Briefcase className="w-5 h-5 text-[#EC4899]" />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">In Progress / Review</div>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">
              {allJobs.filter((j) => j.status !== 'Completed').length}
            </div>
          </div>
          <Clock className="w-5 h-5 text-amber-500" />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Client Approved</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">
              {allJobs.filter((j) => j.approvalStatus === 'Approved').length}
            </div>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="px-6 pt-4 pb-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Jobs', count: allJobs.length },
              ...['In Progress', 'Review', 'Completed'].map((s) => ({
                id: s,
                label: s,
                count: allJobs.filter((j) => j.status === s).length,
              })),
            ].map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setStatusFilter(tab.id);
                    setJobPage(1);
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

          <button
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Job
          </button>
        </div>

        {/* Detailed Add Job Form */}
        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="p-6 bg-slate-50 border-b border-slate-200 space-y-3"
          >
            {companies.length === 0 ? (
              <div className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl">
                Add a client company first before creating jobs.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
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
                  <input
                    type="text"
                    required
                    placeholder="Job title *"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  >
                    {SERVICE_OPTIONS.map((s) => (
                      <option key={s.key} value={s.label}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={form.assignee}
                    onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  >
                    <option value="">Unassigned</option>
                    {(teamMembers || []).map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Deliverables (e.g. Figma + Live URL)"
                    value={form.deliverables}
                    onChange={(e) => setForm({ ...form, deliverables: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <textarea
                    rows={2}
                    placeholder="Detailed job description, scope, and checklist..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-bold cursor-pointer self-end"
                  >
                    Save Job
                  </button>
                </div>
              </>
            )}
          </form>
        )}

        {filteredJobs.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs text-slate-500">
            No jobs found. Click <strong>Add Job</strong> to assign deliverables with full details.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pagedJobs.map((job) => {
              const isExpanded = expandedJobId === job.id;
              return (
                <div key={job.id} className="hover:bg-slate-50/50 transition-colors">
                  <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                        className="mt-0.5 p-1 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800 cursor-pointer"
                        title="Expand job description & details"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                            className="text-sm font-bold text-slate-900 cursor-pointer hover:text-[#DB2777]"
                          >
                            {job.title}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                              PRIORITY_STYLES[job.priority || 'Normal']
                            }`}
                          >
                            {job.priority || 'Normal'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${
                              APPROVAL_STYLES[job.approvalStatus || 'Pending']
                            }`}
                          >
                            {job.approvalStatus || 'Pending'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5">
                            <CompanyLogo
                              name={job.company.name}
                              logoUrl={job.company.logoUrl}
                              brandColor={job.company.brandColor}
                              size="xs"
                            />
                            <strong style={{ color: job.company.brandColor }}>
                              {job.company.name}
                            </strong>
                          </span>
                          <span>· {job.category}</span>
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3 h-3" /> {job.assignee || 'Unassigned'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> Due {job.dueDate}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        {isExpanded ? 'Hide Details' : 'Details'}
                      </button>
                      <select
                        value={job.status}
                        onChange={(e) =>
                          updateCompanyJob(job.company.id, job.id, { status: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                      >
                        <option value="In Progress">In Progress</option>
                        <option value="Review">Review</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>

                  {/* Expanded Full Job Description & Editable Details */}
                  {isExpanded && (
                    <div className="px-6 pb-5 pt-2 bg-slate-50/70 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1.5">
                        <label className="font-bold text-slate-700 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#EC4899]" />
                          Job Description & Scope
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Add detailed job description..."
                          value={job.description || ''}
                          onChange={(e) =>
                            updateCompanyJob(job.company.id, job.id, {
                              description: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                        />
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">
                            Deliverables & Links
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Figma link, staging URL, PDF..."
                            value={job.deliverables || ''}
                            onChange={(e) =>
                              updateCompanyJob(job.company.id, job.id, {
                                deliverables: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>
                        {job.clientNote && (
                          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                            <strong>Client Feedback:</strong> {job.clientNote}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <Pagination
          totalItems={filteredJobs.length}
          pageSize={8}
          currentPage={jobPage}
          onPageChange={setJobPage}
        />
      </div>
    </div>
  );
}
