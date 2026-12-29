import { useId, useState, type FormEvent } from 'react';
import {
  Wallet,
  Mail,
  Lock,
  User as UserIcon,
  LogIn,
  UserPlus,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) {
    return 'E-posta adresi veya şifre hatalı.';
  }
  if (m.includes('email not confirmed')) {
    return 'E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzu kontrol edin.';
  }
  if (m.includes('user already registered')) {
    return 'Bu e-posta adresiyle zaten bir hesap mevcut. Giriş yapmayı deneyin.';
  }
  if (m.includes('password should be at least')) {
    return 'Şifre en az 6 karakter uzunluğunda olmalıdır.';
  }
  if (m.includes('rate limit') || m.includes('too many requests')) {
    return 'Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.';
  }
  return message;
}

export function AuthPage() {
  const formId = useId();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleFillAdmin = () => {
    setMode('login');
    setEmail('admin@fintrack.app');
    setPassword('FinTrack2026!');
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Lütfen e-posta ve şifrenizi girin.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(translateAuthError(error.message));
        }
      } else {
        if (password.length < 6) {
          setErrorMsg('Şifre en az 6 karakter olmalıdır.');
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim() || email.split('@')[0],
            },
          },
        });
        if (error) {
          setErrorMsg(translateAuthError(error.message));
        } else if (!data.session) {
          setInfoMsg(
            'Hesabınız oluşturuldu! Giriş yapabilmek için e-posta adresinize gönderilen doğrulama bağlantısına tıklayın.'
          );
          setMode('login');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="animate-reveal text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-xl shadow-emerald-950/60">
            <Wallet className="h-7 w-7 text-slate-950" strokeWidth={2.4} aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Fin<span className="text-emerald-400">Track</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Kişisel finans, abonelik ve bütçe yönetim paneli
          </p>
        </div>

        {/* Auth Card */}
        <div className="fin-card animate-reveal reveal-delay-1 rounded-2xl p-6 sm:p-7">
          {/* Mode Tabs */}
          <div
            role="tablist"
            aria-label="Oturum seçeneği"
            className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/35'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Giriş Yap
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                mode === 'register'
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/35'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Kayıt Ol
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-3 text-xs font-medium text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-3 text-xs font-medium text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor={`${formId}-name`}
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Ad Soyad
                </label>
                <div className="relative">
                  <UserIcon
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id={`${formId}-name`}
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Örn. Arda Berk"
                    className="fin-input !pl-10"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor={`${formId}-email`}
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                E-posta Adresi
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id={`${formId}-email`}
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@eposta.com"
                  className="fin-input !pl-10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`${formId}-password`}
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Şifre
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id={`${formId}-password`}
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  className="fin-input !pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-950/50 transition-all hover:bg-emerald-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {mode === 'login' ? 'Giriş yapılıyor...' : 'Hesap oluşturuluyor...'}
                </>
              ) : mode === 'login' ? (
                'Giriş Yap'
              ) : (
                'Hesap Oluştur'
              )}
            </button>
          </form>

          {/* Presentation / Admin quick-fill */}
          <div className="mt-6 border-t border-slate-800/80 pt-5">
            <button
              type="button"
              onClick={handleFillAdmin}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-3.5 py-2.5 text-left transition-colors hover:border-emerald-500/45 hover:bg-emerald-500/14"
            >
              <span className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>
                  <span className="block text-xs font-bold text-emerald-200">
                    Admin (Sunum) Hesabını Doldur
                  </span>
                  <span className="block font-mono text-[11px] text-slate-400">
                    admin@fintrack.app · Hazır örnek veriler
                  </span>
                </span>
              </span>
              <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                Doldur
              </span>
            </button>
          </div>
        </div>

        {/* Security Footer */}
        <p className="animate-reveal reveal-delay-2 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
          Her kullanıcının verileri Supabase RLS ile izole olarak saklanır.
        </p>
      </div>
    </div>
  );
}
