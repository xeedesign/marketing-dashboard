import React, { useState } from 'react';
import { Check, Cloud, Copy, KeyRound, Plus, Shield, Trash2, Users, Webhook } from 'lucide-react';
import { useDashboard } from '../../context/DashboardContext';

export default function TeamSettingsView() {
  const {
    teamMembers,
    addTeamMember,
    removeTeamMember,
    aiApiKey,
    setAiApiKey,
    backendConnected,
  } = useDashboard();
  const [form, setForm] = useState({ name: '', role: 'Account Manager', email: '' });
  const [keyInput, setKeyInput] = useState(aiApiKey || '');
  const [savedKey, setSavedKey] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const apiBase =
    import.meta.env.VITE_API_URL ||
    `${window.location.protocol}//${window.location.hostname}:5000`;
  const webhookUrl = `${apiBase.replace(/\/$/, '')}/api/public/leads/intake`;

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addTeamMember(form);
    setForm({ name: '', role: 'Account Manager', email: '' });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Members & Roles */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Users className="w-4 h-4 text-[#EC4899]" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Xeedesign Team & Roles</h2>
              <p className="text-xs text-slate-500">
                Assign team members to clients and jobs
              </p>
            </div>
          </div>

          <form onSubmit={handleAddMember} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="text"
              required
              placeholder="Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="Admin">Admin</option>
              <option value="Account Manager">Account Manager</option>
              <option value="Designer / Dev">Designer / Dev</option>
              <option value="SEO Specialist">SEO Specialist</option>
            </select>
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {(teamMembers || []).map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-pink-50 text-[#DB2777] font-bold flex items-center justify-center">
                    {m.name[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">{m.name}</div>
                    <div className="text-[11px] text-slate-400">{m.email || 'Team Member'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px] inline-flex items-center gap-1">
                    <Shield className="w-3 h-3 text-[#EC4899]" />
                    {m.role}
                  </span>
                  {teamMembers.length > 1 && (
                    <button
                      onClick={() => removeTeamMember(m.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Integration & Storage Settings */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <KeyRound className="w-4 h-4 text-[#EC4899]" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">Live AI API Key (Optional)</h2>
                <p className="text-xs text-slate-500">
                  Add a Gemini API key to enable live AI strategy generation
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="password"
                placeholder="Paste Gemini API Key (AIza...)"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  setAiApiKey(keyInput);
                  setSavedKey(true);
                  setTimeout(() => setSavedKey(false), 1800);
                }}
                className="px-4 py-2 rounded-xl bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
              >
                {savedKey ? 'Saved!' : 'Save Key'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[#EC4899]" />
                <h2 className="text-sm font-bold text-slate-900">MongoDB Backend Status</h2>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  backendConnected
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {backendConnected ? 'Connected to MongoDB' : 'Local Fallback Mode'}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {backendConnected
                ? 'All companies, leads, links, and visit logs are syncing live with your MongoDB database.'
                : 'Backend server not detected on port 5000. Start MongoDB and run `npm start` inside `server/` to enable live MongoDB persistence.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Webhook className="w-4 h-4 text-[#EC4899]" />
              <h2 className="text-sm font-bold text-slate-900">External Website Lead Webhook</h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Connect any external website (like <strong>zolvex-landing</strong> hosted on another
              domain) by sending a <code className="font-mono">POST</code> request to:
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-mono text-[#DB2777] truncate">
                {webhookUrl}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(webhookUrl);
                  setCopiedWebhook(true);
                  setTimeout(() => setCopiedWebhook(false), 1800);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copiedWebhook ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedWebhook ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
