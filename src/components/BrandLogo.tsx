import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Custom Maison AUREL Emblem & Wordmark
 * Architectural filigree arch with intersecting monogram 'A' and star-cut diamond seal.
 */
export default function BrandLogo({
  variant = 'dark',
  showTagline = false,
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const isLight = variant === 'light';
  const primaryText = isLight ? '#FAF7F2' : '#1B1614';
  const goldAccent = isLight ? '#DEC08A' : '#B99149';
  const emblemBg = isLight ? 'rgba(250, 247, 242, 0.06)' : '#1B1614';
  const strokeMain = '#FAF7F2';
  const subColor = isLight ? '#DEC08A' : '#8A682B';

  const markSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const wordSizes = {
    sm: 'text-base tracking-[0.3em]',
    md: 'text-lg tracking-[0.34em]',
    lg: 'text-2xl tracking-[0.36em]',
  };

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${markSizes[size]} shrink-0`}
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="45"
          height="45"
          rx="14"
          fill={emblemBg}
          stroke={goldAccent}
          strokeWidth="1.2"
          strokeOpacity={isLight ? '0.55' : '0.45'}
        />
        <path
          d="M12 37V22C12 14.8 17.4 9.5 24 9.5C30.6 9.5 36 14.8 36 22V37"
          stroke={goldAccent}
          strokeWidth="1.2"
          strokeOpacity="0.6"
        />
        <path
          d="M24 13.5L32.8 34.5H29.4L24 21L18.6 34.5H15.2L24 13.5Z"
          fill={strokeMain}
        />
        <path
          d="M17.5 28.5H30.5"
          stroke={goldAccent}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M24 6.5L25.3 9.2L28 10.5L25.3 11.8L24 14.5L22.7 11.8L20 10.5L22.7 9.2L24 6.5Z"
          fill={goldAccent}
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-semibold uppercase ${wordSizes[size]}`}
          style={{ color: primaryText }}
        >
          AUREL
        </span>
        {showTagline && (
          <span
            className="text-[9px] uppercase tracking-[0.34em] font-medium mt-1"
            style={{ color: subColor }}
          >
            Maison Atelier
          </span>
        )}
      </span>
    </span>
  );
}
