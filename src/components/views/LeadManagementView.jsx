import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Flame,
  LayoutGrid,
  List,
  MessageCircle,
  MessageSquarePlus,
  Plus,
  Search,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useDashboard } from '../../context/DashboardContext';
import CompanyLogo from '../CompanyLogo';
import Pagination from '../Pagination';
import { hexWithAlpha } from '../../utils/color';

const STATUSES = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];

const STATUS_COLORS = {
  New: 'bg-sky-50 text-sky-700 border-sky-200',
  Contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  Qualified: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Converted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Lost: 'bg-slate-100 text-slate-600 border-slate-200',
};

const PRIORITY_COLORS = {
  Hot: 'bg-rose-50 text-rose-700 border-rose-200',
  Warm: 'bg-amber-50 text-amber-700 border-amber-200',
  Cold: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function LeadManagementView({ selectedCompanyId, clientSearch = '' }) {
  const {
    companies,
    leads,
    addLead,
    updateLeadStatus,
    updateLead,
    deleteLead,
    addLeadActivity,
    addLeadMeeting,
  } = useDashboard();

  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table' | 'meetings'
  const [search, setSearch] = useState('');
  const [leadPage, setLeadPage] = useState(1);
  const [draggedLeadId, setDraggedLeadId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);

  const [meetingModalLead, setMeetingModalLead] = useState(null);
  const [meetingForm, setMeetingForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    time: '11:00',
    topic: '',
    link: '',
  });

  const [activityLead, setActivityLead] = useState(null);
  const [activityNote, setActivityNote] = useState('');

  const [form, setForm] = useState({
    companyId: companies[0]?.id || '',
    name: '',
    email: '',
    phone: '',
    source: 'Branded Link',
    priority: 'Hot',
    status: 'New',
    followUpDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const today = new Date().toISOString().slice(0, 10);

  const companyScopedLeads = useMemo(
    () =>
      leads.filter((l) => selectedCompanyId === 'all' || l.companyId === selectedCompanyId),
    [leads, selectedCompanyId]
  );

  const filteredLeads = useMemo(() => {
    const combinedQ = (search || clientSearch).trim().toLowerCase();
    return leads.filter((l) => {
      if (selectedCompanyId !== 'all' && l.companyId !== selectedCompanyId) return false;
      if (priorityFilter !== 'all' && (l.priority || 'Warm') !== priorityFilter) return false;
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (combinedQ) {
        const compName = companies.find((c) => c.id === l.companyId)?.name?.toLowerCase() || '';
        const hit =
          l.name?.toLowerCase().includes(combinedQ) ||
          l.email?.toLowerCase().includes(combinedQ) ||
          l.phone?.toLowerCase().includes(combinedQ) ||
          l.source?.toLowerCase().includes(combinedQ) ||
          l.notes?.toLowerCase().includes(combinedQ) ||
          compName.includes(combinedQ);
        if (!hit) return false;
      }
      return true;
    });
  }, [leads, companies, selectedCompanyId, priorityFilter, statusFilter, search, clientSearch]);

  const pagedLeads = filteredLeads.slice((leadPage - 1) * 8, leadPage * 8);

  const convertedCount = filteredLeads.filter((l) => l.status === 'Converted').length;
  const conversionRate =
    filteredLeads.length > 0 ? Math.round((convertedCount / filteredLeads.length) * 100) : 0;
  const hotCount = filteredLeads.filter((l) => l.priority === 'Hot').length;
  const scheduledMeetings = filteredLeads.filter((l) => l.meeting).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    const targetCompanyId = form.companyId || companies[0]?.id;
    if (!form.name.trim() || !targetCompanyId) return;
    addLead({ ...form, companyId: targetCompanyId });
    setForm((prev) => ({ ...prev, name: '', email: '', phone: '', notes: '' }));
    setShowAdd(false);
  };

  const handleSaveMeeting = (e) => {
    e.preventDefault();
    if (!meetingModalLead || !meetingForm.topic.trim()) return;
    addLeadMeeting(meetingModalLead.id, meetingForm);
    setMeetingModalLead(null);
    setMeetingForm({
      date: new Date().toISOString().slice(0, 10),
      time: '11:00',
      topic: '',
      link: '',
    });
  };

  const handleExportCsv = () => {
    const headers = [
      'Name',
      'Email',
      'Phone',
      'Company',
      'Source',
      'Priority',
      'Status',
      'Follow-up Date',
      'Meeting Topic',
      'Meeting Date',
      'Notes',
    ];
    const rows = filteredLeads.map((l) => {
      const comp = companies.find((c) => c.id === l.companyId)?.name || '';
      return [
        l.name,
        l.email,
        l.phone,
        comp,
        l.source,
        l.priority || 'Warm',
        l.status,
        l.followUpDate,
        l.meeting?.topic || '',
        l.meeting ? `${l.meeting.date} ${l.meeting.time}` : '',
        (l.notes || '').replace(/"/g, '""'),
      ]
        .map((v) => `"${v || ''}"`)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xeedesign-leads-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openWhatsapp = (lead) => {
    if (!lead.phone) return;
    const digits = lead.phone.replace(/[^0-9]/g, '');
    window.open(
      `https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${lead.name}, following up from Xeedesign!`)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const activeTimelineLead = activityLead
    ? leads.find((l) => l.id === activityLead.id) || activityLead
    : null;

  return (
    <div className="space-y-6">
      {/* Top 4 Pipeline KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Total Leads</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {filteredLeads.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#04343B]/8 text-[#04343B] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Hot Priority Leads</div>
            <div className="text-2xl font-extrabold text-rose-600 mt-1">{hotCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Flame className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Scheduled Meetings</div>
            <div className="text-2xl font-extrabold text-[#0D9488] mt-1">{scheduledMeetings}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center">
            <Video className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Conversion Rate</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">{conversionRate}%</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Controls Bar: Segmented Status Pill Tabs + Search + Export + Add Lead */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {/* Segmented Pill Tabs with Counts (Matching Reference Images 3 & 4 in Xeedesign Pink) */}
        <div className="px-6 pt-4 pb-3 border-b border-slate-100 flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All leads', count: companyScopedLeads.length },
            ...STATUSES.map((s) => ({
              id: s,
              label: s,
              count: companyScopedLeads.filter((l) => l.status === s).length,
            })),
          ].map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EC4899] text-white shadow-2xs'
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

        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search leads, phone, source..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              <option value="all">All Priorities</option>
              <option value="Hot">Hot</option>
              <option value="Warm">Warm</option>
              <option value="Cold">Cold</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Pipeline
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                }`}
              >
                <List className="w-3.5 h-3.5" /> Table
              </button>
              <button
                onClick={() => setViewMode('meetings')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg cursor-pointer ${
                  viewMode === 'meetings' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" /> Meetings
              </button>
            </div>

            <button
              onClick={handleExportCsv}
              disabled={filteredLeads.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </button>

            <button
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Lead
            </button>
          </div>
        </div>

        {/* Add Lead Form */}
        {showAdd && (
          <form
            onSubmit={handleSubmit}
            className="p-6 bg-slate-50/80 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            {companies.length === 0 ? (
              <div className="sm:col-span-4 text-xs text-amber-700 bg-amber-50 border border-amber-200 p-3 rounded-xl">
                Please add a client company first before adding leads.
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
                <input
                  type="text"
                  required
                  placeholder="Lead Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  type="text"
                  placeholder="Phone / WhatsApp"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <select
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                >
                  <option value="Branded Link">Branded Link</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Website Form">Website Form</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Referral">Referral</option>
                  <option value="Cold Outreach">Cold Outreach</option>
                </select>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                >
                  <option value="Hot">Hot Priority</option>
                  <option value="Warm">Warm Priority</option>
                  <option value="Cold">Cold Priority</option>
                </select>
                <input
                  type="date"
                  value={form.followUpDate}
                  onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                >
                  Save Lead
                </button>
                <input
                  type="text"
                  placeholder="Initial notes..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </>
            )}
          </form>
        )}

        {/* Empty State */}
        {filteredLeads.length === 0 ? (
          <div className="px-6 py-12 text-center text-xs text-slate-500">
            No leads found. Click <strong>“Add Lead”</strong> to start tracking your pipeline.
          </div>
        ) : viewMode === 'meetings' ? (
          /* MEETINGS AGENDA VIEW */
          <div className="p-6 space-y-3">
            {filteredLeads.filter((l) => l.meeting).length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 bg-slate-50 rounded-2xl">
                No meetings scheduled yet. Click the calendar icon on any lead to schedule one.
              </div>
            ) : (
              filteredLeads
                .filter((l) => l.meeting)
                .sort((a, b) => (a.meeting.date > b.meeting.date ? 1 : -1))
                .map((lead) => {
                  const company = companies.find((c) => c.id === lead.companyId);
                  return (
                    <div
                      key={lead.id}
                      className="p-4 rounded-2xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="px-3 py-2 rounded-xl bg-[#FDF2F8] text-[#DB2777] text-center min-w-[78px]">
                          <div className="text-[10px] font-bold uppercase">{lead.meeting.date}</div>
                          <div className="text-xs font-extrabold">{lead.meeting.time}</div>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {lead.meeting.topic}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Lead: <strong>{lead.name}</strong>
                            {company ? ` · ${company.name}` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {lead.meeting.link && (
                          <a
                            href={lead.meeting.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EC4899] text-white text-xs font-semibold"
                          >
                            Join Meeting <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        ) : viewMode === 'kanban' ? (
          /* KANBAN PIPELINE VIEW (Drag & Drop enabled) */
          <div className="p-4 overflow-x-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 min-w-[900px]">
              {STATUSES.map((stage) => {
                const stageLeads = filteredLeads.filter((l) => l.status === stage);
                const isDropTarget = dragOverStage === stage;
                return (
                  <div
                    key={stage}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverStage !== stage) setDragOverStage(stage);
                    }}
                    onDragLeave={() => {
                      if (dragOverStage === stage) setDragOverStage(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData('text/plain') || draggedLeadId;
                      if (id) {
                        updateLeadStatus(id, stage);
                      }
                      setDraggedLeadId(null);
                      setDragOverStage(null);
                    }}
                    className={`rounded-2xl border p-3 flex flex-col gap-3 min-h-[340px] transition-colors ${
                      isDropTarget
                        ? 'bg-[#FDF2F8] border-[#EC4899] ring-2 ring-pink-200'
                        : 'bg-slate-50/90 border-slate-200/70'
                    }`}
                  >
                    <div className="flex items-center justify-between px-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${STATUS_COLORS[stage]}`}
                      >
                        {stage}
                      </span>
                      <span className="text-xs font-bold text-slate-500">{stageLeads.length}</span>
                    </div>

                    <div className="space-y-2.5">
                      {stageLeads.map((lead) => {
                        const company = companies.find((c) => c.id === lead.companyId);
                        const isOverdue =
                          lead.followUpDate &&
                          lead.followUpDate < today &&
                          lead.status !== 'Converted' &&
                          lead.status !== 'Lost';
                        const isDueToday = lead.followUpDate === today;

                        return (
                          <div
                            key={lead.id}
                            draggable
                            onDragStart={(e) => {
                              setDraggedLeadId(lead.id);
                              e.dataTransfer.setData('text/plain', lead.id);
                              e.dataTransfer.effectAllowed = 'move';
                            }}
                            onDragEnd={() => {
                              setDraggedLeadId(null);
                              setDragOverStage(null);
                            }}
                            className={`bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-2xs space-y-2.5 hover:shadow-md transition-all cursor-grab active:cursor-grabbing ${
                              draggedLeadId === lead.id ? 'opacity-50 scale-[0.98]' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs font-bold text-slate-900">{lead.name}</div>
                                <div className="text-[11px] text-slate-400">
                                  {lead.phone || lead.email || lead.source}
                                </div>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                                  PRIORITY_COLORS[lead.priority || 'Warm']
                                }`}
                              >
                                {lead.priority || 'Warm'}
                              </span>
                            </div>

                            {company && (
                              <div className="flex items-center gap-1.5">
                                <CompanyLogo
                                  name={company.name}
                                  logoUrl={company.logoUrl}
                                  brandColor={company.brandColor}
                                  size="xs"
                                />
                                <span
                                  className="text-[11px] font-semibold truncate"
                                  style={{ color: company.brandColor }}
                                >
                                  {company.name}
                                </span>
                              </div>
                            )}

                            <div className="text-[11px] flex items-center justify-between">
                              <span
                                className={`inline-flex items-center gap-1 font-medium ${
                                  isOverdue
                                    ? 'text-rose-600 font-bold'
                                    : isDueToday
                                    ? 'text-amber-600 font-bold'
                                    : 'text-slate-500'
                                }`}
                              >
                                <Calendar className="w-3 h-3" />
                                {isOverdue
                                  ? `Overdue (${lead.followUpDate})`
                                  : isDueToday
                                  ? 'Due Today'
                                  : lead.followUpDate}
                              </span>
                            </div>

                            {lead.meeting && (
                              <div className="p-2 rounded-lg bg-teal-50/70 border border-teal-100 text-[11px] text-[#04343B]">
                                <div className="font-bold truncate">{lead.meeting.topic}</div>
                                <div className="text-[10px] text-[#0D9488]">
                                  {lead.meeting.date} · {lead.meeting.time}
                                </div>
                              </div>
                            )}

                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
                              <select
                                value={lead.status}
                                onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                                className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold bg-slate-50 cursor-pointer"
                              >
                                {STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => setActivityLead(lead)}
                                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                                  title="Activity & Notes"
                                >
                                  <MessageSquarePlus className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setMeetingModalLead(lead)}
                                  className="p-1.5 rounded-lg hover:bg-slate-100 text-[#0D9488] cursor-pointer"
                                  title="Schedule Meeting"
                                >
                                  <CalendarPlus className="w-3.5 h-3.5" />
                                </button>
                                {lead.phone && (
                                  <button
                                    onClick={() => openWhatsapp(lead)}
                                    className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 cursor-pointer"
                                    title="WhatsApp"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* TABLE VIEW */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-semibold">Lead</th>
                  <th className="px-5 py-3 font-semibold">Company</th>
                  <th className="px-5 py-3 font-semibold">Priority</th>
                  <th className="px-5 py-3 font-semibold">Follow-up</th>
                  <th className="px-5 py-3 font-semibold">Meeting</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedLeads.map((lead) => {
                  const company = companies.find((c) => c.id === lead.companyId);
                  return (
                    <tr key={lead.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">{lead.name}</div>
                        <div className="text-slate-400">
                          {lead.email || lead.phone} · {lead.source}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {company && (
                          <span
                            className="font-semibold px-2.5 py-0.5 rounded-full"
                            style={{
                              backgroundColor: hexWithAlpha(company.brandColor, 0.12),
                              color: company.brandColor,
                            }}
                          >
                            {company.name}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={lead.priority || 'Warm'}
                          onChange={(e) => updateLead(lead.id, { priority: e.target.value })}
                          className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold cursor-pointer ${
                            PRIORITY_COLORS[lead.priority || 'Warm']
                          }`}
                        >
                          <option value="Hot">Hot</option>
                          <option value="Warm">Warm</option>
                          <option value="Cold">Cold</option>
                        </select>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{lead.followUpDate}</td>
                      <td className="px-5 py-4">
                        {lead.meeting ? (
                          <div>
                            <div className="font-semibold text-slate-800">{lead.meeting.topic}</div>
                            <div className="text-[11px] text-[#0D9488] flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {lead.meeting.date} {lead.meeting.time}
                              {lead.meeting.link && (
                                <a
                                  href={lead.meeting.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="ml-1 underline inline-flex items-center gap-0.5"
                                >
                                  Join <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setMeetingModalLead(lead)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <CalendarPlus className="w-3.5 h-3.5 text-[#0D9488]" /> Add Meeting
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={lead.status}
                          onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                          className={`px-2.5 py-1 rounded-full border text-xs font-semibold cursor-pointer ${
                            STATUS_COLORS[lead.status] || STATUS_COLORS.New
                          }`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setActivityLead(lead)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                            title="Activity Log"
                          >
                            <MessageSquarePlus className="w-4 h-4" />
                          </button>
                          {lead.phone && (
                            <button
                              onClick={() => openWhatsapp(lead)}
                              className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 cursor-pointer"
                              title="WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => deleteLead(lead.id)}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Delete Lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {viewMode === 'table' && (
          <Pagination
            totalItems={filteredLeads.length}
            pageSize={8}
            currentPage={leadPage}
            onPageChange={setLeadPage}
          />
        )}
      </div>

      {/* Inline Full-Width Schedule Meeting Panel (Modal-Free) */}
      {meetingModalLead && (
        <div className="bg-white rounded-2xl border-2 border-pink-200 shadow-sm overflow-hidden animate-fade-slide">
          <div className="px-6 py-4 bg-[#FDF2F8] border-b border-pink-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Schedule Meeting · {meetingModalLead.name}
              </h3>
              <p className="text-xs text-slate-500">Inline meeting scheduler</p>
            </div>
            <button
              onClick={() => setMeetingModalLead(null)}
              className="p-1.5 rounded-lg hover:bg-pink-100 text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleSaveMeeting} className="p-6 grid grid-cols-1 sm:grid-cols-4 gap-4">
            <input
              type="text"
              required
              placeholder="Meeting Topic *"
              value={meetingForm.topic}
              onChange={(e) => setMeetingForm({ ...meetingForm, topic: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="date"
              required
              value={meetingForm.date}
              onChange={(e) => setMeetingForm({ ...meetingForm, date: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="time"
              required
              value={meetingForm.time}
              onChange={(e) => setMeetingForm({ ...meetingForm, time: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="url"
              placeholder="Meeting Link (https://meet.google.com/...)"
              value={meetingForm.link}
              onChange={(e) => setMeetingForm({ ...meetingForm, link: e.target.value })}
              className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-bold cursor-pointer"
            >
              Save Meeting
            </button>
          </form>
        </div>
      )}

      {/* Inline Full-Width Lead Activity Timeline Panel (Modal-Free) */}
      {activeTimelineLead && (
        <div className="bg-white rounded-2xl border-2 border-pink-200 shadow-sm overflow-hidden animate-fade-slide">
          <div className="px-6 py-4 bg-[#FDF2F8] border-b border-pink-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {activeTimelineLead.name} — Activity Timeline
              </h3>
              <p className="text-xs text-slate-500">
                {activeTimelineLead.email || activeTimelineLead.phone || activeTimelineLead.source}
              </p>
            </div>
            <button
              onClick={() => setActivityLead(null)}
              className="p-1.5 rounded-lg hover:bg-pink-100 text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!activityNote.trim()) return;
                addLeadActivity(activeTimelineLead.id, activityNote);
                setActivityNote('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Log call, follow-up note, or update..."
                value={activityNote}
                onChange={(e) => setActivityNote(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-semibold cursor-pointer"
              >
                Add Note
              </button>
            </form>

            <div className="max-h-64 overflow-y-auto space-y-2.5">
              {(activeTimelineLead.activities || []).map((act) => (
                <div
                  key={act.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-slate-800 font-medium">{act.text}</span>
                  <span className="text-[11px] text-slate-400 shrink-0">{act.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
