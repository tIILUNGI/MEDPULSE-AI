import { Link } from 'react-router-dom';

/** MEDPULSE AI brand mark — official asset with vector fallback. */
export function LogoMark({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-hidden="true"
      aria-label="MEDPULSE AI"
    >
      <defs>
        <linearGradient id="mp-cross" x1="6" y1="6" x2="40" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B2A5B" />
          <stop offset="52%" stopColor="#0E7490" />
          <stop offset="100%" stopColor="#14B8A6" />
        </linearGradient>
        <linearGradient id="mp-orbit" x1="2" y1="8" x2="62" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B2A5B" />
          <stop offset="60%" stopColor="#0E7490" />
          <stop offset="100%" stopColor="#2DD4BF" />
        </linearGradient>
        <linearGradient id="mp-bars" x1="50" y1="18" x2="64" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0E7490" />
          <stop offset="100%" stopColor="#2DD4BF" />
        </linearGradient>
      </defs>

      <ellipse cx="32" cy="32" rx="29" ry="12.5" transform="rotate(-18 32 32)" fill="none" stroke="url(#mp-orbit)" strokeWidth="2.1" opacity="0.95" />
      <rect x="13" y="7.5" width="17" height="45" rx="5" fill="url(#mp-cross)" />
      <rect x="2.5" y="21.5" width="38" height="17" rx="5" fill="url(#mp-cross)" />
      <path d="M6 30h8.5l3.2-6.5 4.3 13.5 3.8-7h5.6" fill="none" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <g>
        <circle cx="45" cy="26" r="10.2" fill="#ffffff" stroke="#0B2A5B" strokeWidth="1.3" />
        <path d="M45 15.8c-3.4 3-3.4 17.4 0 20.4M45 15.8c3.4 3 3.4 17.4 0 20.4M35.2 23.4h19.6M36.4 29.2h17.2" fill="none" stroke="#0B2A5B" strokeWidth="0.7" opacity="0.35" />
        <path d="M39.4 21.2c1.5-2.2 4.6-2.6 6.2-0.7 1.4 1.7 0.2 3.4-1.6 3.9-2.2 0.6-3.4 2.6-5.2 1.6-1.6-0.9-0.6-3.6 0.6-4.8Z" fill="#0B2A5B" />
        <path d="M46.2 28.2c1.6-0.8 3.6 0.1 3.7 1.9 0.1 1.7-1.7 2.3-3.1 1.8-1.4-0.5-2.1-2.9-0.6-3.7Z" fill="#0B2A5B" />
        <path d="M38.6 27.6c1.1-0.6 2.6 0.2 2.5 1.5-0.1 1.3-1.6 1.9-2.6 1.2-1-0.7-0.9-2.1 0.1-2.7Z" fill="#0B2A5B" opacity="0.9" />
      </g>
      <g fill="url(#mp-bars)">
        <rect x="52.4" y="30.6" width="2.8" height="7.4" rx="1" />
        <rect x="56.2" y="27.4" width="2.8" height="10.6" rx="1" />
        <rect x="60" y="24" width="2.8" height="14" rx="1" />
      </g>
      <path d="M3 32a29 12.5 0 0 1 58 0" transform="rotate(-18 32 32)" fill="none" stroke="url(#mp-orbit)" strokeWidth="2.1" opacity="0.55" />
    </svg>
  );
}

/** MEDPULSE AI wordmark lockup. */
export function LogoLockup({
  dark = false,
  size = 40,
  subtitle,
  className = '',
}: {
  dark?: boolean;
  size?: number;
  subtitle?: string;
  className?: string;
}) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <LogoMark size={size} />
      <span className="min-w-0">
        <span className={`block text-xl font-bold leading-none tracking-tight ${dark ? 'text-white' : 'text-[#0B2A5B]'}`}>
          MEDPULSE <span className="text-[#14B8A6]">AI</span>
        </span>
        {subtitle && (
          <span className={`mt-1 block truncate text-[11px] ${dark ? 'text-white/60' : 'text-slate-500'}`}>{subtitle}</span>
        )}
      </span>
    </span>
  );
}

export function LogoLink({
  to = '/',
  dark = false,
  size = 40,
  subtitle,
}: {
  to?: string;
  dark?: boolean;
  size?: number;
  subtitle?: string;
}) {
  return (
    <Link to={to} className="inline-flex">
      <LogoLockup dark={dark} size={size} subtitle={subtitle} />
    </Link>
  );
}
