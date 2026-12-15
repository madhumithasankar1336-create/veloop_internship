import React, { useEffect } from 'react';
import { Award, Gift, TrendingUp, X } from 'lucide-react';
import { LevelTier } from '../../types/level';
import {
  LevelHexBadge,
  VECoinIcon,
  VioletGemIcon,
} from '../CustomBadges/CustomBadges';

interface LevelUpModalProps {
  tier: LevelTier | null;
  onClaim: () => void;
  onClose: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  tier,
  onClaim,
  onClose,
}) => {
  useEffect(() => {
    if (!tier) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [tier, onClose]);

  if (!tier) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0d17]/80 p-4 backdrop-blur-md"
    >
      <div className="veloop-card-gold relative w-full max-w-md overflow-hidden rounded-2xl p-6 text-center shadow-2xl">
        {/* Subtle top radial aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-48 w-64 -translate-x-1/2 rounded-full bg-amber-400/20 blur-3xl"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close level up modal"
          className="absolute top-4 right-4 rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative">
          <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
            Achievement Unlocked
          </p>
          <h2
            id="level-up-modal-title"
            className="mt-1 font-display text-3xl font-extrabold tracking-tight text-amber-200"
          >
            LEVEL UP!
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            You&apos;ve reached <span className="font-semibold text-white">Level {tier.code} · {tier.name}</span>
          </p>

          {/* Radiant Level Crest + Floating Coins/Gems */}
          <div className="relative my-6 flex items-center justify-center">
            <div className="ambient-float absolute -left-2 top-2 opacity-90 sm:left-6">
              <VioletGemIcon className="h-8 w-8" />
            </div>
            <div className="ambient-float absolute -right-2 bottom-2 opacity-90 sm:right-6">
              <VECoinIcon className="h-8 w-8" />
            </div>
            <div className="rounded-full bg-amber-400/10 p-4 ring-1 ring-amber-300/25">
              <LevelHexBadge levelCode={tier.code} size="lg" accent="gold" />
            </div>
          </div>

          {/* Unlocked Rewards Pair (Matching Screen 5) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center rounded-xl border border-amber-400/25 bg-[#151829] p-3.5">
              <div className="font-mono-tabular text-sm font-bold text-amber-200">
                +{tier.primaryReward.label}
              </div>
              <VECoinIcon className="mt-2 h-10 w-10" />
              <div className="mt-1.5 text-[11px] text-slate-400">
                Vault Reward
              </div>
            </div>

            <div className="flex flex-col items-center rounded-xl border border-violet-400/25 bg-[#151829] p-3.5">
              <div className="font-mono-tabular text-sm font-bold text-violet-200">
                +{tier.bonusReward ? tier.bonusReward.label : '15 Gems'}
              </div>
              <VioletGemIcon className="mt-2 h-10 w-10" />
              <div className="mt-1.5 text-[11px] text-slate-400">
                Milestone Bonus
              </div>
            </div>
          </div>

          {/* Perks List */}
          <div className="mt-5 space-y-2 rounded-xl border border-white/8 bg-white/[0.03] p-4 text-left">
            <div className="flex items-center gap-2.5 text-xs text-slate-200">
              <TrendingUp className="h-4 w-4 shrink-0 text-amber-300" />
              <span>{tier.perks[0] ?? 'Higher daily XP limit'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200">
              <Award className="h-4 w-4 shrink-0 text-indigo-300" />
              <span>{tier.perks[1] ?? 'Access to new challenges'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200">
              <Gift className="h-4 w-4 shrink-0 text-emerald-300" />
              <span>{tier.perks[2] ?? 'Better reward opportunities'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClaim}
            className="veloop-gold-btn mt-6 w-full rounded-xl px-5 py-3 font-display text-sm font-bold transition-transform"
          >
            Claim Rewards
          </button>
        </div>
      </div>
    </div>
  );
};
