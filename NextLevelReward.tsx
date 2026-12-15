import React from 'react';
import { ChevronRight, Lock, Unlock } from 'lucide-react';
import { LevelTier } from '../../types/level';
import {
  TreasureVaultChest,
  VECoinIcon,
  VioletGemIcon,
} from '../CustomBadges/CustomBadges';
import { LevelInfo } from '../LevelInfo/LevelInfo';

interface NextLevelRewardProps {
  currentTier: LevelTier;
  nextTier: LevelTier | null;
  overallPercent: number;
  xpRemaining: number;
  totalVEs: number;
  totalGems: number;
  onViewRewards: () => void;
  onPreviewLevelUp: () => void;
}

export const NextLevelReward: React.FC<NextLevelRewardProps> = ({
  currentTier,
  nextTier,
  overallPercent,
  xpRemaining,
  totalVEs,
  totalGems,
  onViewRewards,
  onPreviewLevelUp,
}) => {
  const displayTier = nextTier ?? currentTier;
  const isLocked = Boolean(nextTier && xpRemaining > 0);

  return (
    <section
      aria-labelledby="next-reward-heading"
      className="veloop-card-gold relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 sm:p-6"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-amber-300/90">
              {nextTier ? `Next Level Reward · Level ${displayTier.code}` : 'Vault Milestone Unlocked'}
            </p>
            <h2
              id="next-reward-heading"
              className="mt-1 font-display text-xl font-bold text-white"
            >
              Level {displayTier.code} Reward Vault
            </h2>
          </div>

          <LevelInfo
            title="Reward Configuration"
            description="The displayed reward is associated with the next level according to the current reward configuration. Values shown in this prototype use clearly marked demo reward quantities."
            align="right"
          />
        </div>

        {/* Visual Treasure Chest & Partially Locked Preview */}
        <div className="mt-4 flex flex-col items-center rounded-xl border border-amber-400/20 bg-[#141726]/85 px-4 py-5 text-center sm:flex-row sm:text-left sm:justify-between">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-200">
              {isLocked ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-amber-300" />
                  <span>Reach Level {displayTier.code} to unlock</span>
                </>
              ) : (
                <>
                  <Unlock className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Ready to claim</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-start">
              <div className="flex items-center gap-2">
                <VECoinIcon className="h-7 w-7" />
                <div>
                  <div className="font-mono-tabular text-lg font-bold text-white">
                    {displayTier.primaryReward.label}
                  </div>
                  <div className="text-[11px] text-slate-400">Primary Reward</div>
                </div>
              </div>

              {displayTier.bonusReward && (
                <div className="flex items-center gap-2">
                  <VioletGemIcon className="h-7 w-7" />
                  <div>
                    <div className="font-mono-tabular text-lg font-bold text-white">
                      {displayTier.bonusReward.label}
                    </div>
                    <div className="text-[11px] text-slate-400">Bonus Gems</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <TreasureVaultChest
            className="mt-3 h-24 w-28 shrink-0 transition-transform duration-300 hover:scale-105 sm:mt-0"
            locked={isLocked}
          />
        </div>

        {/* Unlock Progress Indicator */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-300">Vault unlock progress</span>
            <span className="font-mono-tabular font-semibold text-amber-200">
              {overallPercent}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-700"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {nextTier
              ? `${xpRemaining.toLocaleString()} XP left to open the Level ${displayTier.code} chest.`
              : 'All current demo vaults unlocked.'}
          </p>
        </div>
      </div>

      {/* Wallet Balance Summary & Actions */}
      <div className="mt-5 border-t border-white/8 pt-4">
        <div className="mb-3 flex items-center justify-between text-xs text-slate-300">
          <span>Your Current Wallet (Demo)</span>
          <span className="font-mono-tabular font-semibold text-white">
            {totalVEs.toLocaleString()} VEs · {totalGems} Gems
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onViewRewards}
            className="veloop-gold-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-transform"
          >
            View Rewards
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onPreviewLevelUp}
            className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 whitespace-nowrap transition-colors hover:bg-white/10"
          >
            Preview Level-Up
          </button>
        </div>
      </div>
    </section>
  );
};
