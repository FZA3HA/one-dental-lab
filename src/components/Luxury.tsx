import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import markImage from '@/assets/brand/mark.png';

const toothMask = { '--tooth-mask': `url(${markImage})` } as CSSProperties;

export function ToothSculpture({ className = '' }: { className?: string }) {
  return (
    <div className={`tooth-sculpture ${className}`} style={toothMask} aria-hidden="true">
      <span className="tooth-aura" />
      <span className="tooth-floor" />
      <div className="tooth-object">
        <span className="tooth-face" />
        <span className="tooth-glint" />
      </div>
    </div>
  );
}

export function GoldRing({
  className = '',
  hole = 61,
  outer = 78,
  tilt = 'rotateX(66deg) rotateZ(-18deg)',
  duration = 30,
}: {
  className?: string;
  hole?: number;
  outer?: number;
  tilt?: string;
  duration?: number;
}) {
  const style = {
    '--ring-hole': `${hole}%`,
    '--ring-outer': `${outer}%`,
    '--ring-tilt': tilt,
    '--ring-duration': `${duration}s`,
  } as CSSProperties;

  return <span className={`gold-ring ${className}`} style={style} aria-hidden="true" />;
}

export function GoldSphere({ className = '' }: { className?: string }) {
  return <span className={`gold-sphere ${className}`} aria-hidden="true" />;
}

export function GoldCoin({
  children,
  className = '',
  size = 40,
}: {
  children: ReactNode;
  className?: string;
  size?: number;
}) {
  const style = {
    '--coin-size': `${size}px`,
    '--coin-font': `${Math.max(11, Math.round(size * 0.32))}px`,
  } as CSSProperties;

  return (
    <span className={`gold-coin ${className}`} style={style} aria-hidden="true">
      <span>{children}</span>
    </span>
  );
}

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16, rootMargin: '0px 0px -8% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function RevealWords({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(false);
  const words = text.split(' ');

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -10% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span
            className={`reveal-word ${shown ? 'is-visible' : ''}`}
            style={{ transitionDelay: `${index * 55}ms` }}
          >
            {word}
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </p>
  );
}
