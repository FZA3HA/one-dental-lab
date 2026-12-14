import { BRAND } from '@/lib/site';
import logoImage from '@/assets/brand/logo.png';

export function LogoShowcase({ className = '' }: { className?: string }) {
  return (
    <div className={`logo-showcase ${className}`} aria-hidden="true">
      <span className="logo-showcase-glow" />
      <div className="logo-frame logo-showcase-frame">
        <img src={logoImage} alt={BRAND} className="logo-showcase-image" />
      </div>
      <div className="logo-showcase-caption">
        <span className="logo-showcase-rule" />
        <span className="logo-showcase-diamond" />
        <span className="logo-showcase-rule" />
      </div>
    </div>
  );
}
