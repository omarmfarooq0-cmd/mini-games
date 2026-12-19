import React, { useEffect, useState } from 'react';
import { Loader2, Mail, Lock, User as UserIcon, X, AlertCircle } from 'lucide-react';
import { translateAuthError, useAuth } from '../contexts/AuthContext';

export function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup'>(authModalMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(authModalMode);
    setError('');
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(displayName, email, password);
      }
      setPassword('');
    } catch (err) {
      setError(translateAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(translateAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-gz-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="fixed inset-0"
        onClick={closeAuthModal}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#0d1120] border border-white/10 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)] overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-sky-400 via-blue-500 to-violet-500" />
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h2 id="auth-modal-title" className="font-display text-2xl font-bold text-white">
                {mode === 'login' ? 'مرحبًا بعودتك' : 'انضم إلى GameZone'}
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                {mode === 'login'
                  ? 'سجّل دخولك لحفظ ألعابك المفضلة ونشر تقييماتك.'
                  : 'أنشئ حسابًا جديدًا لحفظ أرقامك القياسية ومشاركة آرائك.'}
              </p>
            </div>
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="إغلاق نافذة تسجيل الدخول"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mode segmented tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#070912] border border-white/[0.07] mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`h-9 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#171e38] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`h-9 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#171e38] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              إنشاء حساب
            </button>
          </div>

          {/* Google Sign-In primary fast option */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogle}
            className="w-full h-11 rounded-xl bg-white text-slate-900 font-semibold text-sm flex items-center justify-center gap-2.5 hover:bg-slate-100 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            المتابعة باستخدام Google
          </button>

          <div className="relative my-5 flex items-center">
            <div className="flex-1 h-px bg-white/[0.08]" />
            <span className="px-3 text-xs text-slate-500">أو عبر البريد الإلكتروني</span>
            <div className="flex-1 h-px bg-white/[0.08]" />
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-200 flex items-start gap-2 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="gz-name">
                  اسم اللاعب
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="gz-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="مثال: طارق النجم"
                    className="w-full h-11 pr-10 pl-3.5 rounded-xl bg-[#070912] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70 transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="gz-email">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gz-email"
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="player@example.com"
                  className="w-full h-11 pr-10 pl-3.5 rounded-xl bg-[#070912] border border-white/10 text-sm text-white text-left placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="gz-password">
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="gz-password"
                  type="password"
                  dir="ltr"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pr-10 pl-3.5 rounded-xl bg-[#070912] border border-white/10 text-sm text-white text-left placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full h-11 rounded-xl gz-btn-primary text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'login' ? 'دخول إلى الحساب' : 'إنشاء الحساب'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
