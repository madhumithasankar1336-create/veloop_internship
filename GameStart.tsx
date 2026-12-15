import React from 'react';
import { Clock, Gamepad2, Play, ShieldCheck, Trophy } from 'lucide-react';
import { XP_CATCHER_RULES } from '../../data/levelData';
import {
  EmeraldGemIcon,
  VECoinIcon,
  XPOrbIcon,
} from '../CustomBadges/CustomBadges';
import { LevelInfo } from '../LevelInfo/LevelInfo';

interface GameStartProps {
  bestScore: number;
  onStart: () => void;
}

export const GameStart: React.FC<GameStartProps> = ({ bestScore, onStart }) => {
  return (
    <div className="flex flex-col justify-between gap-5">
      {/* Title & Rules Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-amber-300/90">
            Play &amp; Earn · Skill Challenge
          </p>
          <h3 className="mt-0.5 font-display text-2xl font-bold text-white">
            XP Catcher
          </h3>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            Catch falling XP orbs, VE coins, and gems in 20 seconds to earn progression XP.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[11px] text-slate-400">Personal Best</div>
            <div className="font-mono-tabular text-base font-bold text-amber-300">
              {bestScore} pts
            </div>
          </div>
          <LevelInfo
            title="Prototype Reward Logic"
            description="Game scores and XP/VE payouts are processed in local client state for this UI prototype. Live backend reward validation replaces this cleanly in production."
            align="right"
          />
        </div>
      </div>

      {/* Collectible Asset Legend */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-[#151829]/90 px-3 py-2.5">
          <XPOrbIcon className="h-8 w-8 shrink-0" />
          <div>
            <div className="text-xs font-semibold text-white">XP Orb</div>
            <div className="font-mono-tabular text-[11px] text-violet-300">+10 pts</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-[#151829]/90 px-3 py-2.5">
          <VECoinIcon className="h-8 w-8 shrink-0" />
          <div>
            <div className="text-xs font-semibold text-white">VE Coin</div>
            <div className="font-mono-tabular text-[11px] text-amber-300">+12 pts</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-[#151829]/90 px-3 py-2.5">
          <EmeraldGemIcon className="h-8 w-8 shrink-0" />
          <div>
            <div className="text-xs font-semibold text-white">Emerald Gem</div>
            <div className="font-mono-tabular text-[11px] text-emerald-300">+18 pts</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400/20 font-display text-xs font-extrabold text-amber-200">
            2X
          </div>
          <div>
            <div className="text-xs font-semibold text-white">2X Booster</div>
            <div className="text-[11px] text-amber-200">5s double pts</div>
          </div>
        </div>
      </div>

      {/* Transparent Rules Breakdown (§7) */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-white/8 bg-[#141726]/85 p-4 sm:grid-cols-2">
        <div className="space-y-2.5 text-xs text-slate-300">
          <div className="flex items-start gap-2">
            <Gamepad2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <span className="font-semibold text-white">How to play: </span>
              {XP_CATCHER_RULES.howToPlay}
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
            <div>
              <span className="font-semibold text-white">Time &amp; Cadence: </span>
              {XP_CATCHER_RULES.durationSeconds}s round · {XP_CATCHER_RULES.frequency}
            </div>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <span className="font-semibold text-white">Eligibility: </span>
              {XP_CATCHER_RULES.eligibility}
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-white/8 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            Demo Reward Tiers
          </div>
          <div className="space-y-1.5">
            {XP_CATCHER_RULES.rewardTiers.map((tier) => (
              <div
                key={tier.label}
                className="flex items-center justify-between text-xs"
              >
                <span className="text-slate-400">{tier.label}</span>
                <span className="font-mono-tabular font-semibold text-amber-200">
                  {tier.reward}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-400">
          Skill-based engagement · Zero wagering or chance mechanics
        </span>
        <button
          type="button"
          onClick={onStart}
          className="veloop-gold-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap transition-transform"
        >
          <Play className="h-4 w-4 fill-current" />
          Start 20s Challenge
        </button>
      </div>
    </div>
  );
};
