import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_DATA_CONFIG,
  INITIAL_EARNING_OPPORTUNITIES,
  LEVEL_TIERS,
} from '../data/levelData';
import {
  getTodayIsoDate,
  LoadedUserAccount,
  recordUserActivity,
  saveUserProgressPatch,
} from '../services/userAccountService';
import {
  ActivityCategory,
  DashboardViewMode,
  EarningOpportunity,
  GameScoreResult,
  LevelStatus,
  LevelTier,
  XPActivityItem,
} from '../types/level';

interface DashboardState {
  currentXP: number;
  tasksDone: number;
  streakDays: number;
  streakClaimedToday: boolean;
  xpEarnedToday: number;
  veEarnedToday: number;
  totalVEs: number;
  totalGems: number;
  bestGameScore: number;
  activities: XPActivityItem[];
  claimedLevelUps: number[];
  lastActivityDate: string;
}

function getCurrentTimeLabel(): string {
  const now = new Date();
  return `Today, ${now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function useLevelDashboard(initialAccount: LoadedUserAccount) {
  const { progress, privateInfo, activities: initialActivities } = initialAccount;
  const uid = progress.uid;

  const [state, setState] = useState<DashboardState>(() => ({
    currentXP: progress.currentXP,
    tasksDone: progress.tasksDone,
    streakDays: progress.streakDays,
    streakClaimedToday: progress.streakClaimedToday,
    xpEarnedToday: progress.xpEarnedToday,
    veEarnedToday: progress.veEarnedToday,
    totalVEs: progress.totalVEs,
    totalGems: progress.totalGems,
    bestGameScore: progress.bestGameScore,
    activities: initialActivities,
    claimedLevelUps: progress.claimedLevelUps,
    lastActivityDate: progress.lastActivityDate || getTodayIsoDate(),
  }));
  const stateRef = useRef(state);
  stateRef.current = state;

  // Reset hook state cleanly if the signed-in user changes
  useEffect(() => {
    const next: DashboardState = {
      currentXP: initialAccount.progress.currentXP,
      tasksDone: initialAccount.progress.tasksDone,
      streakDays: initialAccount.progress.streakDays,
      streakClaimedToday: initialAccount.progress.streakClaimedToday,
      xpEarnedToday: initialAccount.progress.xpEarnedToday,
      veEarnedToday: initialAccount.progress.veEarnedToday,
      totalVEs: initialAccount.progress.totalVEs,
      totalGems: initialAccount.progress.totalGems,
      bestGameScore: initialAccount.progress.bestGameScore,
      activities: initialAccount.activities,
      claimedLevelUps: initialAccount.progress.claimedLevelUps,
      lastActivityDate:
        initialAccount.progress.lastActivityDate || getTodayIsoDate(),
    };
    stateRef.current = next;
    setState(next);
  }, [initialAccount]);

  const [viewMode, setViewModeState] = useState<DashboardViewMode>('live');
  const [isLoadingPinned, setIsLoadingPinned] = useState(false);
  const [activityFilter, setActivityFilter] = useState<ActivityCategory>('all');
  const [pendingLevelUp, setPendingLevelUp] = useState<LevelTier | null>(null);
  const [selectedRoadmapLevel, setSelectedRoadmapLevel] =
    useState<LevelTier | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const loadTimerRef = useRef<number | null>(null);

  const clearLoadTimer = useCallback(() => {
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearLoadTimer();
  }, [clearLoadTimer]);

  const setViewMode = useCallback(
    (nextMode: DashboardViewMode) => {
      clearLoadTimer();
      if (nextMode === 'loading') {
        setIsLoadingPinned(false);
        setViewModeState('loading');
        loadTimerRef.current = window.setTimeout(() => {
          setViewModeState('live');
          loadTimerRef.current = null;
        }, 1600);
        return;
      }
      setIsLoadingPinned(false);
      setViewModeState(nextMode);
    },
    [clearLoadTimer]
  );

  const togglePinLoading = useCallback(() => {
    setIsLoadingPinned((prev) => {
      const next = !prev;
      if (next) {
        clearLoadTimer();
      } else {
        clearLoadTimer();
        loadTimerRef.current = window.setTimeout(() => {
          setViewModeState('live');
          loadTimerRef.current = null;
        }, 1200);
      }
      return next;
    });
  }, [clearLoadTimer]);

  const finishLoadingNow = useCallback(() => {
    clearLoadTimer();
    setIsLoadingPinned(false);
    setViewModeState('live');
  }, [clearLoadTimer]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const currentTier = useMemo(() => {
    const found = [...LEVEL_TIERS]
      .reverse()
      .find((tier) => state.currentXP >= tier.minXP);
    return found ?? LEVEL_TIERS[0];
  }, [state.currentXP]);

  const nextTier = useMemo(() => {
    return (
      LEVEL_TIERS.find((tier) => tier.level === currentTier.level + 1) ?? null
    );
  }, [currentTier.level]);

  const xpProgress = useMemo(() => {
    const targetXP = currentTier.requiredXP;
    const span = Math.max(1, targetXP - currentTier.minXP);
    const gainedInTier = Math.max(0, state.currentXP - currentTier.minXP);
    const overallPercent = Math.min(
      100,
      Math.round((state.currentXP / targetXP) * 100)
    );
    const tierPercent = Math.min(100, Math.round((gainedInTier / span) * 100));
    const xpRemaining = Math.max(0, targetXP - state.currentXP);

    return {
      currentXP: state.currentXP,
      targetXP,
      xpRemaining,
      overallPercent,
      tierPercent,
    };
  }, [currentTier, state.currentXP]);

  const roadmapWithStatus = useMemo(() => {
    return LEVEL_TIERS.map((tier) => {
      let status: LevelStatus = 'locked';
      if (tier.level < currentTier.level) {
        status = 'completed';
      } else if (tier.level === currentTier.level) {
        status = 'current';
      } else if (nextTier && tier.level === nextTier.level) {
        status = 'next';
      }
      return {
        ...tier,
        status,
      };
    });
  }, [currentTier.level, nextTier]);

  const earningOpportunities: EarningOpportunity[] = useMemo(() => {
    return INITIAL_EARNING_OPPORTUNITIES.map((item) => {
      if (item.id === 'streak-bonus' && state.streakClaimedToday) {
        return {
          ...item,
          status: 'completed',
          ctaLabel: 'Claimed Today',
        };
      }
      return item;
    });
  }, [state.streakClaimedToday]);

  const filteredActivities = useMemo(() => {
    if (viewMode === 'empty') return [];
    if (activityFilter === 'all') return state.activities;
    return state.activities.filter((a) => a.category === activityFilter);
  }, [activityFilter, state.activities, viewMode]);

  const applyXPAndRewards = useCallback(
    (
      xpDelta: number,
      veDelta: number,
      title: string,
      category: Exclude<ActivityCategory, 'all'>,
      extra?: {
        incrementTasks?: boolean;
        markStreakClaimed?: boolean;
        overrideBestScore?: number;
      }
    ) => {
      const prev = stateRef.current;
      const activityId = `act_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const timestampLabel = getCurrentTimeLabel();

      const nextXP = prev.currentXP + xpDelta;
      const prevTier =
        [...LEVEL_TIERS].reverse().find((t) => prev.currentXP >= t.minXP) ??
        LEVEL_TIERS[0];
      const unlockedTier =
        [...LEVEL_TIERS].reverse().find((t) => nextXP >= t.minXP) ??
        LEVEL_TIERS[0];

      let bonusVEs = 0;
      let bonusGems = 0;
      const updatedClaimed = [...prev.claimedLevelUps];
      let newlyUnlockedTier: LevelTier | null = null;

      if (
        unlockedTier.level > prevTier.level &&
        !updatedClaimed.includes(unlockedTier.level)
      ) {
        updatedClaimed.push(unlockedTier.level);
        if (unlockedTier.primaryReward.type === 'VEs') {
          bonusVEs += unlockedTier.primaryReward.amount;
        } else if (unlockedTier.primaryReward.type === 'Gems') {
          bonusGems += unlockedTier.primaryReward.amount;
        }
        if (unlockedTier.bonusReward?.type === 'VEs') {
          bonusVEs += unlockedTier.bonusReward.amount;
        } else if (unlockedTier.bonusReward?.type === 'Gems') {
          bonusGems += unlockedTier.bonusReward.amount;
        }
        newlyUnlockedTier = unlockedTier;
      }

      const newActivity: XPActivityItem = {
        id: activityId,
        title,
        category,
        xpAmount: xpDelta,
        veAmount: veDelta > 0 ? veDelta : undefined,
        timestamp: timestampLabel,
        isDemo: false,
      };

      const nextState: DashboardState = {
        ...prev,
        currentXP: nextXP,
        xpEarnedToday: prev.xpEarnedToday + xpDelta,
        veEarnedToday: prev.veEarnedToday + veDelta,
        totalVEs: prev.totalVEs + veDelta + bonusVEs,
        totalGems: prev.totalGems + bonusGems,
        tasksDone: extra?.incrementTasks
          ? Math.min(DEMO_DATA_CONFIG.totalDailyTasks, prev.tasksDone + 1)
          : prev.tasksDone,
        streakDays: extra?.markStreakClaimed
          ? prev.streakDays + 1
          : prev.streakDays,
        streakClaimedToday: extra?.markStreakClaimed
          ? true
          : prev.streakClaimedToday,
        bestGameScore:
          extra?.overrideBestScore !== undefined
            ? Math.max(prev.bestGameScore, extra.overrideBestScore)
            : prev.bestGameScore,
        activities: [newActivity, ...prev.activities].slice(0, 20),
        claimedLevelUps: updatedClaimed,
        lastActivityDate: getTodayIsoDate(),
      };

      stateRef.current = nextState;
      setState(nextState);

      if (newlyUnlockedTier) {
        const tierToShow = newlyUnlockedTier;
        window.setTimeout(() => {
          setPendingLevelUp(tierToShow);
        }, 260);
      }

      void saveUserProgressPatch(uid, {
        currentXP: nextState.currentXP,
        tasksDone: nextState.tasksDone,
        streakDays: nextState.streakDays,
        streakClaimedToday: nextState.streakClaimedToday,
        xpEarnedToday: nextState.xpEarnedToday,
        veEarnedToday: nextState.veEarnedToday,
        totalVEs: nextState.totalVEs,
        totalGems: nextState.totalGems,
        bestGameScore: nextState.bestGameScore,
        claimedLevelUps: nextState.claimedLevelUps,
        lastActivityDate: nextState.lastActivityDate,
      }).catch(() => {
        showToast('Could not sync progress to cloud. Please check connection.');
      });

      void recordUserActivity(uid, {
        id: activityId,
        title,
        category,
        xpAmount: xpDelta,
        veAmount: veDelta,
        timestampLabel,
      }).catch(() => {
        // Error already logged by handleFirestoreError
      });
    },
    [showToast, uid]
  );

  const completeEarningAction = useCallback(
    (item: EarningOpportunity) => {
      if (item.status === 'coming-soon') {
        showToast(`${item.title} is a planned concept marked Coming Soon.`);
        return;
      }
      if (item.id === 'streak-bonus' && state.streakClaimedToday) {
        showToast('Today’s streak bonus has already been claimed.');
        return;
      }

      const categoryMap: Record<string, Exclude<ActivityCategory, 'all'>> = {
        'watch-ad': 'watch',
        'daily-task': 'tasks',
        'refer-friend': 'referrals',
        'streak-claim': 'streaks',
      };

      const category = categoryMap[item.actionType] ?? 'tasks';
      applyXPAndRewards(
        item.xpValue,
        item.veValue ?? 0,
        item.title,
        category,
        {
          incrementTasks: item.actionType === 'daily-task',
          markStreakClaimed: item.actionType === 'streak-claim',
        }
      );

      showToast(
        `+${item.xpValue} XP${item.veValue ? ` and +${item.veValue} VEs` : ''} saved to your account.`
      );
    },
    [applyXPAndRewards, showToast, state.streakClaimedToday]
  );

  const recordGameResult = useCallback(
    (result: Omit<GameScoreResult, 'isNewBest'>): GameScoreResult => {
      const isNewBest = result.score > state.bestGameScore;

      applyXPAndRewards(
        result.xpEarned,
        result.veEarned,
        'XP Catcher Challenge',
        'games',
        { overrideBestScore: result.score }
      );

      return {
        ...result,
        isNewBest,
      };
    },
    [applyXPAndRewards, state.bestGameScore]
  );

  const triggerNextLevelPreview = useCallback(() => {
    const target = nextTier ?? currentTier;
    setPendingLevelUp(target);
  }, [currentTier, nextTier]);

  const claimPendingLevelUp = useCallback(() => {
    if (!pendingLevelUp) return;
    const tier = pendingLevelUp;
    setPendingLevelUp(null);

    const prev = stateRef.current;
    if (prev.currentXP < tier.minXP) {
      const nextClaimed = prev.claimedLevelUps.includes(tier.level)
        ? prev.claimedLevelUps
        : [...prev.claimedLevelUps, tier.level];
      const bonusVEs =
        tier.primaryReward.type === 'VEs' ? tier.primaryReward.amount : 0;
      const bonusGems =
        tier.bonusReward?.type === 'Gems' ? tier.bonusReward.amount : 0;
      const nextState: DashboardState = {
        ...prev,
        currentXP: tier.minXP,
        totalVEs: prev.totalVEs + bonusVEs,
        totalGems: prev.totalGems + bonusGems,
        claimedLevelUps: nextClaimed,
      };

      stateRef.current = nextState;
      setState(nextState);

      void saveUserProgressPatch(uid, {
        currentXP: nextState.currentXP,
        tasksDone: nextState.tasksDone,
        streakDays: nextState.streakDays,
        streakClaimedToday: nextState.streakClaimedToday,
        xpEarnedToday: nextState.xpEarnedToday,
        veEarnedToday: nextState.veEarnedToday,
        totalVEs: nextState.totalVEs,
        totalGems: nextState.totalGems,
        bestGameScore: nextState.bestGameScore,
        claimedLevelUps: nextState.claimedLevelUps,
        lastActivityDate: nextState.lastActivityDate,
      }).catch(() => {
        showToast('Could not sync claimed rewards. Please check connection.');
      });
    }

    showToast(`Level ${tier.code} (${tier.name}) rewards claimed!`);
  }, [pendingLevelUp, showToast, uid]);

  const retryLoad = useCallback(() => {
    setViewMode('loading');
  }, [setViewMode]);

  return {
    displayName: progress.displayName,
    email: privateInfo.email,
    referralCode: privateInfo.referralCode,
    state,
    currentTier,
    nextTier,
    xpProgress,
    roadmapWithStatus,
    earningOpportunities,
    filteredActivities,
    viewMode,
    setViewMode,
    isLoadingPinned,
    togglePinLoading,
    finishLoadingNow,
    activityFilter,
    setActivityFilter,
    pendingLevelUp,
    setPendingLevelUp,
    selectedRoadmapLevel,
    setSelectedRoadmapLevel,
    toastMessage,
    showToast,
    completeEarningAction,
    recordGameResult,
    triggerNextLevelPreview,
    claimPendingLevelUp,
    retryLoad,
  };
}
