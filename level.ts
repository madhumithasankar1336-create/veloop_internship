export type RewardCurrency = 'VEs' | 'Gems' | 'Spins' | 'SVEs' | 'Tokens';

export interface RewardItem {
  type: RewardCurrency;
  amount: number;
  label: string;
}

export type LevelStatus = 'completed' | 'current' | 'next' | 'locked';

export interface LevelTier {
  level: number;
  code: string;
  name: string;
  minXP: number;
  requiredXP: number;
  primaryReward: RewardItem;
  bonusReward?: RewardItem;
  perks: string[];
  badgeAccent: 'slate' | 'bronze' | 'silver' | 'gold' | 'emerald' | 'indigo';
}

export type ActivityCategory =
  | 'all'
  | 'games'
  | 'tasks'
  | 'watch'
  | 'referrals'
  | 'streaks';

export interface XPActivityItem {
  id: string;
  title: string;
  category: Exclude<ActivityCategory, 'all'>;
  xpAmount: number;
  veAmount?: number;
  timestamp: string;
  isDemo?: boolean;
}

export type EarningActionType =
  | 'play-game'
  | 'watch-ad'
  | 'daily-task'
  | 'refer-friend'
  | 'streak-claim'
  | 'coming-soon';

export interface EarningOpportunity {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  xpRewardLabel: string;
  xpValue: number;
  veValue?: number;
  iconKey:
    | 'watch'
    | 'tasks'
    | 'refer'
    | 'catcher'
    | 'minigames'
    | 'streak'
    | 'hunt'
    | 'quiz'
    | 'weekly';
  actionType: EarningActionType;
  status: 'available' | 'completed' | 'coming-soon';
  ctaLabel: string;
  routeHint?: string;
}

export interface GameScoreResult {
  score: number;
  xpEarned: number;
  veEarned: number;
  gemsEarned: number;
  orbsCaught: number;
  coinsCaught: number;
  maxCombo: number;
  isNewBest: boolean;
}

export type DashboardViewMode = 'live' | 'loading' | 'empty' | 'error';

export type ActivePanelTab = 'home' | 'earn' | 'play' | 'rewards' | 'activity';
