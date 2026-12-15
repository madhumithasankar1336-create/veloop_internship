import React from 'react';
import { RotateCcw } from 'lucide-react';
import { GameScoreResult, LevelTier } from '../../types/level';
import { LaurelTrophyBadge } from '../CustomBadges/CustomBadges';

interface GameResultProps {
  result: GameScoreResult;
  currentTier: LevelTier;
  nextTier: LevelTier | null;
  currentXP: number;
  targetXP: number;
  overallPercent: number;
  onPlayAgain: () => void;
  onBackToDashboard: () => void;
}

export const GameResult: React.FC<GameResultProps> = ({
  result,
  currentTier,
  nextTier,
  currentXP,
  targetXP,
  overallPercent,
  onPlayAgain,
  onBackToDashboard,
}) => {
  const rankLabel =
    result.score >= 90
      ? 'Outstanding!'
      : result.score >= 50
        ? 'Great Performance!'
        : 'Challenge Complete!';

  return (
    <div className="flex flex-col items-center text-center">
      <LaurelTrophyBadge className="h-28 w-32 drop-shadow-[0_12px_24px_rgba(234,179,8,0.28)]" />

      <h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-amber-200">
        CHALLENGE COMPLETE!
      </h3>
      <p className="mt-0.5 text-sm text-slate-300">{rankLabel}</p>

      {/* Final Score Box (Matching Screen 3) */}
      <div className="mt-4 w-full max-w-sm rounded-xl border border-amber-400/25 bg-[#141726]/90 p-4">
        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Final Score
        </div>
        <div className="mt-1 flex items-center justify-center gap-2.5">
          <span className="font-mono-tabular text-4xl font-extrabold text-amber-200">
            {result.score}
          </span>
          {result.isNewBest && (
            <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
              New Best!
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3">
          <div className="rounded-lg bg-white/[0.03] px-3 py-2">
            <div className="font-mono-tabular text-base font-bold text-white">
              +{result.xpEarned} XP
            </div>
            <div className="text-[11px] text-slate-400">Experience</div>
          </div>
          <div className="rounded-lg bg-white/[0.03] px-3 py-2">
            <div className="font-mono-tabular text-base font-bold text-amber-200">
              +{result.veEarned} VEs
            </div>
            <div className="text-[11px] text-slate-400">Demo Reward</div>
          </div>
        </div>
      </div>

      {/* Updated Level Progress Indicator */}
      <div className="mt-4 w-full max-w-sm">
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-300">
          <span>Level {currentTier.code}</span>
          <span>{nextTier ? `Level ${nextTier.code}` : 'Max Tier'}</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-700"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
        <div className="mt-1.5 font-mono-tabular text-xs text-slate-400">
          {currentXP.toLocaleString()} / {targetXP.toLocaleString()} XP
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 flex w-full max-w-sm flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onPlayAgain}
          className="veloop-gold-btn inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-display text-sm font-bold whitespace-nowrap transition-transform"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex flex-1 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 font-display text-sm font-semibold text-slate-200 whitespace-nowrap transition-colors hover:bg-white/10"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};
