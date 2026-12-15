import React from 'react';
import { CheckCircle2, ChevronRight, Lock, MapPin, Target, X } from 'lucide-react';
import { LevelStatus, LevelTier } from '../../types/level';
import { LevelHexBadge, VECoinIcon, VioletGemIcon } from '../CustomBadges/CustomBadges';

export interface RoadmapTierItem extends LevelTier {
  status: LevelStatus;
}

interface LevelRoadmapProps {
  tiers: RoadmapTierItem[];
  selectedLevel: LevelTier | null;
  onSelectLevel: (tier: LevelTier | null) => void;
  currentXP: number;
}

export const LevelRoadmap: React.FC<LevelRoadmapProps> = ({
  tiers,
  selectedLevel,
  onSelectLevel,
  currentXP,
}) => {
  return (
    <section
      aria-labelledby="roadmap-heading"
      className="veloop-card rounded-2xl p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-amber-300/90">
            Progression Path · Levels 01 – 08
          </p>
          <h2
            id="roadmap-heading"
            className="mt-0.5 font-display text-xl font-bold text-white"
          >
            Level Rewards Roadmap
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-amber-300" />
            You Are Here
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 text-indigo-300" />
            Next Goal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-slate-500" />
            Locked
          </span>
        </div>
      </div>

      {/* Responsive Grid / Progression Track */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
        {tiers.map((tier) => {
          const isSelected = selectedLevel?.level === tier.level;
          const isCurrent = tier.status === 'current';
          const isCompleted = tier.status === 'completed';
          const isNext = tier.status === 'next';
          const isLocked = tier.status === 'locked';

          return (
            <button
              key={tier.level}
              type="button"
              onClick={() =>
                onSelectLevel(isSelected ? null : tier)
              }
              className={`group relative flex flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                isCurrent
                  ? 'border-amber-400/60 bg-amber-500/10 shadow-[0_0_24px_-8px_rgba(232,185,84,0.45)]'
                  : isNext
                    ? 'border-indigo-400/40 bg-indigo-500/10 hover:border-indigo-300/60'
                    : isCompleted
                      ? 'border-emerald-500/25 bg-emerald-950/15 hover:border-emerald-400/40'
                      : 'border-white/8 bg-[#181b2d]/75 opacity-85 hover:opacity-100 hover:border-white/20'
              } ${isSelected ? 'ring-2 ring-amber-300/70' : ''}`}
            >
              {/* Top Row: Badge + State Label */}
              <div className="flex w-full items-center justify-between gap-2">
                <LevelHexBadge
                  levelCode={tier.code}
                  size="sm"
                  accent={tier.badgeAccent}
                  locked={isLocked}
                />

                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                    isCurrent
                      ? 'text-amber-300'
                      : isNext
                        ? 'text-indigo-300'
                        : isCompleted
                          ? 'text-emerald-400'
                          : 'text-slate-400'
                  }`}
                >
                  {isCompleted && (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Completed
                    </>
                  )}
                  {isCurrent && (
                    <>
                      <MapPin className="h-3.5 w-3.5" />
                      You Are Here
                    </>
                  )}
                  {isNext && (
                    <>
                      <Target className="h-3.5 w-3.5" />
                      Next Goal
                    </>
                  )}
                  {isLocked && (
                    <>
                      <Lock className="h-3 w-3" />
                      Locked
                    </>
                  )}
                </span>
              </div>

              {/* Tier Info */}
              <div className="mt-3 w-full">
                <div className="font-display text-sm font-bold text-white truncate">
                  {tier.name}
                </div>
                <div className="mt-0.5 font-mono-tabular text-[11px] text-slate-400">
                  {tier.minXP.toLocaleString()} XP
                </div>
              </div>

              {/* Reward Summary */}
              <div className="mt-3 flex w-full items-center justify-between border-t border-white/8 pt-2.5 text-xs">
                <span className="font-semibold text-amber-200 truncate">
                  {tier.primaryReward.label}
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-300" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Expandable Selected Level Details Drawer */}
      {selectedLevel && (
        <div className="mt-4 rounded-xl border border-amber-400/25 bg-[#141726]/90 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <LevelHexBadge
                levelCode={selectedLevel.code}
                size="md"
                accent={selectedLevel.badgeAccent}
              />
              <div>
                <div className="text-xs font-medium text-amber-300">
                  Level {selectedLevel.code} Milestone Details
                </div>
                <h3 className="font-display text-lg font-bold text-white">
                  {selectedLevel.name}
                </h3>
                <p className="mt-0.5 font-mono-tabular text-xs text-slate-400">
                  Threshold: {selectedLevel.minXP.toLocaleString()} XP ·{' '}
                  {currentXP >= selectedLevel.minXP
                    ? 'Unlocked'
                    : `${(selectedLevel.minXP - currentXP).toLocaleString()} XP remaining`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectLevel(null)}
              aria-label="Close level details"
              className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-white/8 pt-4 md:grid-cols-2">
            <div>
              <div className="text-xs font-semibold text-slate-300">
                Level Rewards (Demo Configuration)
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.03] px-3 py-2">
                  <VECoinIcon className="h-6 w-6" />
                  <span className="font-mono-tabular text-sm font-bold text-white">
                    {selectedLevel.primaryReward.label}
                  </span>
                </div>
                {selectedLevel.bonusReward && (
                  <div className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.03] px-3 py-2">
                    <VioletGemIcon className="h-6 w-6" />
                    <span className="font-mono-tabular text-sm font-bold text-white">
                      {selectedLevel.bonusReward.label}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-300">
                Unlocked Benefits
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                {selectedLevel.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
