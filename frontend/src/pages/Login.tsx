import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { api, setToken } from '../lib/api';
import { LanguageSwitcher, useI18n } from '../i18n';
import { LogoLink } from '../components/Logo';

type Mode = 'login' | 'register' | 'forgot' | 'reset';

export function Login() {
  const { login, refreshUser } = useAuth();
  const { t } = useI18n();
  const nav = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('admin@medpulse.ai');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const resetMessages = () => { setError(''); setInfo(''); };

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      await login(email, password);
      nav('/app');
    } catch (err: any) {
      setError(err.message || t('login.failed'));
    } finally { setLoading(false); }
  };

  const submitRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (password !== confirmPassword) { setError(t('login.passwordMismatch')); return; }
    setLoading(true);
    try {
      const res = await api.register({ full_name: fullName.trim(), email: email.trim(), password });
      setToken(res.access_token);
      await refreshUser();
      nav('/app');
    } catch (err: any) {
      setError(err.message || t('common.error'));
    } finally { setLoading(false); }
  };

  const submitForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await api.forgotPassword(email.trim());
      setInfo(res.message || t('login.forgotSent'));
      if (res.dev_reset_token) setResetToken(res.dev_reset_token);
      setMode('reset');
    } catch (err: any) {
      setError(err.message || t('common.error'));
    } finally { setLoading(false); }
  };

  const submitReset = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (newPassword !== confirmPassword) { setError(t('login.passwordMismatch')); return; }
    setLoading(true);
    try {
      await api.resetPassword({ token: resetToken.trim(), new_password: newPassword });
      setInfo(t('login.resetSuccess'));
      setPassword('');
      setConfirmPassword('');
      setNewPassword('');
      setResetToken('');
      setMode('login');
    } catch (err: any) {
      setError(err.message || t('common.error'));
    } finally { setLoading(false); }
  };

  const inputCls = 'mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 text-[14px] text-[#0B1220] outline-none transition placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:ring-4 focus:ring-[#2563EB]/10';
  const primaryBtn = 'inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0B1220] px-5 text-[14px] font-semibold text-white transition hover:bg-[#16233a] disabled:cursor-not-allowed disabled:opacity-60';

  return (
    <div className="min-h-screen bg-[#F5F7FA] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_30px_100px_-50px_rgba(11,18,32,0.35)] sm:min-h-[calc(100vh-3rem)] lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative min-h-[220px] overflow-hidden bg-[#0B1220] sm:min-h-[300px] lg:min-h-full">
          <img src="/images/login-side.jpg" alt="Healthcare professionals collaborating in a clinical environment" className="absolute inset-0 h-full w-full object-cover" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/55 via-[#0B1220]/10 to-[#0B1220]/20 lg:bg-gradient-to-r lg:from-transparent lg:via-[#0B1220]/5 lg:to-[#0B1220]/20" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium tracking-wide text-white/90 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4]" /> MEDPULSE AI
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-12 lg:px-14 xl:px-16">
          <div className="flex items-center justify-between gap-4">
            <LogoLink size={40} />
            <LanguageSwitcher />
          </div>

          <div className="mt-10 sm:mt-12">
            {mode === 'login' && (
              <>
                <h1 className="text-[28px] font-semibold tracking-tight text-[#0B1220] sm:text-[32px]">{t('login.title')}</h1>
                <p className="mt-3 max-w-sm text-[14px] leading-6 text-slate-500">{t('login.subtitle')}</p>
                <form onSubmit={submitLogin} className="mt-8 space-y-5 sm:mt-10">
                  <div>
                    <label htmlFor="login-email" className="block text-[13px] font-medium text-[#0B1220]">{t('login.email')}</label>
                    <input id="login-email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="login-password" className="block text-[13px] font-medium text-[#0B1220]">{t('login.password')}</label>
                      <button type="button" onClick={() => { resetMessages(); setMode('forgot'); }} className="text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8]">{t('login.forgot')}</button>
                    </div>
                    <div className="relative mt-2">
                      <input id="login-password" type={showPassword ? 'text' : 'password'} className={`${inputCls} mt-0 pr-12`} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
                      <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-1 top-1 grid h-10 w-10 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label={showPassword ? t('login.hide') : t('login.show')}>
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  {error && <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] text-red-600">{error}</div>}
                  {info && <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-700">{info}</div>}
                  <button disabled={loading} className={primaryBtn}>{loading ? t('login.signingIn') : t('login.signIn')} {!loading && <ArrowRight size={16} />}</button>
                </form>
                <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6 text-[13px]">
                  <Link to="/" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-[#0B1220]"><ArrowLeft size={14} /> {t('login.back')}</Link>
                  <button type="button" onClick={() => { resetMessages(); setMode('register'); }} className="font-medium text-[#2563EB] hover:text-[#1D4ED8]">{t('login.createAccount')}</button>
                </div>
              </>
            )}

            {mode === 'register' && (
              <>
                <h1 className="text-[28px] font-semibold tracking-tight text-[#0B1220] sm:text-[32px]">{t('login.createTitle')}</h1>
                <p className="mt-3 max-w-sm text-[14px] leading-6 text-slate-500">{t('login.createDesc')}</p>
                <form onSubmit={submitRegister} className="mt-8 space-y-5">
                  <div>
                    <label className="block text-[13px] font-medium text-[#0B1220]">{t('login.fullName')}</label>
                    <input className={inputCls} value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#0B1220]">{t('login.email')}</label>
                    <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#0B1220]">{t('login.password')}</label>
                    <input type={showPassword ? 'text' : 'password'} className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#0B1220]">{t('login.confirmPassword')}</label>
                    <input type={showPassword ? 'text' : 'password'} className={inputCls} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} />
                  </div>
                  {error && <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] text-red-600">{error}</div>}
                  <button disabled={loading} className={primaryBtn}>{loading ? t('login.creating') : t('login.createSubmit')}</button>
                </form>
                <div className="mt-8 border-t border-slate-100 pt-6 text-[13px]">
                  <button type="button" onClick={() => { resetMessages(); setMode('login'); }} className="font-medium text-[#2563EB] hover:text-[#1D4ED8]">{t('login.haveAccount')} {t('login.signIn')}</button>
                </div>
              </>
            )}

            {mode === 'forgot' && (
              <>
                <h1 className="text-[28px] font-semibold tracking-tight text-[#0B1220] sm:text-[32px]">{t('login.forgotTitle')}</h1>
                <p className="mt-3 max-w-sm text-[14px] leading-6 text-slate-500">{t('login.forgotDesc')}</p>
                <form onSubmit={submitForgot} className="mt-8 space-y-5">
                  <div>
                    <label className="block text-[13px] font-medium text-[#0B1220]">{t('login.email')}</label>
                    <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                  {error && <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] text-red-600">{error}</div>}
                  <button disabled={loading} className={primaryBtn}>{loading ? t('login.sending') : t('login.forgotSubmit')}</button>
                </form>
                <div className="mt-8 border-t border-slate-100 pt-6 text-[13px]">
                  <button type="button" onClick={() => { resetMessages(); setMode('login'); }} className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] hover:text-[#1D4ED8]"><ArrowLeft size={14} /> {t('login.backToLogin')}</button>
                </div>
              </>
            )}

            {mode === 'reset' && (
              <>
                <h1 className="text-[28px] font-semibold tracking-tight text-[#0B1220] sm:text-[32px]">{t('login.forgotTitle')}</h1>
                <p className="mt-3 max-w-sm text-[14px] leading-6 text-slate-500">{t('login.forgotSent')}</p>
                <form onSubmit={submitReset} className="mt-8 space-y-5">
                  <div>
                    <label className="block text-[13px] font-medium text-[#0B1220]">{t('login.resetToken')}</label>
                    <input className={inputCls} value={resetToken} onChange={(e) => setResetToken(e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#0B1220]">{t('login.newPassword')}</label>
                    <input type="password" className={inputCls} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#0B1220]">{t('login.confirmPassword')}</label>
                    <input type="password" className={inputCls} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} />
                  </div>
                  {error && <div role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] text-red-600">{error}</div>}
                  {info && <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-700">{info}</div>}
                  <button disabled={loading} className={primaryBtn}>{loading ? t('login.resetting') : t('login.resetSubmit')}</button>
                </form>
                <div className="mt-8 border-t border-slate-100 pt-6 text-[13px]">
                  <button type="button" onClick={() => { resetMessages(); setMode('login'); }} className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] hover:text-[#1D4ED8]"><ArrowLeft size={14} /> {t('login.backToLogin')}</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
