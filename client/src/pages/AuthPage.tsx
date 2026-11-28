import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { BrandLogo } from '../components/BrandLogo';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string })?.from || '/';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(role: 'guest' | 'host') {
    setMode('login');
    setEmail(role === 'guest' ? 'guest@demo.com' : 'host@demo.com');
    setPassword('password123');
    setError('');
  }

  return (
    <div className="min-h-[100dvh] bg-neutral-50 dark:bg-black text-neutral-900 dark:text-[#EDEDED] transition-colors pb-16">
      <Navbar />

      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white dark:bg-[#0A0A0A] rounded-2xl border border-neutral-200 dark:border-[#1F1F1F] shadow-xl p-7">
          <div className="mb-4">
            <BrandLogo showWordmark={false} iconClassName="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-[#EDEDED]">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-[#9CA3AF] mt-1">
            {mode === 'login'
              ? 'Sign in to book stays or manage your hosted spaces.'
              : 'Join StayNest to book verified stays or list your own property.'}
          </p>

          <div className="grid grid-cols-2 gap-2 mt-5 p-1 bg-neutral-100 dark:bg-[#141414] rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => fillDemo('guest')}
              className="py-2.5 px-3 rounded-lg bg-white dark:bg-[#0A0A0A] shadow-xs text-neutral-800 dark:text-[#EDEDED] hover:text-brand dark:hover:text-[#006EFE] transition cursor-pointer min-h-[44px] flex items-center justify-center border border-transparent dark:border-[#262626]"
            >
              Demo Guest Login
            </button>
            <button
              type="button"
              onClick={() => fillDemo('host')}
              className="py-2.5 px-3 rounded-lg bg-white dark:bg-[#0A0A0A] shadow-xs text-neutral-800 dark:text-[#EDEDED] hover:text-brand dark:hover:text-[#006EFE] transition cursor-pointer min-h-[44px] flex items-center justify-center border border-transparent dark:border-[#262626]"
            >
              Demo Host Login
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Utkarsh Shrivastava"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:outline-none focus:border-neutral-900 dark:focus:border-[#006EFE] min-h-[44px]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF] mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:outline-none focus:border-neutral-900 dark:focus:border-[#006EFE] min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-[#9CA3AF] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-[#262626] bg-white dark:bg-[#141414] text-neutral-900 dark:text-[#EDEDED] text-base sm:text-sm focus:outline-none focus:border-neutral-900 dark:focus:border-[#006EFE] min-h-[44px]"
              />
            </div>

            {error && (
              <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 rounded-xl p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-brand hover:bg-brand-dark dark:bg-[#006EFE] dark:hover:bg-[#0057CC] text-white font-semibold py-3 rounded-xl transition text-sm shadow-md min-h-[44px] cursor-pointer"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Continue' : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-center text-neutral-600 dark:text-[#9CA3AF] mt-6">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="font-semibold text-neutral-900 dark:text-[#EDEDED] underline cursor-pointer"
            >
              {mode === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </p>

          <p className="text-[11px] text-center text-neutral-400 dark:text-neutral-500 mt-4 pt-4 border-t border-neutral-100 dark:border-[#1F1F1F]">
            StayNest Sandbox Demo App — Use the one-click Demo Guest or Demo Host buttons above to explore safely without entering personal credentials.
          </p>
        </div>
      </div>
    </div>
  );
}
