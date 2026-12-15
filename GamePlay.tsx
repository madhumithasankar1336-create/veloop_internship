import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Rocket, X } from 'lucide-react';
import { GameScoreResult } from '../../types/level';
import {
  EmeraldGemIcon,
  VECoinIcon,
  XPOrbIcon,
} from '../CustomBadges/CustomBadges';
import styles from './Game.module.css';

type CollectibleKind = 'xp' | 've' | 'gem' | 'boost';

interface FallingItem {
  id: number;
  kind: CollectibleKind;
  x: number; // percentage 8..92
  y: number; // percentage -8..105
  speed: number; // % per second
}

interface CatchPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  colorClass: string;
}

interface GamePlayProps {
  onFinish: (result: Omit<GameScoreResult, 'isNewBest'>) => void;
  onCancel: () => void;
}

const ROUND_SECONDS = 20;

export const GamePlay: React.FC<GamePlayProps> = ({ onFinish, onCancel }) => {
  const arenaRef = useRef<HTMLDivElement>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const basketXRef = useRef(50);
  const itemsRef = useRef<FallingItem[]>([]);
  const scoreRef = useRef(0);
  const orbsRef = useRef(0);
  const coinsRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const boostUntilRef = useRef(0);
  const nextIdRef = useRef(1);
  const finishedRef = useRef(false);
  const keysPressedRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const [basketX, setBasketX] = useState(50);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [popups, setPopups] = useState<CatchPopup[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [isBoostActive, setIsBoostActive] = useState(false);

  const computeRewardFromScore = useCallback(
    (finalScore: number, orbs: number, coins: number, maxCombo: number): Omit<GameScoreResult, 'isNewBest'> => {
      let xpEarned = 15;
      let veEarned = 4;
      if (finalScore >= 90) {
        xpEarned = 35;
        veEarned = 12;
      } else if (finalScore >= 50) {
        xpEarned = 25;
        veEarned = 8;
      }
      return {
        score: finalScore,
        xpEarned,
        veEarned,
        gemsEarned: finalScore >= 110 ? 2 : 0,
        orbsCaught: orbs,
        coinsCaught: coins,
        maxCombo,
      };
    },
    []
  );

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressedRef.current.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressedRef.current.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressedRef.current.left = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressedRef.current.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60fps Game Loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();
    let spawnAccumulator = 0;
    const roundStart = performance.now();

    const spawnItem = () => {
      const roll = Math.random();
      let kind: CollectibleKind = 'xp';
      if (roll > 0.91) kind = 'boost';
      else if (roll > 0.72) kind = 'gem';
      else if (roll > 0.38) kind = 've';

      const newItem: FallingItem = {
        id: nextIdRef.current++,
        kind,
        x: 10 + Math.random() * 80,
        y: -8,
        speed: 36 + Math.random() * 24,
      };
      itemsRef.current = [...itemsRef.current, newItem];
    };

    // Spawn 2 initial items immediately so the stage feels alive
    spawnItem();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const elapsed = (now - roundStart) / 1000;
      const remaining = Math.max(0, Math.ceil(ROUND_SECONDS - elapsed));
      setTimeLeft(remaining);

      if (elapsed >= ROUND_SECONDS) {
        if (!finishedRef.current) {
          finishedRef.current = true;
          onFinishRef.current(
            computeRewardFromScore(
              scoreRef.current,
              orbsRef.current,
              coinsRef.current,
              maxComboRef.current
            )
          );
        }
        return;
      }

      // Keyboard movement
      if (keysPressedRef.current.left) {
        basketXRef.current = Math.max(11, basketXRef.current - 68 * dt);
        setBasketX(basketXRef.current);
      }
      if (keysPressedRef.current.right) {
        basketXRef.current = Math.min(89, basketXRef.current + 68 * dt);
        setBasketX(basketXRef.current);
      }

      // Boost check
      const boostActive = now < boostUntilRef.current;
      setIsBoostActive(boostActive);

      // Spawn every ~0.46s
      spawnAccumulator += dt;
      if (spawnAccumulator >= 0.46) {
        spawnAccumulator = 0;
        spawnItem();
      }

      // Advance falling items & detect catches
      const multiplier = boostActive ? 2 : 1;
      const surviving: FallingItem[] = [];
      const newPopups: CatchPopup[] = [];

      for (const item of itemsRef.current) {
        const nextY = item.y + item.speed * dt;
        const inBasketY = nextY >= 77 && nextY <= 91;
        const inBasketX = Math.abs(item.x - basketXRef.current) <= 12.5;

        if (inBasketY && inBasketX) {
          comboRef.current += 1;
          maxComboRef.current = Math.max(maxComboRef.current, comboRef.current);

          if (item.kind === 'boost') {
            boostUntilRef.current = now + 5000;
            scoreRef.current += 10;
            newPopups.push({
              id: nextIdRef.current++,
              x: item.x,
              y: 74,
              text: '2X Multiplier!',
              colorClass: 'text-amber-300',
            });
          } else if (item.kind === 'gem') {
            const pts = 18 * multiplier;
            scoreRef.current += pts;
            newPopups.push({
              id: nextIdRef.current++,
              x: item.x,
              y: 74,
              text: `+${pts} Gem`,
              colorClass: 'text-emerald-300',
            });
          } else if (item.kind === 've') {
            const pts = 12 * multiplier;
            scoreRef.current += pts;
            coinsRef.current += 1;
            newPopups.push({
              id: nextIdRef.current++,
              x: item.x,
              y: 74,
              text: `+${pts} VE`,
              colorClass: 'text-amber-200',
            });
          } else {
            const pts = 10 * multiplier;
            scoreRef.current += pts;
            orbsRef.current += 1;
            newPopups.push({
              id: nextIdRef.current++,
              x: item.x,
              y: 74,
              text: `+${pts} XP`,
              colorClass: 'text-violet-200',
            });
          }
          setScore(scoreRef.current);
          continue;
        }

        if (nextY > 104) {
          comboRef.current = 0;
          continue;
        }

        surviving.push({ ...item, y: nextY });
      }

      itemsRef.current = surviving;
      setItems(surviving);

      if (newPopups.length > 0) {
        setPopups((prev) => [...prev.slice(-6), ...newPopups]);
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [computeRewardFromScore]);

  const moveBasketToClientX = (clientX: number) => {
    const el = arenaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(11, Math.min(89, pct));
    basketXRef.current = clamped;
    setBasketX(clamped);
  };

  const nudgeBasket = (delta: number) => {
    const clamped = Math.max(11, Math.min(89, basketXRef.current + delta));
    basketXRef.current = clamped;
    setBasketX(clamped);
  };

  const estimatedVE = score >= 90 ? 12 : score >= 50 ? 8 : 4;

  return (
    <div className="space-y-3">
      {/* Top Game HUD (Matching Screen 2) */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-white">
            XP Catcher
          </h3>
          <p className="text-xs text-slate-400">
            Move mouse, drag, or use arrow keys
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 font-mono-tabular text-sm font-bold text-amber-200">
            <Clock className="h-4 w-4 text-amber-300" />
            00:{String(timeLeft).padStart(2, '0')}
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Exit mini-game"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Playable Interactive Arena */}
      <div
        ref={arenaRef}
        onPointerDown={(e) => moveBasketToClientX(e.clientX)}
        onPointerMove={(e) => moveBasketToClientX(e.clientX)}
        className={`${styles.arenaSurface} h-[330px] w-full cursor-ew-resize sm:h-[370px]`}
      >
        <div className={styles.arenaGrid} />

        {/* Falling Orbs, Coins, Gems */}
        {items.map((item) => (
          <div
            key={item.id}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
            }}
          >
            {item.kind === 'xp' && (
              <XPOrbIcon className="h-9 w-9 drop-shadow-[0_0_12px_rgba(139,92,246,0.6)]" />
            )}
            {item.kind === 've' && (
              <VECoinIcon className="h-9 w-9 drop-shadow-[0_0_12px_rgba(234,179,8,0.6)]" />
            )}
            {item.kind === 'gem' && (
              <EmeraldGemIcon className="h-9 w-9 drop-shadow-[0_0_12px_rgba(16,185,129,0.6)]" />
            )}
            {item.kind === 'boost' && (
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-200 bg-gradient-to-br from-amber-400 to-orange-500 font-display text-xs font-extrabold text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.75)]">
                2X
              </div>
            )}
          </div>
        ))}

        {/* Catch Score Popups */}
        {popups.map((p) => (
          <div
            key={p.id}
            className={`${styles.catchPopup} ${p.colorClass}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            {p.text}
          </div>
        ))}

        {/* Golden Woven Collector Basket (Screen 2) */}
        <div
          className={`pointer-events-none absolute bottom-3 -translate-x-1/2 ${
            isBoostActive ? styles.basketBoosted : styles.basketGlow
          }`}
          style={{ left: `${basketX}%` }}
        >
          <svg viewBox="0 0 128 60" className="h-14 w-28 sm:h-16 sm:w-32" fill="none">
            <defs>
              <linearGradient id="basket-rim" x1="0" y1="0" x2="128" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#D99B26" />
                <stop offset="50%" stopColor="#FEF08A" />
                <stop offset="100%" stopColor="#D99B26" />
              </linearGradient>
              <linearGradient id="basket-body" x1="64" y1="14" x2="64" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#92600A" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#3B2406" stopOpacity="0.95" />
              </linearGradient>
            </defs>
            <path
              d="M14 14 L114 14 L98 52 C96 55, 92 56, 88 56 L40 56 C36 56, 32 55, 30 52 Z"
              fill="url(#basket-body)"
              stroke="url(#basket-rim)"
              strokeWidth="2.5"
            />
            <ellipse
              cx="64"
              cy="14"
              rx="52"
              ry="7"
              fill="#1E1608"
              stroke="url(#basket-rim)"
              strokeWidth="3"
            />
            {/* Basket lattice weave */}
            <path
              d="M32 22 L40 52 M50 22 L53 54 M78 22 L75 54 M96 22 L88 52 M22 32 H106 M27 43 H101"
              stroke="#FDE68A"
              strokeOpacity="0.32"
              strokeWidth="1.4"
            />
          </svg>
        </div>
      </div>

      {/* Bottom Score HUD & Mobile/Accessibility Controls (Matching Screen 2) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-[#141726]/90 px-4 py-3">
        <div className="flex items-center gap-4">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Your Score
            </div>
            <div className="font-mono-tabular text-2xl font-extrabold text-amber-300">
              {score}
            </div>
          </div>

          <div className="h-8 w-px bg-white/10" />

          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-200">
              <VECoinIcon className="h-5 w-5" />+{estimatedVE} VEs
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                isBoostActive ? 'text-amber-300' : 'text-slate-400'
              }`}
            >
              <Rocket className="h-4 w-4" />
              {isBoostActive ? '2X Active' : '2X Multiplier'}
            </span>
          </div>
        </div>

        {/* Tactile nudge buttons for touch / keyboard-free users */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => nudgeBasket(-12)}
            aria-label="Move basket left"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white active:bg-amber-400/20"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => nudgeBasket(12)}
            aria-label="Move basket right"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white active:bg-amber-400/20"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
