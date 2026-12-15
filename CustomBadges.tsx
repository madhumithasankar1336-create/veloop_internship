import React from 'react';
import { EarningOpportunity } from '../../types/level';

interface LevelHexBadgeProps {
  levelCode: string;
  size?: 'sm' | 'md' | 'lg';
  accent?: 'slate' | 'bronze' | 'silver' | 'gold' | 'emerald' | 'indigo';
  locked?: boolean;
}

const ACCENT_PALETTES = {
  slate: { outer: '#64748B', inner: '#1E293B', rim: '#94A3B8', text: '#E2E8F0' },
  bronze: { outer: '#B47B48', inner: '#2A1F1A', rim: '#E3A872', text: '#FDE6CE' },
  silver: { outer: '#94A3B8', inner: '#1F2937', rim: '#E2E8F0', text: '#F8FAFC' },
  gold: { outer: '#D49B35', inner: '#272017', rim: '#FAD87A', text: '#FEF3C7' },
  emerald: { outer: '#10B981', inner: '#112A24', rim: '#6EE7B7', text: '#D1FAE5' },
  indigo: { outer: '#6366F1', inner: '#1D1E3A', rim: '#A5B4FC', text: '#E0E7FF' },
};

export const LevelHexBadge: React.FC<LevelHexBadgeProps> = ({
  levelCode,
  size = 'md',
  accent = 'gold',
  locked = false,
}) => {
  const palette = locked ? ACCENT_PALETTES.slate : ACCENT_PALETTES[accent];
  const dimensions =
    size === 'lg' ? 'h-28 w-28' : size === 'sm' ? 'h-12 w-12' : 'h-20 w-20';
  const labelSize =
    size === 'lg' ? 'text-[11px]' : size === 'sm' ? 'text-[7px]' : 'text-[9px]';
  const numSize =
    size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-base' : 'text-2xl';

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${dimensions}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]">
        <defs>
          <linearGradient id={`crest-rim-${accent}-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.rim} />
            <stop offset="50%" stopColor={palette.outer} />
            <stop offset="100%" stopColor={palette.rim} stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id={`crest-core-${accent}-${size}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2A2F4A" />
            <stop offset="100%" stopColor={palette.inner} />
          </linearGradient>
        </defs>
        {/* Outer octagonal shield */}
        <polygon
          points="60,4 102,22 116,60 102,98 60,116 18,98 4,60 18,22"
          fill={`url(#crest-rim-${accent}-${size})`}
        />
        {/* Inner beveled dark plate */}
        <polygon
          points="60,11 96,27 108,60 96,93 60,109 24,93 12,60 24,27"
          fill={`url(#crest-core-${accent}-${size})`}
          stroke={palette.rim}
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        {/* Subtle top crown chevron */}
        <polygon
          points="51,21 60,15 69,21 60,24"
          fill={palette.rim}
          opacity={locked ? 0.4 : 0.9}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-1 select-none">
        <span
          className={`font-display font-bold uppercase tracking-[0.14em] leading-none ${labelSize}`}
          style={{ color: palette.rim }}
        >
          LEVEL
        </span>
        <span
          className={`font-display font-extrabold leading-none mt-0.5 tabular-nums ${numSize}`}
          style={{ color: palette.text }}
        >
          {levelCode}
        </span>
      </div>
    </div>
  );
};

export const VECoinIcon: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <defs>
      <linearGradient id="ve-coin-gold" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="50%" stopColor="#EAB308" />
        <stop offset="100%" stopColor="#9A6715" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="21" fill="url(#ve-coin-gold)" stroke="#FEF08A" strokeWidth="1.5" />
    <circle cx="24" cy="24" r="16" fill="#2A1F0B" fillOpacity="0.35" stroke="#FDE047" strokeWidth="1" />
    <path
      d="M17.5 16.5L24 31.5L30.5 16.5"
      stroke="#FEF9C3"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const XPOrbIcon: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <defs>
      <radialGradient id="xp-orb-grad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#C4B5FD" />
        <stop offset="48%" stopColor="#7C3AED" />
        <stop offset="100%" stopColor="#311B6B" />
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="20" fill="url(#xp-orb-grad)" stroke="#A78BFA" strokeWidth="1.6" />
    <ellipse cx="18" cy="15" rx="5" ry="2.5" transform="rotate(-25 18 15)" fill="white" fillOpacity="0.45" />
    <text
      x="24"
      y="28.5"
      textAnchor="middle"
      fill="#F5F3FF"
      fontSize="13.5"
      fontWeight="800"
      fontFamily="Outfit, sans-serif"
      letterSpacing="0.5"
    >
      XP
    </text>
  </svg>
);

export const VioletGemIcon: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <polygon points="15,8 33,8 43,19 24,42 5,19" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="1.4" />
    <polygon points="15,8 33,8 29,19 19,19" fill="#C4B5FD" fillOpacity="0.65" />
    <polygon points="19,19 29,19 24,42" fill="#6D28D9" />
    <polygon points="5,19 19,19 24,42" fill="#7C3AED" />
    <polygon points="29,19 43,19 24,42" fill="#5B21B6" />
  </svg>
);

export const EmeraldGemIcon: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none">
    <polygon points="16,6 32,6 40,16 40,32 32,42 16,42 8,32 8,16" fill="#10B981" stroke="#A7F3D0" strokeWidth="1.5" />
    <polygon points="18,13 30,13 34,19 34,29 30,35 18,35 14,29 14,19" fill="#34D399" fillOpacity="0.55" />
    <polygon points="18,13 30,13 24,24" fill="#D1FAE5" fillOpacity="0.7" />
  </svg>
);

export const TreasureVaultChest: React.FC<{ className?: string; locked?: boolean }> = ({
  className = 'h-24 w-28',
  locked = false,
}) => (
  <svg viewBox="0 0 140 116" className={className} fill="none">
    <defs>
      <linearGradient id="chest-wood" x1="20" y1="45" x2="120" y2="105" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7C4A22" />
        <stop offset="100%" stopColor="#3E220D" />
      </linearGradient>
      <linearGradient id="chest-gold" x1="0" y1="0" x2="140" y2="116" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="50%" stopColor="#D99B26" />
        <stop offset="100%" stopColor="#8F5E10" />
      </linearGradient>
    </defs>
    {/* Subtle warm glow underneath */}
    <ellipse cx="70" cy="100" rx="54" ry="10" fill="#EAB308" fillOpacity="0.18" />
    {/* Open lid back */}
    <path
      d="M22 44 C22 20, 118 20, 118 44 L112 54 L28 54 Z"
      fill="#4C2B12"
      stroke="url(#chest-gold)"
      strokeWidth="3.5"
    />
    {/* Overflowing gems & coins */}
    <circle cx="46" cy="48" r="10" fill="url(#chest-gold)" stroke="#FEF08A" strokeWidth="1.2" />
    <circle cx="94" cy="49" r="10" fill="url(#chest-gold)" stroke="#FEF08A" strokeWidth="1.2" />
    <polygon points="62,33 78,33 85,43 70,55 55,43" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="1.2" />
    <polygon points="44,37 55,37 59,45 49,53 40,45" fill="#A78BFA" />
    <circle cx="72" cy="49" r="11" fill="url(#chest-gold)" stroke="#FEF08A" strokeWidth="1.2" />
    <path d="M68.5 45L72 53L75.5 45" stroke="#422006" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

    {/* Chest base */}
    <rect
      x="20"
      y="52"
      width="100"
      height="46"
      rx="8"
      fill="url(#chest-wood)"
      stroke="url(#chest-gold)"
      strokeWidth="3.5"
    />
    {/* Gold bands */}
    <rect x="38" y="52" width="8" height="46" fill="url(#chest-gold)" opacity="0.85" />
    <rect x="94" y="52" width="8" height="46" fill="url(#chest-gold)" opacity="0.85" />
    {/* Center clasp */}
    <rect x="60" y="48" width="20" height="22" rx="4" fill="url(#chest-gold)" stroke="#FEF3C7" strokeWidth="1.2" />
    <circle cx="70" cy="58" r="3" fill="#2A1806" />
    {locked && (
      <g transform="translate(96, 12)">
        <rect x="2" y="10" width="20" height="16" rx="4" fill="#1E293B" stroke="#F8D47C" strokeWidth="1.5" />
        <path d="M6 10 V6 A6 6 0 0 1 18 6 V10" stroke="#F8D47C" strokeWidth="2" fill="none" />
      </g>
    )}
  </svg>
);

export const LaurelTrophyBadge: React.FC<{ className?: string }> = ({ className = 'h-32 w-36' }) => (
  <svg viewBox="0 0 160 140" className={className} fill="none">
    <defs>
      <linearGradient id="trophy-gold" x1="40" y1="15" x2="120" y2="125" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="45%" stopColor="#EAB308" />
        <stop offset="100%" stopColor="#92600A" />
      </linearGradient>
    </defs>
    {/* Laurel wreath left */}
    <path
      d="M36 102 C22 86, 22 52, 42 32 M32 90 L22 84 M28 74 L17 70 M28 58 L20 52 M34 44 L29 36"
      stroke="url(#trophy-gold)"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Laurel wreath right */}
    <path
      d="M124 102 C138 86, 138 52, 118 32 M128 90 L138 84 M132 74 L143 70 M132 58 L140 52 M126 44 L131 36"
      stroke="url(#trophy-gold)"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Shield crest center */}
    <polygon
      points="80,18 114,34 109,80 80,104 51,80 46,34"
      fill="#1E2033"
      stroke="url(#trophy-gold)"
      strokeWidth="3.5"
    />
    {/* Star */}
    <polygon
      points="80,34 87,52 106,53 91,65 96,83 80,73 64,83 69,65 54,53 73,52"
      fill="url(#trophy-gold)"
    />
    {/* Pedestal */}
    <rect x="60" y="108" width="40" height="8" rx="3" fill="url(#trophy-gold)" />
    <rect x="50" y="118" width="60" height="10" rx="4" fill="#B47B1E" stroke="#FDE68A" strokeWidth="1" />
  </svg>
);

export const BoostBadgeIcon: React.FC<{
  kind: 'xp' | 'tasks' | 'streak';
  className?: string;
}> = ({ kind, className = 'h-10 w-10' }) => {
  if (kind === 'xp') {
    return <XPOrbIcon className={className} />;
  }
  if (kind === 'tasks') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <rect x="10" y="8" width="28" height="34" rx="5" fill="#9A6715" stroke="#FDE68A" strokeWidth="1.6" />
        <rect x="18" y="4" width="12" height="7" rx="2.5" fill="#FBBF24" />
        <path d="M16 20 H32 M16 27 H32 M16 34 H26" stroke="#FEF3C7" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <path
        d="M25 6 C25 6, 36 16, 36 27 C36 35, 30.5 41, 24 41 C17.5 41, 12 35, 12 27 C12 21, 16 15.5, 19 13 C19 18, 22 20, 22 20 C21 15, 25 6, 25 6 Z"
        fill="#F97316"
        stroke="#FDBA74"
        strokeWidth="1.4"
      />
      <path
        d="M24 22 C28 25, 29 30, 27 34 C25.5 36.5, 22.5 36.5, 21 34 C19.5 31.5, 21 26, 24 22 Z"
        fill="#FEF08A"
      />
    </svg>
  );
};

export const EarnBadgeIcon: React.FC<{
  iconKey: EarningOpportunity['iconKey'];
  className?: string;
}> = ({ iconKey, className = 'h-12 w-12' }) => {
  switch (iconKey) {
    case 'watch':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none">
          <defs>
            <linearGradient id="eb-watch" x1="8" y1="8" x2="48" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#5B21B6" />
            </linearGradient>
          </defs>
          <circle cx="28" cy="28" r="22" fill="url(#eb-watch)" stroke="#DDD6FE" strokeOpacity="0.45" strokeWidth="1.5" />
          <polygon points="23,19 39,28 23,37" fill="#FFFFFF" />
        </svg>
      );
    case 'tasks':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none">
          <rect x="12" y="10" width="32" height="38" rx="6" fill="#166534" stroke="#86EFAC" strokeWidth="1.5" />
          <rect x="20" y="6" width="16" height="8" rx="3" fill="#4ADE80" />
          <path d="M19 23 L22 26 L27 20 M31 23 H37 M19 32 L22 35 L27 29 M31 32 H37" stroke="#ECFDF5" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'refer':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none">
          <circle cx="22" cy="20" r="8" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.4" />
          <path d="M10 42 C10 34, 15 30, 22 30 C29 30, 34 34, 34 42" fill="#D97706" stroke="#FDE68A" strokeWidth="1.4" />
          <circle cx="40" cy="34" r="10" fill="#10B981" stroke="#A7F3D0" strokeWidth="1.5" />
          <path d="M40 29 V39 M35 34 H45" stroke="#ECFDF5" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'catcher':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none">
          <path
            d="M14 14 V30 C14 38, 20 44, 28 44 C36 44, 42 38, 42 30 V14"
            stroke="#60A5FA"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <rect x="10" y="10" width="8" height="8" rx="2" fill="#E2E8F0" />
          <rect x="38" y="10" width="8" height="8" rx="2" fill="#E2E8F0" />
          <circle cx="28" cy="22" r="6" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1.2" />
        </svg>
      );
    case 'minigames':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none">
          <rect x="8" y="16" width="40" height="24" rx="12" fill="#4338CA" stroke="#A5B4FC" strokeWidth="1.5" />
          <path d="M19 24 V32 M15 28 H23" stroke="#E0E7FF" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="36" cy="25" r="2.5" fill="#FBBF24" />
          <circle cx="41" cy="30" r="2.5" fill="#34D399" />
        </svg>
      );
    case 'streak':
      return <BoostBadgeIcon kind="streak" className={className} />;
    case 'hunt':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none">
          <circle cx="25" cy="25" r="14" fill="#1E293B" stroke="#F8D47C" strokeWidth="2.5" />
          <path d="M35 35 L46 46" stroke="#F8D47C" strokeWidth="4" strokeLinecap="round" />
          <polygon points="25,17 27,23 33,23 28,27 30,33 25,29 20,33 22,27 17,23 23,23" fill="#FBBF24" />
        </svg>
      );
    case 'quiz':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none">
          <circle cx="28" cy="28" r="20" fill="#1E3A8A" stroke="#93C5FD" strokeWidth="1.6" />
          <path
            d="M23 22 C23 18.5, 26 16, 29 16 C32 16, 34 18.5, 34 21 C34 24.5, 28 25.5, 28 29.5"
            stroke="#EFF6FF"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="28" cy="37" r="2.2" fill="#FBBF24" />
        </svg>
      );
    case 'weekly':
    default:
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none">
          <rect x="10" y="12" width="36" height="34" rx="6" fill="#312E81" stroke="#C7D2FE" strokeWidth="1.6" />
          <path d="M10 22 H46" stroke="#818CF8" strokeWidth="2" />
          <polygon points="28,27 30.5,32 36,33 32,37 33,42 28,39.5 23,42 24,37 20,33 25.5,32" fill="#FBBF24" />
        </svg>
      );
  }
};
