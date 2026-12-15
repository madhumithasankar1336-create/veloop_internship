import React, { useEffect, useState } from 'react';

export const UniqueBackground: React.FC = () => {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setPointer({ x: nx, y: ny });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#161827]"
    >
      {/* Layer 1: Sculpted Vault Mesh Gradients (non-neon, muted luxury palette) */}
      <div
        className="absolute -top-48 -left-32 h-[540px] w-[540px] rounded-full opacity-35 blur-[120px] transition-transform duration-700 ease-out"
        style={{
          background:
            'radial-gradient(circle, rgba(212, 165, 68, 0.24) 0%, rgba(22, 24, 39, 0) 72%)',
          transform: `translate3d(${pointer.x * -14}px, ${pointer.y * -14}px, 0)`,
        }}
      />
      <div
        className="absolute top-1/4 -right-40 h-[620px] w-[620px] rounded-full opacity-40 blur-[130px] transition-transform duration-700 ease-out"
        style={{
          background:
            'radial-gradient(circle, rgba(79, 70, 229, 0.22) 0%, rgba(22, 24, 39, 0) 70%)',
          transform: `translate3d(${pointer.x * 16}px, ${pointer.y * 12}px, 0)`,
        }}
      />
      <div
        className="absolute -bottom-52 left-1/3 h-[520px] w-[520px] rounded-full opacity-30 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.14) 0%, rgba(22, 24, 39, 0) 72%)',
        }}
      />

      {/* Layer 2: Isometric Precision Vault Lattice & Orbital Astrolabe */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.16]"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="veloop-iso-grid"
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 96 48 L 48 96 L 0 48 Z"
              fill="none"
              stroke="rgba(232, 185, 84, 0.22)"
              strokeWidth="0.6"
            />
            <circle cx="48" cy="48" r="1.1" fill="rgba(248, 212, 124, 0.35)" />
          </pattern>
          <radialGradient id="grid-fade" cx="50%" cy="22%" r="72%">
            <stop offset="0%" stopColor="white" stopOpacity="0.95" />
            <stop offset="55%" stopColor="white" stopOpacity="0.4" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="veloop-grid-mask">
            <rect width="100%" height="100%" fill="url(#grid-fade)" />
          </mask>
        </defs>

        <rect
          width="100%"
          height="100%"
          fill="url(#veloop-iso-grid)"
          mask="url(#veloop-grid-mask)"
        />
      </svg>

      {/* Layer 3: Precision Orbital Vault Rings (upper-right focal geometry) */}
      <svg
        className="absolute -top-36 right-[-10%] h-[780px] w-[780px] opacity-[0.18] transition-transform duration-700 ease-out"
        viewBox="0 0 800 800"
        fill="none"
        style={{
          transform: `translate3d(${pointer.x * 10}px, ${pointer.y * 10}px, 0)`,
        }}
      >
        <circle
          cx="400"
          cy="400"
          r="340"
          stroke="url(#ring-gold)"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <circle
          cx="400"
          cy="400"
          r="265"
          stroke="rgba(165, 180, 252, 0.35)"
          strokeWidth="0.9"
        />
        <circle
          cx="400"
          cy="400"
          r="190"
          stroke="url(#ring-gold)"
          strokeWidth="1.1"
          strokeDasharray="2 8"
        />
        <path
          d="M 400 40 L 400 760 M 40 400 L 760 400"
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth="0.75"
        />
        <circle cx="400" cy="60" r="4" fill="#E8B954" />
        <circle cx="665" cy="400" r="3.5" fill="#818CF8" />
        <circle cx="210" cy="400" r="3" fill="#34D399" />
        <defs>
          <linearGradient id="ring-gold" x1="0" y1="0" x2="800" y2="800">
            <stop offset="0%" stopColor="#F8D47C" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#818CF8" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F8D47C" stopOpacity="0.1" />
          </linearGradient>
        </defs>
      </svg>

      {/* Layer 4: Subtle Topographic Horizon Sweep */}
      <svg
        className="absolute bottom-0 left-0 h-72 w-full opacity-[0.14]"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 240 C 360 150, 720 310, 1080 200 C 1260 145, 1380 180, 1440 165 L 1440 320 L 0 320 Z"
          fill="url(#horizon-grad)"
        />
        <path
          d="M0 240 C 360 150, 720 310, 1080 200 C 1260 145, 1380 180, 1440 165"
          stroke="rgba(232, 185, 84, 0.35)"
          strokeWidth="1"
        />
        <defs>
          <linearGradient id="horizon-grad" x1="720" y1="140" x2="720" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#262A47" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#161827" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Layer 5: Subtle Brushed Obsidian Micro-Grain */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};
