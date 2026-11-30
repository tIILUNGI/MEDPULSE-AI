import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Database,
  Globe2,
  LineChart,
  Mail,
  Menu,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { LanguageSwitcher, useI18n } from '../i18n';
import { BrandLogo } from '../components/BrandLogo';

const navItems = [
  { href: '#home', key: 'landing2.nav.home' },
  { href: '#services', key: 'landing2.nav.services' },
  { href: '#insights', key: 'landing2.nav.insights' },
  { href: '#about', key: 'landing2.nav.about' },
  { href: '#faq', key: 'landing2.nav.faq' },
  { href: '#contact', key: 'landing2.nav.contact' },
];

const socials = [
  { icon: Globe2, label: 'Website' },
  { icon: Mail, label: 'Email' },
  { icon: Share2, label: 'Share' },
];

const stats = [
  { icon: Globe2, value: 'landing2.stats.1.value', label: 'landing2.stats.1.label' },
  { icon: Database, value: 'landing2.stats.2.value', label: 'landing2.stats.2.label' },
  { icon: BarChart3, value: 'landing2.stats.3.value', label: 'landing2.stats.3.label' },
  { icon: Activity, value: 'landing2.stats.4.value', label: 'landing2.stats.4.label' },
];

const faqs = [
  { q: 'landing2.faq.q1', a: 'landing2.faq.a1' },
  { q: 'landing2.faq.q2', a: 'landing2.faq.a2' },
  { q: 'landing2.faq.q3', a: 'landing2.faq.a3' },
  { q: 'landing2.faq.q4', a: 'landing2.faq.a4' },
];

function LogoLink() {
  return (
    <Link to="/" className="group flex items-center gap-3">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-[#4D8BFF] to-[#1F4FD8] p-[3px] shadow-[0_0_26px_rgba(47,107,255,0.5)] ring-1 ring-white/20">
        <span className="grid h-full w-full place-items-center rounded-full bg-white">
          <BrandLogo size={30} className="h-7 w-7 rounded-full object-contain" />
        </span>
      </span>
      <span className="text-xl font-bold tracking-tight text-white">
        MEDPULSE <span className="text-[#5B8CFF]">AI</span>
      </span>
    </Link>
  );
}

function PulseChart({ id, className = '', stroke = '#4D8BFF' }: { id: string; className?: string; stroke?: string }) {
  return (
    <svg viewBox="0 0 320 140" className={className} fill="none" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.32" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[25, 55, 85, 115].map((y) => (
        <line key={y} x1="0" y1={y} x2="320" y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
      ))}
      <path
        d="M0 108 C 30 100, 45 70, 70 78 S 110 96, 135 62 S 180 30, 205 48 S 250 74, 275 40 S 305 28, 320 34 L 320 140 L 0 140 Z"
        fill={`url(#${id}-fill)`}
      />
      <path
        d="M0 108 C 30 100, 45 70, 70 78 S 110 96, 135 62 S 180 30, 205 48 S 250 74, 275 40 S 305 28, 320 34"
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="320" cy="34" r="4" fill={stroke} />
    </svg>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#5B8CFF]">
      <span className="h-px w-6 bg-[#5B8CFF]/60" />
      {children}
      <span className="h-px w-6 bg-[#5B8CFF]/60" />
    </div>
  );
}

function HeroVisual() {
  const { t } = useI18n();
  return (
    <div className="relative mx-auto w-full max-w-[380px] sm:max-w-[460px] lg:max-w-[500px]">
      <div className="absolute -inset-10 rounded-full bg-[#2563EB]/8 blur-3xl" />
      <div className="relative aspect-square">
        <div className="absolute inset-0 rounded-full border border-white/10" />
        <div className="absolute inset-[7%] rounded-full border border-white/10" />
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-[18deg]" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="none" stroke="#2F6BFF" strokeWidth="1.2" strokeDasharray="46 560" strokeLinecap="round" opacity="0.7" />
          <circle cx="100" cy="100" r="96" fill="none" stroke="#4D8BFF" strokeWidth="7" strokeDasharray="16 586" strokeLinecap="round" />
        </svg>

        <div className="absolute inset-[11%] overflow-hidden rounded-full bg-[#07131F] shadow-[0_30px_90px_-45px_rgba(15,23,42,0.8)] ring-1 ring-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(37,99,235,0.16),transparent_55%),radial-gradient(circle_at_80%_90%,rgba(15,118,110,0.10),transparent_55%)]" />
          <div className="relative flex h-full flex-col justify-center px-7 sm:px-10">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7FA6FF]">
              <Activity size={12} /> {t('landing2.hero.visual.title')}
            </div>
            <div className="mt-1 text-[10px] text-white/45">{t('landing2.hero.visual.subtitle')}</div>

            <div className="mt-4 grid grid-cols-3 gap-1.5">
              {[
                ['32', 'landing2.hero.visual.metric1'],
                ['13', 'landing2.hero.visual.metric2'],
                ['28', 'landing2.hero.visual.metric3'],
              ].map(([value, key]) => (
                <div key={key} className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-2 text-center">
                  <div className="text-lg font-bold leading-none text-white">{value}</div>
                  <div className="mt-1 text-[8px] uppercase tracking-wide text-white/35">{t(key)}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <PulseChart id="heroPulse" className="h-16 w-full sm:h-20" />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-[8px] text-white/35">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {t('landing2.hero.visual.badge')}
              </span>
              <span className="text-right">{t('landing2.hero.visual.note')}</span>
            </div>
          </div>
        </div>

        <div className="absolute -left-2 bottom-10 rounded-2xl border border-white/10 bg-[#0A1728]/95 p-3 shadow-2xl backdrop-blur sm:-left-5">
          <div className="flex items-center gap-2 text-[9px] font-medium uppercase tracking-wide text-white/35">
            <ShieldCheck size={12} className="text-emerald-400" /> {t('landing2.hero.visual.floatTitle')}
          </div>
          <div className="mt-1 text-sm font-semibold text-white">{t('landing2.hero.visual.floatValue')}</div>
          <div className="text-[9px] text-white/35">{t('landing2.hero.visual.floatNote')}</div>
        </div>

        <div className="absolute -right-1 top-8 rounded-full border border-[#2F6BFF]/30 bg-[#0A1728]/95 px-3 py-1.5 text-[9px] font-medium text-[#8FB2FF] shadow-xl backdrop-blur sm:-right-3">
          {t('landing2.hero.visual.chip')}
        </div>
      </div>
    </div>
  );
}

function ServiceVisual({ variant, label }: { variant: 1 | 2 | 3; label: string }) {
  return (
    <div className="relative mt-5 h-40 overflow-hidden rounded-2xl border border-white/10 bg-[#06101B] p-3">
      <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-white/35">
        <span>{label}</span>
        <span className="h-1.5 w-1.5 rounded-full bg-[#3B7BFF]" />
      </div>
      {variant === 1 && (
        <div className="mt-4 space-y-3">
          {['Beds', 'ICU', 'A&E'].map((k, i) => (
            <div key={k} className="flex items-center gap-2">
              <span className="w-8 text-[9px] text-white/35">{k}</span>
              <div className="h-1.5 flex-1 rounded-full bg-white/10">
                <div className="h-1.5 rounded-full bg-gradient-to-r from-[#2F6BFF] to-[#7FA6FF]" style={{ width: `${[63, 78, 86][i]}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      {variant === 2 && (
        <>
          <PulseChart id="svc2" className="mt-3 h-24 w-full" stroke="#7FA6FF" />
          <div className="mt-1 flex justify-between text-[9px] text-white/30"><span>now</span><span>+4Q</span></div>
        </>
      )}
      {variant === 3 && (
        <div className="mt-2 flex items-center justify-center gap-4">
          <svg viewBox="0 0 120 120" className="h-24 w-24 -rotate-90" aria-hidden="true">
            <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
            <circle cx="60" cy="60" r="48" fill="none" stroke="#2FD4A7" strokeWidth="10" strokeLinecap="round" strokeDasharray="210 302" />
          </svg>
          <div className="space-y-2 text-[9px] text-white/40">
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#2FD4A7]" /> Efficiency</div>
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#3B7BFF]" /> Access</div>
            <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#7FA6FF]" /> Outcome</div>
          </div>
        </div>
      )}
    </div>
  );
}

function AboutCollage() {
  const { t } = useI18n();
  return (
    <div className="relative mx-auto min-h-[430px] w-full max-w-[560px] sm:min-h-[480px]">
      <div className="absolute bottom-10 left-0 h-44 w-44 rotate-12 rounded-[42%] bg-gradient-to-br from-[#1E40AF]/80 to-[#1D4ED8]/60 opacity-70 sm:h-52 sm:w-52" />
      <div
        className="absolute -top-4 right-2 h-20 w-24 opacity-40"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)', backgroundSize: '12px 12px' }}
      />
      <div
        className="absolute bottom-0 left-1/3 h-16 w-20 opacity-25"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)', backgroundSize: '12px 12px' }}
      />

      <div className="relative z-10 w-[84%] rounded-[1.75rem] border border-white/10 bg-[#07131F] p-4 shadow-2xl">
        <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-white/35">
          <span>{t('landing2.about.visual1')}</span>
          <BarChart3 size={14} className="text-[#5B8CFF]" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {['Beds', 'ICU', 'A&E'].map((k, i) => (
            <div key={k} className="rounded-lg bg-white/[0.04] p-2">
              <div className="text-[8px] text-white/35">{k}</div>
              <div className="mt-1 h-1.5 rounded-full bg-white/10">
                <div className="h-1.5 rounded-full bg-[#2F6BFF]" style={{ width: `${[66, 78, 84][i]}%` }} />
              </div>
            </div>
          ))}
        </div>
        <PulseChart id="aboutMain" className="mt-3 h-24 w-full" />
        <div className="mt-1 flex justify-between text-[8px] text-white/25"><span>Q1</span><span>Q4</span></div>
      </div>

      <div className="absolute bottom-0 right-0 z-20 w-[62%] rounded-[1.5rem] border border-white/10 bg-[#0A1728] p-4 shadow-2xl">
        <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-white/35">
          <span>{t('landing2.about.visual2')}</span>
          <LineChart size={14} className="text-emerald-300" />
        </div>
        <PulseChart id="aboutForecast" className="mt-3 h-16 w-full" stroke="#2FD4A7" />
        <div className="mt-1 flex justify-between text-[8px] text-white/25"><span>t</span><span>t+4</span></div>
      </div>

      <div className="absolute bottom-14 left-3 z-30 grid h-28 w-28 place-items-center rounded-full bg-[#1D4ED8] text-center shadow-[0_16px_40px_-18px_rgba(37,99,235,0.55)] ring-[10px] ring-[#050B14]">
        <div>
          <div className="text-2xl font-bold leading-none text-white">{t('landing2.about.badge.value')}</div>
          <div className="mt-1 text-[8px] font-medium uppercase tracking-widest text-white/70">{t('landing2.about.badge.label')}</div>
        </div>
      </div>

      <div className="absolute left-2 top-10 z-0 h-16 w-16 rounded-full bg-[#2563EB]/10 blur-2xl" />
    </div>
  );
}

function FaqCollage() {
  const { t } = useI18n();
  return (
    <div className="relative mt-10 min-h-[250px]">
      <div className="relative z-10 w-[78%] rounded-[1.5rem] border border-white/10 bg-[#07131F] p-4 shadow-2xl">
        <div className="text-[9px] uppercase tracking-[0.18em] text-white/35">{t('landing2.about.visual3')}</div>
        <div className="mt-3 space-y-2.5">
          {['Source', 'Period', 'Unit'].map((label, i) => (
            <div key={label} className="flex items-center gap-2 text-[10px] text-white/50">
              <span className="grid h-4 w-4 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"><Check size={9} /></span>
              <span className="flex-1">{label}</span>
              <span className="h-1 w-10 rounded-full bg-white/10">
                <span className="block h-1 rounded-full bg-[#2F6BFF]" style={{ width: `${[70, 90, 60][i]}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 right-0 z-20 w-[58%] rounded-2xl border border-white/10 bg-[#0A1728] p-4 shadow-2xl">
        <div className="text-[9px] uppercase tracking-[0.18em] text-white/35">{t('landing2.hero.visual.floatTitle')}</div>
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[9px] font-medium text-emerald-300">
          <ShieldCheck size={11} /> challenge_synthetic
        </div>
        <PulseChart id="faqCollage" className="mt-3 h-12 w-full" stroke="#7FA6FF" />
      </div>

      <div className="absolute -left-4 top-6 z-0 h-24 w-24 rotate-12 rounded-2xl bg-[#2F6BFF]/20 blur-xl" />
    </div>
  );
}

export function Landing() {
  const { t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const docsUrl = `${(import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace('/api/v1', '')}/docs`;

  return (
    <div className="min-h-screen scroll-smooth bg-[#050B14] text-white selection:bg-[#2F6BFF]/40">
      {/* Top utility bar */}
      <div className="border-b border-white/10 bg-[#08111D] text-[10px] text-white/45 sm:text-[11px]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#2F6BFF]" />
            <a href="#home" className="text-white/70 transition hover:text-white">{t('landing2.topbar.tag')}</a>
            <span className="text-white/15">|</span>
            <span className="truncate">{t('landing2.topbar.tagline')}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/login" className="transition hover:text-white">{t('landing2.topbar.login')}</Link>
            <span className="text-white/15">/</span>
            <Link to="/login" className="transition hover:text-white">{t('landing2.topbar.register')}</Link>
            <span className="hidden text-white/15 sm:inline">/</span>
            <a href={docsUrl} target="_blank" rel="noreferrer" className="hidden transition hover:text-white sm:inline">{t('landing2.topbar.docs')}</a>
            <ShieldCheck size={12} className="ml-1 hidden text-[#5B8CFF] sm:block" />
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0A1624]/95 px-4 py-3 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:px-5">
          <LogoLink />

          <nav className="hidden items-center lg:flex">
            {navItems.map((item, index) => (
              <div key={item.href} className="flex items-center">
                <a href={item.href} className="px-3 py-2 text-[12px] font-medium text-white/60 transition hover:text-white">
                  {t(item.key)}
                </a>
                {index < navItems.length - 1 && <span className="h-3 w-px bg-white/10" />}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:block">
              <LanguageSwitcher variant="dark" />
            </div>
            <Link
              to="/login"
              className="hidden items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-[12px] font-semibold text-white transition hover:bg-[#1D4ED8] sm:inline-flex"
            >
              {t('landing2.nav.cta')} <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white/80 lg:hidden"
              aria-label={mobileOpen ? t('app.close') : t('app.menu')}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mx-auto mt-2 max-w-[1440px] rounded-3xl border border-white/10 bg-[#07131F] px-4 pb-5 pt-3 shadow-2xl lg:hidden">
            <nav className="grid gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white"
                >
                  {t(item.key)}
                </a>
              ))}
            </nav>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <LanguageSwitcher variant="dark" />
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                {t('landing2.nav.cta')} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section id="home" className="relative overflow-hidden">
          <div className="mx-auto max-w-[1440px] px-3 pb-10 pt-4 sm:px-6">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[linear-gradient(135deg,#0B1624_0%,#102235_55%,#0C1B2B_100%)] px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(37,99,235,0.12),transparent_38%),radial-gradient(circle_at_20%_80%,rgba(15,118,110,0.08),transparent_35%)]" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.02))]" />

              <div className="relative grid gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
                <div className="reveal">
                  <h1 className="text-[2.55rem] font-bold leading-[0.98] tracking-[-0.035em] sm:text-5xl lg:text-[3.9rem]">
                    <span className="block text-white">{t('landing2.hero.title1')}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="text-[#4F8DF7]">{t('landing2.hero.title2')}</span>
                      <span className="inline-block h-[0.75em] w-[3px] bg-white/40" />
                      <span className="text-white">{t('landing2.hero.title3')}</span>
                    </span>
                  </h1>

                  <p className="mt-6 max-w-[520px] text-[14px] leading-7 text-white/55 sm:text-[15px]">
                    {t('landing2.hero.description')}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {[t('landing2.hero.bullet1'), t('landing2.hero.bullet2')].map((bullet) => (
                      <li key={bullet} className="flex items-center gap-2.5 text-[12px] text-white/60">
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#2563EB]/30 bg-[#2563EB]/10 text-[#93B4FD]">
                          <Check size={11} />
                        </span>
                        {bullet}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 flex items-center gap-3">
                    <span className="text-[11px] text-white/35">{t('landing2.hero.follow')}</span>
                    {socials.map(({ icon: Icon, label }) => (
                      <a
                        key={label}
                        href="#contact"
                        aria-label={label}
                        className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white/55 transition hover:border-[#3B7BFF]/50 hover:bg-[#3B7BFF]/15 hover:text-white"
                      >
                        <Icon size={13} />
                      </a>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-[13px] font-semibold text-white transition hover:bg-[#1D4ED8]"
                    >
                      {t('landing2.hero.cta')} <ArrowRight size={15} />
                    </Link>
                    <a href="#services" className="text-[11px] text-white/40 underline-offset-4 transition hover:text-white/70 hover:underline">
                      {t('landing2.nav.services')}
                    </a>
                  </div>
                </div>

                <div className="reveal">
                  <HeroVisual />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="relative scroll-mt-24 py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="text-center">
              <Eyebrow>{t('landing2.services.eyebrow')}</Eyebrow>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
                {t('landing2.services.title')}
              </h2>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-3">
              {[
                { key: 'card1', icon: Globe2, variant: 1 as const, visual: 'landing2.services.visual1' },
                { key: 'card2', icon: LineChart, variant: 2 as const, visual: 'landing2.services.visual2' },
                { key: 'card3', icon: BarChart3, variant: 3 as const, visual: 'landing2.services.visual3' },
              ].map(({ key, icon: Icon, variant, visual }) => (
                <div
                  key={key}
                  className="group relative rounded-[1.75rem] border border-white/10 bg-[#081320] px-5 pb-5 pt-12 text-center transition duration-300 hover:-translate-y-1 hover:border-[#3B7BFF]/40 hover:bg-[#091726]"
                >
                  <div className="absolute -top-7 left-1/2 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-xl bg-[#2563EB] text-white shadow-[0_0_0_7px_#050B14,0_10px_24px_-12px_rgba(37,99,235,0.6)]">
                    <Icon size={23} />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{t(`landing2.services.${key}.title`)}</h3>
                  <p className="mx-auto mt-2 max-w-[270px] text-[12px] leading-6 text-white/45">
                    {t(`landing2.services.${key}.desc`)}
                  </p>
                  <ServiceVisual variant={variant} label={t(visual)} />
                </div>
              ))}
            </div>

            <div className="mt-10 flex items-center justify-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`h-1.5 rounded-full transition ${i === 0 ? 'w-6 bg-[#2F6BFF]' : 'w-1.5 bg-white/20'}`} />
              ))}
            </div>
          </div>
        </section>

        {/* Stats */}
        <section id="insights" className="scroll-mt-24 border-y border-white/5 bg-[#060E18] py-10">
          <div className="mx-auto grid max-w-[1240px] gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
            {stats.map(({ icon: Icon, value, label }, index) => (
              <div
                key={value}
                className={`flex items-center gap-4 ${index < stats.length - 1 ? 'lg:border-r lg:border-white/5 lg:pr-6' : ''}`}
              >
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#3B7BFF]/30 bg-[#3B7BFF]/5 text-[#6F9CFF]">
                  <Icon size={21} />
                </div>
                <div>
                  <div className="text-3xl font-bold tracking-tight text-white">{t(value)}</div>
                  <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-white/40">{t(label)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* About */}
        <section id="about" className="relative scroll-mt-24 overflow-hidden py-20 sm:py-24">
          <div className="pointer-events-none absolute right-0 top-1/2 hidden -translate-y-1/2 xl:block">
            <span
              className="block rotate-180 text-[150px] font-bold leading-none tracking-tighter text-transparent"
              style={{ writingMode: 'vertical-rl', WebkitTextStroke: '1px rgba(255,255,255,0.06)' }}
            >
              MEDPULSE
            </span>
          </div>

          <div className="mx-auto grid max-w-[1240px] gap-16 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
            <AboutCollage />

            <div>
              <Eyebrow>{t('landing2.about.eyebrow')}</Eyebrow>
              <h2 className="mt-4 max-w-[520px] text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
                {t('landing2.about.title')}
              </h2>
              <p className="mt-5 max-w-[520px] text-[13px] leading-7 text-white/50">{t('landing2.about.description')}</p>

              <ul className="mt-6 space-y-3">
                {[t('landing2.about.bullet1'), t('landing2.about.bullet2'), t('landing2.about.bullet3')].map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-[12px] leading-6 text-white/55">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#2563EB]/30 bg-[#2563EB]/10 text-[#93B4FD]">
                      <Check size={11} />
                    </span>
                    {bullet}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-[13px] font-semibold text-white transition hover:bg-[#1D4ED8]"
                >
                  {t('landing2.about.cta')} <ArrowRight size={15} />
                </Link>
                <div className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] p-1">
                  {['landing2.about.tab1', 'landing2.about.tab2', 'landing2.about.tab3'].map((key, index) => (
                    <span
                      key={key}
                      className={`rounded-full px-3 py-1.5 text-[10px] font-medium transition ${index === 0 ? 'bg-white/10 text-white' : 'text-white/40'}`}
                    >
                      {t(key)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="relative scroll-mt-24 overflow-hidden bg-[linear-gradient(180deg,#07201F_0%,#06121A_100%)] py-20 sm:py-24">
          <div className="mx-auto grid max-w-[1240px] gap-14 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <Eyebrow>{t('landing2.faq.eyebrow')}</Eyebrow>
              <h2 className="mt-4 max-w-[460px] text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.55rem]">
                {t('landing2.faq.title')}
              </h2>
              <p className="mt-4 max-w-[440px] text-[12px] leading-6 text-white/45">{t('landing2.faq.description')}</p>
              <FaqCollage />
            </div>

            <div className="space-y-3">
              {faqs.map((faq, index) => {
                const active = openFaq === index;
                return (
                  <div
                    key={faq.q}
                    className={`overflow-hidden rounded-2xl border transition ${active ? 'border-[#2563EB]/50 bg-[#1E3A8A]' : 'border-white/10 bg-[#081320] hover:border-white/20'}`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(active ? -1 : index)}
                      className="flex w-full items-center gap-3 px-4 py-4 text-left"
                      aria-expanded={active}
                    >
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${active ? 'bg-white/20 text-white' : 'bg-white/5 text-[#6F9CFF]'}`}>
                        {active ? <Minus size={14} /> : <Plus size={14} />}
                      </span>
                      <span className="flex-1 text-[13px] font-medium text-white">{t(faq.q)}</span>
                      <ChevronDown size={16} className={`shrink-0 text-white/50 transition ${active ? 'rotate-180 text-white/80' : ''}`} />
                    </button>

                    {active && (
                      <div className="px-4 pb-4">
                        <div className="rounded-xl bg-[#0B1624]/90 p-4 text-[11px] leading-6 text-white/70">{t(faq.a)}</div>
                        <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2">
                          <div className="h-10 w-16 shrink-0 rounded-lg bg-[#0A1728] p-1.5">
                            <PulseChart id={`faq-${index}`} className="h-full w-full" stroke="#7FA6FF" />
                          </div>
                          <div className="text-[9px] uppercase tracking-wide text-white/45">Source · Period · Unit · Provenance</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="border-t border-white/10 bg-[#03070D] py-12">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div>
              <LogoLink />
              <p className="mt-4 max-w-sm text-[12px] leading-6 text-white/40">{t('landing.footer.tagline')}</p>
              <div className="mt-4">
                <LanguageSwitcher variant="dark" />
              </div>
            </div>

            <FooterColumn
              title={t('landing.footer.platform')}
              links={[
                [t('landing.footer.overview'), '/app'],
                [t('landing.footer.global'), '/app/global-health'],
                [t('landing.footer.predictive'), '/app/predictive'],
                [t('landing.footer.efficiency'), '/app/efficiency'],
              ]}
            />
            <FooterColumn
              title={t('landing.footer.resources')}
              links={[
                [t('landing.footer.docs'), docsUrl],
                [t('landing.footer.api'), docsUrl],
                [t('landing.footer.data'), '#faq'],
              ]}
            />
            <FooterColumn
              title={t('landing.footer.company')}
              links={[
                [t('landing.footer.about'), '#about'],
                [t('landing.footer.contact'), '#contact'],
              ]}
            />
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-[10px] text-white/30 sm:flex-row sm:items-center sm:justify-between">
            <span>{t('landing.footer.rights')}</span>
            <span>{t('landing.footer.disclaimer')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterColumn({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="text-[12px] font-semibold text-white/80">{title}</div>
      <ul className="mt-4 space-y-2.5 text-[11px] text-white/40">
        {links.map(([label, href]) => (
          <li key={label}>
            {href.startsWith('/') ? (
              <Link to={href} className="transition hover:text-white">{label}</Link>
            ) : (
              <a href={href} className="transition hover:text-white">{label}</a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

