import React from 'react';
import { ArrowRight, ChevronRight, History } from 'lucide-react';
import { XP_SOURCE_CATEGORIES } from '../../data/levelData';
import { ActivityCategory, XPActivityItem } from '../../types/level';
import {
  BoostBadgeIcon,
  EarnBadgeIcon,
  VECoinIcon,
  XPOrbIcon,
} from '../CustomBadges/CustomBadges';

interface XPActivityProps {
  activities: XPActivityItem[];
  activeFilter: ActivityCategory;
  onFilterChange: (cat: ActivityCategory) => void;
  xpEarnedToday: number;
  veEarnedToday: number;
  onStartEarning: () => void;
}

const FILTER_TABS: { id: ActivityCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'games', label: 'Games' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'watch', label: 'Watch' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'streaks', label: 'Streaks' },
];

export const XPActivity: React.FC<XPActivityProps> = ({
  activities,
  activeFilter,
  onFilterChange,
  xpEarnedToday,
  veEarnedToday,
  onStartEarning,
}) => {
  const renderCategoryIcon = (category: Exclude<ActivityCategory, 'all'>) => {
    switch (category) {
      case 'referrals':
        return <EarnBadgeIcon iconKey="refer" className="h-9 w-9 shrink-0" />;
      case 'tasks':
        return <EarnBadgeIcon iconKey="tasks" className="h-9 w-9 shrink-0" />;
      case 'watch':
        return <EarnBadgeIcon iconKey="watch" className="h-9 w-9 shrink-0" />;
      case 'games':
        return <EarnBadgeIcon iconKey="minigames" className="h-9 w-9 shrink-0" />;
      case 'streaks':
      default:
        return <BoostBadgeIcon kind="streak" className="h-9 w-9 shrink-0" />;
    }
  };

  return (
    <section
      aria-labelledby="xp-activity-heading"
      className="veloop-card flex h-full flex-col justify-between rounded-2xl p-5 sm:p-6"
    >
      <div>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-amber-300/90">
              XP History &amp; Sources
            </p>
            <h2
              id="xp-activity-heading"
              className="mt-0.5 font-display text-xl font-bold text-white"
            >
              Recent Activity
            </h2>
          </div>
          <span className="text-xs text-slate-400">Demo log</span>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter XP activity by source"
          className="mb-4 flex items-center gap-1 overflow-x-auto rounded-lg bg-[#141726] p-1 ring-1 ring-white/8"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(tab.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Empty State (§40) or Populated Feed */}
        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#141726]/70 px-5 py-10 text-center">
            <History className="h-9 w-9 text-slate-500" />
            <h3 className="mt-3 font-display text-base font-bold text-white">
              No XP Activity
            </h3>
            <p className="mt-1 max-w-xs text-xs text-slate-400">
              Your XP journey starts here. Complete a daily mission or play XP Catcher to log your first reward.
            </p>
            <button
              type="button"
              onClick={onStartEarning}
              className="veloop-gold-btn mt-4 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold whitespace-nowrap"
            >
              Start Earning XP
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {activities.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#141726]/85 px-3.5 py-2.5 transition-colors hover:border-white/15"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {renderCategoryIcon(item.category)}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono-tabular text-xs font-bold text-amber-200">
                      <span>+{item.xpAmount} XP</span>
                      {item.veAmount && (
                        <>
                          <span className="text-slate-600" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-emerald-300">
                            +{item.veAmount} VEs
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-white truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {item.timestamp}
                    </div>
                  </div>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-slate-600" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* XP Sources Breakdown + Today's Summary Footer (Matching Screen 6 & §30) */}
      <div className="mt-5 space-y-4 border-t border-white/8 pt-4">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">XP Sources</span>
            <span className="text-slate-400">Typical share</span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
            {XP_SOURCE_CATEGORIES.map((src) => (
              <div
                key={src.id}
                className={src.color}
                style={{ width: src.share }}
                title={`${src.label}: ${src.share}`}
              />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
            {XP_SOURCE_CATEGORIES.map((src) => (
              <span key={src.id} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${src.color}`} />
                {src.label}
              </span>
            ))}
          </div>
        </div>

        {/* Today's Summary (Screen 6 bottom card) */}
        <div className="rounded-xl border border-amber-400/20 bg-[#141726]/90 p-3.5">
          <div className="mb-2 text-xs font-semibold text-slate-300">
            Today&apos;s Summary
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5">
              <XPOrbIcon className="h-8 w-8 shrink-0" />
              <div>
                <div className="font-mono-tabular text-sm font-bold text-white">
                  {xpEarnedToday.toLocaleString()} XP
                </div>
                <div className="text-[11px] text-slate-400">Total Earned</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <VECoinIcon className="h-8 w-8 shrink-0" />
              <div>
                <div className="font-mono-tabular text-sm font-bold text-amber-200">
                  {veEarnedToday.toLocaleString()} VEs
                </div>
                <div className="text-[11px] text-slate-400">Total Earned</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
