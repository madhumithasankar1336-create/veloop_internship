import React, { useState } from 'react';
import { GameScoreResult, LevelTier } from '../../types/level';
import { GamePlay } from './GamePlay';
import { GameResult } from './GameResult';
import { GameStart } from './GameStart';

type GamePhase = 'start' | 'playing' | 'result';

interface GameContainerProps {
  bestScore: number;
  currentTier: LevelTier;
  nextTier: LevelTier | null;
  currentXP: number;
  targetXP: number;
  overallPercent: number;
  isUnavailable?: boolean;
  onRecordResult: (
    result: Omit<GameScoreResult, 'isNewBest'>
  ) => GameScoreResult;
  onBackToDashboard: () => void;
}

export const GameContainer: React.FC<GameContainerProps> = ({
  bestScore,
  currentTier,
  nextTier,
  currentXP,
  targetXP,
  overallPercent,
  isUnavailable = false,
  onRecordResult,
  onBackToDashboard,
}) => {
  const [phase, setPhase] = useState<GamePhase>('start');
  const [lastResult, setLastResult] = useState<GameScoreResult | null>(null);

  if (isUnavailable) {
    return (
      <section className="veloop-card rounded-2xl p-6 text-center">
        <h3 className="font-display text-lg font-bold text-white">
          XP Catcher Arena
        </h3>
        <p className="mt-2 text-sm text-slate-300">
          New challenge coming soon. Check back shortly for the next skill round.
        </p>
      </section>
    );
  }

  const handleFinish = (rawResult: Omit<GameScoreResult, 'isNewBest'>) => {
    const saved = onRecordResult(rawResult);
    setLastResult(saved);
    setPhase('result');
  };

  return (
    <section
      aria-label="Play and Earn Mini-Game Arena"
      className="veloop-card-gold rounded-2xl p-5 sm:p-6"
    >
      {phase === 'start' && (
        <GameStart bestScore={bestScore} onStart={() => setPhase('playing')} />
      )}

      {phase === 'playing' && (
        <GamePlay
          onFinish={handleFinish}
          onCancel={() => setPhase('start')}
        />
      )}

      {phase === 'result' && lastResult && (
        <GameResult
          result={lastResult}
          currentTier={currentTier}
          nextTier={nextTier}
          currentXP={currentXP}
          targetXP={targetXP}
          overallPercent={overallPercent}
          onPlayAgain={() => setPhase('playing')}
          onBackToDashboard={() => {
            setPhase('start');
            onBackToDashboard();
          }}
        />
      )}
    </section>
  );
};
