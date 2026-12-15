import React, { useState } from 'react';
import { BarChart3, Check, ChevronRight, Copy } from 'lucide-react';
import { EarningOpportunity } from '../../types/level';
import { EarnBadgeIcon } from '../CustomBadges/CustomBadges';

interface EarnMoreXPProps {
  referralCode: string;
  opportunities: EarningOpportunity[];
  onTriggerOpportunity: (item: EarningOpportunity) => void;
  onLaunchGame: () => void;
}

export const EarnMoreXP: React.FC<EarnMoreXPProps> = ({
  referralCode,
  opportunities,
  onTriggerOpportunity,
  onLaunchGame,
}) => {
  const [copiedReferral, setCopiedReferral] = useState(false);

  const primarySix = opportunities.slice(0, 6);
  const comingSoonItems = opportunities.filter(
    (item) => item.status === 'coming-soon'
  );

  const handleCardAction = (item: EarningOpportunity) => {
    if (item.actionType === 'play-game') {
      onLaunchGame();
      return;
    }
    if (item.actionType === 'refer-friend') {
      try {
        navigator.clipboard?.writeText(
          `https://veloop.app/join?ref=${referralCode}`
        );
        setCopiedReferral(true);
        window.setTimeout(() => setCopiedReferral(false), 2200);
      } catch {
        // Ignore clipboard errors in restricted frames
      }
    }
    onTriggerOpportunity(item);
  };

  return (
    <section
      aria-labelledby="earn-more-heading"
      className="veloop-card rounded-2xl p-5 sm:p-6"
    >
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-amber-300/90">
            Earn More XP &amp; Rewards
          </p>
          <h2
            id="earn-more-heading"
            className="mt-0.5 font-display text-xl font-bold text-white"
          >
            Earn &amp; Level Up
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Complete activities. Earn XP. Climb levels. Get rewards.
          </p>
        </div>

        <span className="text-xs text-slate-400">
          Demo actions update live progress
        </span>
      </div>

      {/* Screen 1 Quick 6-Badge Launcher Grid */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {primarySix.map((item) => {
          const isClaimed = item.status === 'completed';
          return (
            <button
              key={`quick-${item.id}`}
              type="button"
              onClick={() => handleCardAction(item)}
              className="group flex flex-col items-center justify-center rounded-xl border border-white/8 bg-[#151829]/85 p-3.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/40 hover:bg-[#1c2036] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <EarnBadgeIcon
                iconKey={item.iconKey}
                className="h-12 w-12 transition-transform duration-200 group-hover:scale-105"
              />
              <span className="mt-2.5 font-display text-xs font-semibold text-white">
                {item.shortTitle}
              </span>
              <span
                className={`mt-0.5 font-mono-tabular text-[11px] font-medium ${
                  isClaimed ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {isClaimed ? 'Done Today' : item.xpRewardLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Screen 4 Detailed Interactive Earning Action Rows */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {primarySix.map((item) => {
          const isClaimed = item.status === 'completed';
          const isReferral = item.actionType === 'refer-friend';

          return (
            <div
              key={`detail-${item.id}`}
              className="group flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#141726]/85 p-3.5 transition-colors hover:border-amber-400/35"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <EarnBadgeIcon iconKey={item.iconKey} className="h-11 w-11 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-sm font-bold text-white truncate">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400 truncate">
                    {item.subtitle}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <span className="font-mono-tabular font-semibold text-amber-300">
                      {item.xpRewardLabel}
                    </span>
                    {item.veValue && (
                      <>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono-tabular text-slate-300">
                          +{item.veValue} VEs
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCardAction(item)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  isClaimed
                    ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border border-amber-400/30 bg-amber-400/10 text-amber-200 hover:bg-amber-400 hover:text-slate-950'
                }`}
              >
                {isReferral && copiedReferral ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    {item.ctaLabel}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* New Concept / Coming Soon Opportunities (PDF §23 & §47) */}
      <div className="mt-6 border-t border-white/8 pt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-slate-200">
            Upcoming Earning Concepts
          </h3>
          <span className="text-xs text-slate-400">
            Planned features · Marked Coming Soon until officially released
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {comingSoonItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTriggerOpportunity(item)}
              className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-white/15 bg-[#151829]/60 p-3.5 text-left transition-colors hover:border-indigo-400/40"
            >
              <div className="flex min-w-0 items-center gap-3">
                <EarnBadgeIcon iconKey={item.iconKey} className="h-10 w-10 shrink-0 opacity-85" />
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold text-slate-200 truncate">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400 truncate">
                    {item.subtitle}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-indigo-300">
                    Concept · Coming Soon
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Encouraging Footer Strip (Matching Screen 4) */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-500/[0.06] px-4 py-3">
        <div className="flex items-center gap-2.5 text-xs font-medium text-amber-200">
          <BarChart3 className="h-4 w-4 text-amber-300" />
          <span>Keep going! Every verified activity brings your next reward chest closer.</span>
        </div>
        <button
          type="button"
          onClick={() => {
            const referItem = primarySix.find((i) => i.id === 'refer-earn');
            if (referItem) handleCardAction(referItem);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
        >
          <Copy className="h-3.5 w-3.5 text-amber-300" />
          Code: {referralCode}
        </button>
      </div>
    </section>
  );
};
