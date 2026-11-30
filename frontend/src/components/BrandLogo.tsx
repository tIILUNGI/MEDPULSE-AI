import { useState } from 'react';
import { LogoMark } from './Logo';

/** MEDPULSE AI official logo mark backed by the real asset, with vector fallback. */
export function BrandLogo({ size = 40, className = '' }: { size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <LogoMark size={size} className={className} />;
  return (
    <img
      src="/brand/medpulse-logo.png"
      alt="MEDPULSE AI"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      onError={() => setFailed(true)}
    />
  );
}
