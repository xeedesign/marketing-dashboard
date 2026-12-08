import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';

export default function LoginPage() {
  const { loginAdmin, registerAdmin } = useDashboard();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const res =
      mode === 'register'
        ? registerAdmin(form)
        : loginAdmin({ email: form.email, password: form.password });
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF0F4] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl bg-white rounded-[28px] shadow-2xl border border-white/80 p-3 grid grid-cols-1 lg:grid-cols-2 overflow-hidden animate-fade-slide">
        {/* Left Panel: Abstract 3D Glassmorphic Spheres & Rings in Xeedesign Pink */}
        <div
          className="relative min-h-[260px] lg:min-h-[580px] rounded-[20px] overflow-hidden"
          style={{
            background:
              'linear-gradient(155deg, #FFF1F5 0%, #FCE7F3 45%, #FBCFE8 100%)',
          }}
        >
          {/* Large top-right translucent pink sphere */}
          <div
            className="absolute -top-12 -right-12 w-[380px] h-[380px] rounded-full shadow-2xl"
            style={{
              background:
                'radial-gradient(circle at 32% 32%, #FFFFFF 0%, #F9A8D4 38%, #EC4899 78%, #BE185D 100%)',
              opacity: 0.92,
            }}
          />

          {/* Soft iridescent ring bottom-left */}
          <div
            className="absolute -bottom-16 -left-10 w-[250px] h-[250px] rounded-full"
            style={{
              border: '38px solid rgba(244, 114, 182, 0.38)',
              boxShadow:
                'inset 0 8px 24px rgba(255,255,255,0.8), 0 18px 40px rgba(236, 72, 153, 0.22)',
              backdropFilter: 'blur(8px)',
            }}
          />

          {/* Floating glassmorphic organic droplet */}
          <div
            className="absolute bottom-14 left-12 w-[230px] h-[270px] rounded-[55%_45%_60%_40%/48%_55%_45%_52%] rotate-[-18deg]"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.72) 0%, rgba(253,242,248,0.28) 55%, rgba(236,72,153,0.18) 100%)',
              border: '1.5px solid rgba(255,255,255,0.85)',
              boxShadow:
                '0 25px 50px -12px rgba(190, 24, 93, 0.18), inset 0 4px 18px rgba(255,255,255,0.9)',
              backdropFilter: 'blur(14px)',
            }}
          />
        </div>

        {/* Right Panel: Crisp White Centered Form with Faint Grid */}
        <div className="relative flex flex-col justify-between px-6 sm:px-14 py-10">
          {/* Subtle Top Grid Background */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-40"
            style={{
              backgroundImage:
                'linear-gradient(to right, #F1F5F9 1px, transparent 1px), linear-gradient(to bottom, #F1F5F9 1px, transparent 1px)',
              backgroundSize: '36px 36px',
              maskImage: 'radial-gradient(circle at 50% 35%, black 15%, transparent 75%)',
              WebkitMaskImage: 'radial-gradient(circle at 50% 35%, black 15%, transparent 75%)',
            }}
          />

          <div />

          <div className="relative z-10 w-full max-w-sm mx-auto">
            {/* Centered Xeedesign Pink Icon */}
            <div className="flex justify-center mb-5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#F472B6] via-[#EC4899] to-[#DB2777] text-white flex items-center justify-center font-extrabold text-lg shadow-lg shadow-pink-500/25 ring-4 ring-pink-50">
                X
              </div>
            </div>

            <div className="text-center mb-7">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {mode === 'login' ? 'Log in to your account' : 'Create your account'}
              </h1>
              <p className="text-xs text-slate-500 mt-1.5">
                {mode === 'login'
                  ? 'Welcome back! Please enter your details.'
                  : 'Get started with your Xeedesign workspace.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}
              {info && (
                <div className="p-3 rounded-xl bg-pink-50 border border-pink-200 text-xs font-semibold text-[#DB2777]">
                  {info}
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={4}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'login' && (
                <div className="flex items-center justify-between text-xs pt-0.5">
                  <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="rounded border-slate-300 text-[#EC4899] focus:ring-pink-500"
                    />
                    <span>Remember for 30 days</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({
                        ...prev,
                        email: 'admin@xeedesign.com',
                        password: 'xeedesign123',
                      }));
                      setError('');
                      setInfo('Filled default login: admin@xeedesign.com / xeedesign123');
                    }}
                    className="font-semibold text-[#EC4899] hover:text-[#DB2777] cursor-pointer"
                  >
                    Use default login
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-bold shadow-md shadow-pink-500/20 transition-colors cursor-pointer"
              >
                {mode === 'login' ? 'Sign in' : 'Sign up'}
              </button>
            </form>

            <p className="text-center text-xs text-slate-500 mt-6">
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setError('');
                  setInfo('');
                }}
                className="font-semibold text-[#EC4899] hover:text-[#DB2777] cursor-pointer"
              >
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>

          <div className="relative z-10 pt-8 text-[11px] text-slate-400">
            © Xeedesign
          </div>
        </div>
      </div>
    </div>
  );
}
