import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';

type AuthMode = 'signin' | 'register' | 'reset';

export function AuthPage() {
  const { t } = useLocale();
  const {
    user,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    resetPassword,
    resendVerification,
    logout,
  } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next');
  const safeNext =
    nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/dashboard';

  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code ?? '';
    switch (code) {
      case 'auth/operation-not-allowed':
      case 'auth/admin-restricted-operation':
        return t.auth.emailDisabledNotice;
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return t.auth.errors.invalidCredentials;
      case 'auth/invalid-email':
        return t.auth.errors.invalidEmail;
      case 'auth/email-already-in-use':
        return t.auth.errors.emailInUse;
      case 'auth/weak-password':
        return t.auth.errors.weakPassword;
      case 'auth/too-many-requests':
        return t.auth.errors.tooManyRequests;
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        return t.auth.errors.popupClosed;
      case 'auth/network-request-failed':
        return t.auth.errors.network;
      default:
        return t.auth.errors.generic;
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      navigate(safeNext);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError(t.auth.errors.invalidEmail);
      return;
    }

    if (mode !== 'reset' && password.length < 6) {
      setError(t.auth.errors.weakPassword);
      return;
    }

    setBusy(true);
    try {
      if (mode === 'reset') {
        await resetPassword(trimmedEmail);
        setInfo(t.auth.resetSent);
        return;
      }
      if (mode === 'signin') {
        await signInWithEmail(trimmedEmail, password);
      } else {
        await registerWithEmail(name, trimmedEmail, password);
      }
      navigate(safeNext);
    } catch (err: unknown) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await resendVerification();
      setInfo(t.auth.verificationSent);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">{t.auth.title}</h1>
        <p className="mt-3 text-sm text-[#C4B3A8]">{user.email}</p>

        {!user.emailVerified && (
          <div className="mt-6 border border-[#D4AF7A]/40 bg-[#1F120D] p-4 text-xs leading-relaxed text-[#E8DFD3]">
            <p>{t.auth.verifyEmailNotice}</p>
            <button
              type="button"
              disabled={busy}
              onClick={handleResend}
              className="mt-3 min-h-[44px] border-b border-[#D4AF7A] px-2 text-[#D4AF7A] disabled:opacity-50"
            >
              {busy ? t.common.loading : t.auth.resendVerification}
            </button>
          </div>
        )}

        {info && (
          <p role="status" className="mt-4 border border-[#D4AF7A]/35 bg-[#19110D] p-3 text-xs text-[#D4AF7A]">
            {info}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 border border-[#9E2A3B] bg-[#2B0D18] p-3 text-xs text-[#F5EFE8]">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => navigate(safeNext)}
            className="min-h-[46px] bg-[#D4AF7A] px-6 py-3 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292]"
          >
            {t.nav.dashboard}
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="min-h-[44px] border border-[#F5EFE8]/20 px-6 py-2.5 text-xs text-[#C4B3A8] transition-colors hover:text-[#F5EFE8]"
          >
            {t.nav.signOut}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16 sm:py-24">
      <div className="text-center">
        <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">
          {mode === 'reset' ? t.auth.resetTitle : t.auth.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#C4B3A8]">
          {mode === 'reset' ? t.auth.resetBody : t.auth.subtitle}
        </p>
      </div>

      <div className="mt-10 border border-[#F5EFE8]/12 bg-[#140B0F] p-6 sm:p-8">
        {mode !== 'reset' && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogle}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#D4AF7A] px-6 py-3 text-sm font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292] disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.auth.googleButton}
            </button>

            <div className="my-6 flex items-center gap-3 text-xs text-[#C4B3A8]/65">
              <span className="h-px flex-1 bg-[#F5EFE8]/12" />
              <span>{t.auth.orDivider}</span>
              <span className="h-px flex-1 bg-[#F5EFE8]/12" />
            </div>

            <div className="mb-5 flex border-b border-[#F5EFE8]/12">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                  setInfo(null);
                }}
                className={`min-h-[44px] flex-1 text-xs font-medium transition-colors ${
                  mode === 'signin'
                    ? 'border-b border-[#D4AF7A] text-[#D4AF7A]'
                    : 'text-[#C4B3A8] hover:text-[#F5EFE8]'
                }`}
              >
                {t.auth.tabSignIn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                  setInfo(null);
                }}
                className={`min-h-[44px] flex-1 text-xs font-medium transition-colors ${
                  mode === 'register'
                    ? 'border-b border-[#D4AF7A] text-[#D4AF7A]'
                    : 'text-[#C4B3A8] hover:text-[#F5EFE8]'
                }`}
              >
                {t.auth.tabRegister}
              </button>
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-xs text-[#C4B3A8]">
                {t.auth.nameLabel}
              </label>
              <input
                id="auth-name"
                type="text"
                required
                maxLength={120}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#0A0608] px-3.5 py-2 text-sm text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-xs text-[#C4B3A8]">
              {t.auth.emailLabel}
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#0A0608] px-3.5 py-2 text-sm text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="auth-password" className="text-xs text-[#C4B3A8]">
                  {t.auth.passwordLabel}
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setError(null);
                      setInfo(null);
                    }}
                    className="min-h-[36px] text-xs text-[#D4AF7A]/90 transition-colors hover:text-[#D4AF7A] hover:underline"
                  >
                    {t.auth.forgotPassword}
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#0A0608] px-3.5 py-2 text-sm text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
              />
            </div>
          )}

          {info && (
            <p
              role="status"
              className="border border-[#D4AF7A]/40 bg-[#19110D] p-3 text-xs leading-relaxed text-[#E8DFD3]"
            >
              {info}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="border border-[#9E2A3B] bg-[#2B0D18] p-3 text-xs leading-relaxed text-[#F5EFE8]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#F5EFE8]/25 px-6 py-3 text-xs font-medium text-[#F5EFE8] transition-colors hover:border-[#D4AF7A] hover:text-[#D4AF7A] disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signin'
              ? t.auth.submitSignIn
              : mode === 'register'
                ? t.auth.submitRegister
                : t.auth.resetSubmit}
          </button>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
                setInfo(null);
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 text-xs text-[#C4B3A8] transition-colors hover:text-[#F5EFE8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.auth.backToSignIn}
            </button>
          )}
        </form>

        <p className="mt-6 text-center text-xs text-[#C4B3A8]/75">{t.auth.privacyPromise}</p>
      </div>
    </div>
  );
}
