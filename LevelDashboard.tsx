import React, { useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Gamepad2,
  Gift,
  History,
  Home,
  LogOut,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import {
  DashboardErrorState,
  DashboardLoadingSkeleton,
} from '../../components/DashboardStates/DashboardStates';
import { EarnMoreXP } from '../../components/EarnMoreXP/EarnMoreXP';
import { LevelHero } from '../../components/LevelHero/LevelHero';
import { LevelRoadmap } from '../../components/LevelRoadmap/LevelRoadmap';
import { LevelUpModal } from '../../components/LevelUpModal/LevelUpModal';
import { NextLevelReward } from '../../components/NextLevelReward/NextLevelReward';
import { GameContainer } from '../../components/PlayAndEarn/GameContainer';
import { UniqueBackground } from '../../components/UniqueBackground/UniqueBackground';
import { XPActivity } from '../../components/XPActivity/XPActivity';
import {
  LevelHexBadge,
  VECoinIcon,
  VioletGemIcon,
} from '../../components/CustomBadges/CustomBadges';
import { useLevelDashboard } from '../../hooks/useLevelDashboard';
import { LoadedUserAccount } from '../../services/userAccountService';
import { ActivePanelTab, DashboardViewMode } from '../../types/level';

interface LevelDashboardProps {
  initialAccount: LoadedUserAccount;
  onSignOut: () => Promise<void>;
}

export const LevelDashboard: React.FC<LevelDashboardProps> = ({
  initialAccount,
  onSignOut,
}) => {
  const {
    displayName,
    email,
    referralCode,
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
    completeEarningAction,
    recordGameResult,
    triggerNextLevelPreview,
    claimPendingLevelUp,
    retryLoad,
  } = useLevelDashboard(initialAccount);

  const [mobileTab, setMobileTab] = useState<ActivePanelTab>('home');
  const [rewardsDrawerOpen, setRewardsDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOutClick = async () => {
    setSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  };

  const heroRef = useRef<HTMLDivElement>(null);
  const roadmapRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<HTMLDivElement>(null);
  const earnRef = useRef<HTMLDivElement>(null);
  const activityRef = useRef<HTMLDivElement>(null);

  const scrollToSection = (
    ref: React.RefObject<HTMLDivElement | null>,
    tab: ActivePanelTab
  ) => {
    setMobileTab(tab);
    window.requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const viewModeButtons: { id: DashboardViewMode; label: string }[] = [
    { id: 'live', label: 'Live View' },
    { id: 'loading', label: 'Loading' },
    { id: 'empty', label: 'Empty Activity' },
    { id: 'error', label: 'Error State' },
  ];

  return (
    <div className="relative min-h-screen bg-[#161827] text-slate-100">
      {/* Bespoke Unique Obsidian Constellation & Orbital Vault Background */}
      <UniqueBackground />

      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#161827]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/Lvl-Dashboard"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(heroRef, 'home');
            }}
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            VELOOP Rewards
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Level Dashboard Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            <button
              type="button"
              onClick={() => scrollToSection(heroRef, 'home')}
              className="hover:text-amber-200 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(roadmapRef, 'rewards')}
              className="hover:text-amber-200 transition-colors whitespace-nowrap shrink-0"
            >
              Roadmap
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(gameRef, 'play')}
              className="hover:text-amber-200 transition-colors whitespace-nowrap shrink-0"
            >
              Play &amp; Earn
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(earnRef, 'earn')}
              className="hover:text-amber-200 transition-colors whitespace-nowrap shrink-0"
            >
              Earn XP
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(activityRef, 'activity')}
              className="hover:text-amber-200 transition-colors whitespace-nowrap shrink-0"
            >
              Activity
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection(gameRef, 'play')}
              className="veloop-gold-btn inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-display text-xs font-bold whitespace-nowrap shrink-0 transition-transform"
            >
              <Gamepad2 className="h-4 w-4" />
              Play XP Catcher
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 mx-auto max-w-[1360px] px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:pb-14">
        {/* Workspace Account & State Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#1a1d30]/80 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-200">
              <UserIcon className="h-3.5 w-3.5 text-amber-300" />
              {displayName}
            </span>
            {email && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-400">{email}</span>
              </>
            )}
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>Level {currentTier.code}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Dashboard UI State Preview"
              className="flex items-center gap-1 rounded-lg bg-[#121524] p-1 ring-1 ring-white/8"
            >
              {viewModeButtons.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setViewMode(btn.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    viewMode === btn.id
                      ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOutClick}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-200 whitespace-nowrap hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200 disabled:opacity-60"
            >
              <LogOut className="h-3 w-3" />
              {signingOut ? 'Signing Out...' : 'Sign Out'}
            </button>
          </div>
        </div>

        {/* Conditional State Rendering: Loading / Error / Live & Empty */}
        {viewMode === 'loading' ? (
          <DashboardLoadingSkeleton
            isPinned={isLoadingPinned}
            onTogglePin={togglePinLoading}
            onFinishNow={finishLoadingNow}
          />
        ) : viewMode === 'error' ? (
          <DashboardErrorState onRetry={retryLoad} />
        ) : (
          <div className="space-y-6">
            {/* Row 1: Hero Progression + Next Level Reward Vault */}
            <div
              ref={heroRef}
              className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-8">
                <LevelHero
                  displayName={displayName}
                  currentTier={currentTier}
                  nextTier={nextTier}
                  currentXP={xpProgress.currentXP}
                  targetXP={xpProgress.targetXP}
                  xpRemaining={xpProgress.xpRemaining}
                  overallPercent={xpProgress.overallPercent}
                  xpEarnedToday={state.xpEarnedToday}
                  tasksDone={state.tasksDone}
                  streakDays={state.streakDays}
                  onPlayGame={() => scrollToSection(gameRef, 'play')}
                  onOpenEarn={() => scrollToSection(earnRef, 'earn')}
                />
              </div>

              <div className="lg:col-span-4">
                <NextLevelReward
                  currentTier={currentTier}
                  nextTier={nextTier}
                  overallPercent={xpProgress.overallPercent}
                  xpRemaining={xpProgress.xpRemaining}
                  totalVEs={state.totalVEs}
                  totalGems={state.totalGems}
                  onViewRewards={() => setRewardsDrawerOpen(true)}
                  onPreviewLevelUp={triggerNextLevelPreview}
                />
              </div>
            </div>

            {/* Row 2: Level Rewards Roadmap */}
            <div ref={roadmapRef}>
              <LevelRoadmap
                tiers={roadmapWithStatus}
                selectedLevel={selectedRoadmapLevel}
                onSelectLevel={setSelectedRoadmapLevel}
                currentXP={xpProgress.currentXP}
              />
            </div>

            {/* Row 3: Mandatory Play & Earn Mini-Game + Recent XP Activity */}
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              <div ref={gameRef} className="lg:col-span-7">
                <GameContainer
                  bestScore={state.bestGameScore}
                  currentTier={currentTier}
                  nextTier={nextTier}
                  currentXP={xpProgress.currentXP}
                  targetXP={xpProgress.targetXP}
                  overallPercent={xpProgress.overallPercent}
                  onRecordResult={recordGameResult}
                  onBackToDashboard={() => scrollToSection(heroRef, 'home')}
                />
              </div>

              <div ref={activityRef} className="lg:col-span-5">
                <XPActivity
                  activities={filteredActivities}
                  activeFilter={activityFilter}
                  onFilterChange={setActivityFilter}
                  xpEarnedToday={state.xpEarnedToday}
                  veEarnedToday={state.veEarnedToday}
                  onStartEarning={() => scrollToSection(earnRef, 'earn')}
                />
              </div>
            </div>

            {/* Row 4: Earn More XP & Rewards Section */}
            <div ref={earnRef}>
              <EarnMoreXP
                referralCode={referralCode}
                opportunities={earningOpportunities}
                onTriggerOpportunity={completeEarningAction}
                onLaunchGame={() => scrollToSection(gameRef, 'play')}
              />
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (Compact <= 15% Viewport Height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#141726]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5 px-2 py-1.5">
          {(
            [
              { id: 'home', label: 'Home', icon: Home, ref: heroRef },
              { id: 'earn', label: 'Earn', icon: Sparkles, ref: earnRef },
              { id: 'play', label: 'Play', icon: Gamepad2, ref: gameRef },
              { id: 'rewards', label: 'Rewards', icon: Gift, ref: roadmapRef },
              { id: 'activity', label: 'Activity', icon: History, ref: activityRef },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = mobileTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.ref, item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-amber-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Rewards Vault Summary Modal */}
      {rewardsDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rewards-vault-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0d17]/80 p-4 backdrop-blur-md"
        >
          <div className="veloop-card-gold relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6">
            <button
              type="button"
              onClick={() => setRewardsDrawerOpen(false)}
              aria-label="Close rewards vault"
              className="absolute top-4 right-4 rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              <Award className="h-6 w-6 text-amber-300" />
              <div>
                <h2
                  id="rewards-vault-title"
                  className="font-display text-xl font-bold text-white"
                >
                  VELOOP Rewards Vault
                </h2>
                <p className="text-xs text-slate-400">
                  Unlocked milestones &amp; upcoming tier chests (demo data)
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#141726] p-3.5">
              <div className="flex items-center gap-2.5">
                <VECoinIcon className="h-8 w-8" />
                <div>
                  <div className="font-mono-tabular text-base font-bold text-white">
                    {state.totalVEs.toLocaleString()} VEs
                  </div>
                  <div className="text-[11px] text-slate-400">Demo Balance</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <VioletGemIcon className="h-8 w-8" />
                <div>
                  <div className="font-mono-tabular text-base font-bold text-white">
                    {state.totalGems} Gems
                  </div>
                  <div className="text-[11px] text-slate-400">Demo Balance</div>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {roadmapWithStatus.map((tier) => (
                <div
                  key={tier.level}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#151829] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <LevelHexBadge
                      levelCode={tier.code}
                      size="sm"
                      accent={tier.badgeAccent}
                      locked={tier.status === 'locked'}
                    />
                    <div>
                      <div className="font-display text-sm font-bold text-white">
                        Level {tier.code} · {tier.name}
                      </div>
                      <div className="text-xs text-amber-200">
                        {tier.primaryReward.label}
                        {tier.bonusReward ? ` + ${tier.bonusReward.label}` : ''}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-semibold ${
                      tier.status === 'completed' || tier.status === 'current'
                        ? 'text-emerald-400'
                        : tier.status === 'next'
                          ? 'text-amber-300'
                          : 'text-slate-500'
                    }`}
                  >
                    {tier.status === 'completed' || tier.status === 'current'
                      ? 'Unlocked'
                      : tier.status === 'next'
                        ? 'Next'
                        : 'Locked'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Level-Up Celebration Modal (Screen 5) */}
      <LevelUpModal
        tier={pendingLevelUp}
        onClaim={claimPendingLevelUp}
        onClose={() => setPendingLevelUp(null)}
      />

      {/* Non-intrusive Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 z-40 flex max-w-sm items-center gap-2.5 rounded-xl border border-amber-400/35 bg-[#1b1f33]/95 px-4 py-3 text-xs font-medium text-amber-100 shadow-2xl backdrop-blur-md md:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
