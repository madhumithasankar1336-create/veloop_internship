import React, { useEffect, useState } from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { DEMO_DATA_CONFIG } from '../../data/levelData';
import { LevelTier } from '../../types/level';
import { BoostBadgeIcon, LevelHexBadge } from '../CustomBadges/CustomBadges';
import { LevelInfo } from '../LevelInfo/LevelInfo';

interface LevelHeroProps {
  displayName: string;
  currentTier: LevelTier;
  nextTier: LevelTier | null;
  currentXP: number;
  targetXP: number;
  xpRemaining: number;
  overallPercent: number;
  xpEarnedToday: number;
  tasksDone: number;
  streakDays: number;
  onPlayGame: () => void;
  onOpenEarn: () => void;
}

export const LevelHero: React.FC<LevelHeroProps> = ({
  displayName,
  currentTier,
  nextTier,
  currentXP,
  targetXP,
  xpRemaining,
  overallPercent,
  xpEarnedToday,
  tasksDone,
  streakDays,
  onPlayGame,
  onOpenEarn,
}) => {
  const [animatedPercent, setAnimatedPercent] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAnimatedPercent(overallPercent);
    }, 90);
    return () => window.clearTimeout(timer);
  }, [overallPercent]);

  return (
    <section
      aria-labelledby="level-hero-heading"
      className="veloop-card-gold relative overflow-hidden rounded-2xl p-5 sm:p-7"
    >
      {/* Subtle top highlight hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/45 to-transparent"
      />

      {/* Greeting & Context Row */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-amber-300/90">
            VELOOP Rewards · {currentTier.name}
          </p>
          <h1
            id="level-hero-heading"
            className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl text-balance"
          >
            Good Morning, {displayName}!
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Keep earning XP, unlock new levels, and discover verified vault rewards along your journey.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Level Guide</span>
          <LevelInfo
            title="VELOOP Level System"
            description="XP helps you progress through VELOOP Rewards levels. As you reach new levels, you may unlock additional rewards and experiences according to the platform's level system."
            align="right"
          />
        </div>
      </div>

      {/* Main Level Crest + XP Progress Box */}
      <div className="rounded-xl border border-amber-400/20 bg-[#141726]/85 p-4 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 sm:gap-5">
            <LevelHexBadge
              levelCode={currentTier.code}
              size="lg"
              accent={currentTier.badgeAccent}
            />
            <div>
              <div className="text-xs font-medium text-slate-400">
                Current Level · {currentTier.name}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono-tabular text-3xl font-bold text-white sm:text-4xl">
                  {currentXP.toLocaleString()} XP
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-300">
                {nextTier ? (
                  <>
                    <span className="font-semibold text-amber-300 tabular-nums">
                      {xpRemaining.toLocaleString()} XP
                    </span>{' '}
                    needed to reach Level {nextTier.code} ({nextTier.name})
                  </>
                ) : (
                  <span className="text-emerald-300">
                    Maximum milestone tier reached
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Direct Next-Level Quick Indicator */}
          {nextTier && (
            <div className="flex items-center gap-3 self-start rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:self-center">
              <div className="text-right">
                <div className="text-[11px] font-medium text-slate-400">
                  Next Milestone
                </div>
                <div className="font-display text-base font-bold text-amber-200">
                  Level {nextTier.code}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-amber-300/75" />
              <div className="text-left">
                <div className="text-[11px] font-medium text-slate-400">
                  Unlocks
                </div>
                <div className="font-display text-sm font-semibold text-white">
                  {nextTier.primaryReward.label}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Animated XP Progress Bar */}
        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-300">
              Level {currentTier.code}
              {nextTier ? ` → Level ${nextTier.code}` : ''}
            </span>
            <span className="font-mono-tabular font-semibold text-amber-200">
              {currentXP.toLocaleString()} / {targetXP.toLocaleString()} XP ({overallPercent}%)
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={overallPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Level XP progression"
            className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-800/90 ring-1 ring-white/10"
          >
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-300 to-yellow-200 transition-all duration-700 ease-out"
              style={{ width: `${animatedPercent}%` }}
            >
              <div className="xp-shimmer absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="tabular-nums">
              {xpRemaining.toLocaleString()} XP remaining
            </span>
            <span>Synced to your VELOOP account</span>
          </div>
        </div>
      </div>

      {/* Today's Boost 3-Column Strip (Matching Screen 1) */}
      <div className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xs font-bold uppercase tracking-[0.14em] text-amber-300">
            Today&apos;s Boost
          </h2>
          <span className="text-xs text-slate-400">Daily summary</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-xl border border-white/8 bg-[#181c2f]/90 px-4 py-3.5">
            <BoostBadgeIcon kind="xp" className="h-10 w-10 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">XP Earned</div>
              <div className="font-mono-tabular text-lg font-bold text-white">
                {xpEarnedToday.toLocaleString()} XP
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-white/8 bg-[#181c2f]/90 px-4 py-3.5">
            <BoostBadgeIcon kind="tasks" className="h-10 w-10 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">Tasks Done</div>
              <div className="font-mono-tabular text-lg font-bold text-white">
                {tasksDone} / {DEMO_DATA_CONFIG.totalDailyTasks}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-white/8 bg-[#181c2f]/90 px-4 py-3.5">
            <BoostBadgeIcon kind="streak" className="h-10 w-10 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">Streak</div>
              <div className="font-mono-tabular text-lg font-bold text-white">
                {streakDays} Days
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Next Action Strip (PDF §25 & §26) */}
      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-indigo-400/20 bg-indigo-950/25 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div className="text-xs leading-relaxed text-slate-200">
            <span className="font-semibold text-amber-200">Recommended for you:</span>{' '}
            {nextTier
              ? `You are ${xpRemaining.toLocaleString()} XP away from Level ${nextTier.code}. Play XP Catcher or complete a daily mission to reach your next reward faster.`
              : 'Keep completing daily missions and XP Catcher challenges to accumulate VEs.'}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onPlayGame}
            className="veloop-gold-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-transform"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Play XP Catcher
          </button>
          <button
            type="button"
            onClick={onOpenEarn}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-100 whitespace-nowrap transition-colors hover:bg-white/10"
          >
            Earn XP
          </button>
        </div>
      </div>
    </section>
  );
};
