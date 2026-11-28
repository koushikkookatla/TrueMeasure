import { useId } from 'react';

const SIZE_MAP = {
  sm: {
    icon: 'h-8 w-8',
    wordmark: 'text-base',
    subtitle: 'text-[10px]',
    gap: 'gap-2.5',
  },
  md: {
    icon: 'h-10 w-10',
    wordmark: 'text-xl',
    subtitle: 'text-[11px]',
    gap: 'gap-3',
  },
  lg: {
    icon: 'h-12 w-12',
    wordmark: 'text-2xl',
    subtitle: 'text-xs',
    gap: 'gap-3.5',
  },
};

export default function BrandLogo({
  variant = 'light',
  size = 'md',
  showSubtitle = true,
  subtitleText = 'Verified instruments. Trusted readings.',
}) {
  const rawId = useId().replace(/:/g, '');
  const tileGradId = `tileGrad-${rawId}`;
  const borderGradId = `goldBorder-${rawId}`;
  const metalGradId = `goldMetal-${rawId}`;

  const s = SIZE_MAP[size] || SIZE_MAP.md;
  const isLightOnDark = variant === 'light';
  const isCompactMeta = subtitleText === 'METROLOGY AUTHORITY';

  return (
    <div className={`inline-flex items-center ${s.gap}`}>
      {/* Dark Charcoal Crest Tile + Shield + Brushed Gold Balance Scale */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${s.icon} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={tileGradId} x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2C303B" />
            <stop offset="100%" stopColor="#1A1D24" />
          </linearGradient>
          <linearGradient id={borderGradId} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F1DB9A" />
            <stop offset="50%" stopColor="#C6A453" />
            <stop offset="100%" stopColor="#8F6F2B" />
          </linearGradient>
          <linearGradient id={metalGradId} x1="22" y1="16" x2="42" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5E1A4" />
            <stop offset="50%" stopColor="#C9A755" />
            <stop offset="100%" stopColor="#96752E" />
          </linearGradient>
        </defs>

        <rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="14"
          fill={`url(#${tileGradId})`}
          stroke={`url(#${borderGradId})`}
          strokeWidth="1.2"
        />
        <path
          d="M15 2.5H49C55.9 2.5 61.5 8.1 61.5 15"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Symmetrical Heraldic Shield */}
        <path
          d="M32 10.5L50 17.5V31.5C50 42.6 42.1 51.3 32 54.5C21.9 51.3 14 42.6 14 31.5V17.5L32 10.5Z"
          stroke="#F8F7F2"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M32 13.5L47.2 19.4V31.3C47.2 40.9 40.5 48.5 32 51.4C23.5 48.5 16.8 40.9 16.8 31.3V19.4L32 13.5Z"
          stroke="#C6A453"
          strokeWidth="0.9"
          strokeOpacity="0.45"
          strokeLinejoin="round"
        />

        {/* Precision Balance Scale */}
        <rect x="30.5" y="21" width="3" height="21" rx="1" fill={`url(#${metalGradId})`} />
        <rect x="26" y="41.5" width="12" height="2.2" rx="1" fill={`url(#${metalGradId})`} />
        <rect x="23.5" y="43.8" width="17" height="2.4" rx="1.2" fill={`url(#${metalGradId})`} />
        <polygon points="32,16.8 34.4,19.8 32,22.8 29.6,19.8" fill={`url(#${metalGradId})`} />

        <line x1="19.5" y1="24.5" x2="44.5" y2="24.5" stroke="#F5EFE0" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="19.5" cy="24.5" r="1.5" fill="#F1DB9A" />
        <circle cx="44.5" cy="24.5" r="1.5" fill="#F1DB9A" />

        <path d="M19.5 24.5L15.8 34.5H23.2L19.5 24.5Z" stroke="#F5EFE0" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="15.3" y1="34.8" x2="23.7" y2="34.8" stroke={`url(#${metalGradId})`} strokeWidth="2" strokeLinecap="round" />

        <path d="M44.5 24.5L40.8 34.5H48.2L44.5 24.5Z" stroke="#F5EFE0" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="40.3" y1="34.8" x2="48.7" y2="34.8" stroke={`url(#${metalGradId})`} strokeWidth="2" strokeLinecap="round" />
      </svg>

      {/* Wordmark + Tagline */}
      <div className="leading-tight text-left">
        <div className={`tracking-tight ${s.wordmark}`}>
          <span className={`font-extrabold ${isLightOnDark ? 'text-white' : 'text-[#1E2129]'}`}>
            True
          </span>
          <span
            className={`font-normal ${isLightOnDark
                ? 'text-[#D4B46A]'
                : size === 'lg'
                  ? 'text-[#2C303A] underline decoration-[#C6A453] decoration-2 underline-offset-4'
                  : 'text-[#2C303A]'
              }`}
          >
            Measure
          </span>
          {!isLightOnDark && size !== 'lg' && (
            <span className="text-[#C6A453] font-bold">.</span>
          )}
        </div>
        {showSubtitle && (
          <div
            className={`mt-0.5 ${s.subtitle} ${isCompactMeta
                ? `uppercase tracking-[0.18em] font-semibold ${isLightOnDark ? 'text-[#B89D5A]/90' : 'text-[#5C606A]'
                }`
                : `font-medium ${isLightOnDark ? 'text-[#D1D5DB]' : 'text-[#5C606A]'}`
              }`}
          >
            {subtitleText}
          </div>
        )}
      </div>
    </div>
  );
}
