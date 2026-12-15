import React from 'react';
import { AlertTriangle, Check, Loader2, Pin, RefreshCw } from 'lucide-react';

interface DashboardLoadingSkeletonProps {
  isPinned?: boolean;
  onTogglePin?: () => void;
  onFinishNow?: () => void;
}

export const DashboardLoadingSkeleton: React.FC<
  DashboardLoadingSkeletonProps
> = ({ isPinned = false, onTogglePin, onFinishNow }) => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading level dashboard"
      className="space-y-6"
    >
      {/* Active Loading Status Header */}
      <div className="veloop-card-gold flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/35 bg-amber-400/10">
            <Loader2 className="h-5 w-5 animate-spin text-amber-300" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-white">
              Loading Level Progress &amp; Rewards...
            </div>
            <div className="text-xs text-slate-300">
              {isPinned
                ? 'Skeleton preview pinned. Click Complete Now to return to live view.'
                : 'Fetching current XP, reward vault, roadmap, and mini-game status.'}
            </div>
          </div>
        </div>

        {(onTogglePin || onFinishNow) && (
          <div className="flex items-center gap-2">
            {onTogglePin && (
              <button
                type="button"
                onClick={onTogglePin}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  isPinned
                    ? 'border-amber-400/45 bg-amber-400/15 text-amber-200'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Pin className="h-3.5 w-3.5" />
                {isPinned ? 'Pinned' : 'Hold Preview'}
              </button>
            )}
            {onFinishNow && (
              <button
                type="button"
                onClick={onFinishNow}
                className="veloop-gold-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" />
                Load Now
              </button>
            )}
          </div>
        )}
      </div>

      {/* Hero + Next Reward Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="veloop-card rounded-2xl p-6 lg:col-span-8">
          <div className="skeleton-shimmer h-4 w-40 rounded-md" />
          <div className="skeleton-shimmer mt-3 h-8 w-64 rounded-md" />
          <div className="mt-6 flex items-center gap-4 rounded-xl border border-white/8 bg-[#141726]/70 p-4">
            <div className="skeleton-shimmer h-20 w-20 shrink-0 rounded-2xl" />
            <div className="flex-1 space-y-2.5">
              <div className="skeleton-shimmer h-4 w-32 rounded" />
              <div className="skeleton-shimmer h-7 w-44 rounded" />
              <div className="skeleton-shimmer h-3 w-full rounded-full" />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="skeleton-shimmer h-16 rounded-xl" />
            <div className="skeleton-shimmer h-16 rounded-xl" />
            <div className="skeleton-shimmer h-16 rounded-xl" />
          </div>
        </div>

        <div className="veloop-card rounded-2xl p-6 lg:col-span-4">
          <div className="skeleton-shimmer h-4 w-32 rounded-md" />
          <div className="skeleton-shimmer mt-3 h-7 w-48 rounded-md" />
          <div className="skeleton-shimmer mt-5 h-32 rounded-xl" />
          <div className="skeleton-shimmer mt-4 h-2.5 w-full rounded-full" />
          <div className="skeleton-shimmer mt-5 h-10 rounded-lg" />
        </div>
      </div>

      {/* Roadmap Skeleton */}
      <div className="veloop-card rounded-2xl p-6">
        <div className="skeleton-shimmer h-6 w-52 rounded-md" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeleton-shimmer h-32 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Game + Activity Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="veloop-card rounded-2xl p-6 lg:col-span-7">
          <div className="skeleton-shimmer h-6 w-44 rounded-md" />
          <div className="skeleton-shimmer mt-4 h-64 rounded-xl" />
        </div>
        <div className="veloop-card rounded-2xl p-6 lg:col-span-5">
          <div className="skeleton-shimmer h-6 w-40 rounded-md" />
          <div className="mt-4 space-y-3">
            <div className="skeleton-shimmer h-14 rounded-xl" />
            <div className="skeleton-shimmer h-14 rounded-xl" />
            <div className="skeleton-shimmer h-14 rounded-xl" />
            <div className="skeleton-shimmer h-14 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Earning Features Skeleton */}
      <div className="veloop-card rounded-2xl p-6">
        <div className="skeleton-shimmer h-6 w-48 rounded-md" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="skeleton-shimmer h-28 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
};

interface DashboardErrorStateProps {
  onRetry: () => void;
}

export const DashboardErrorState: React.FC<DashboardErrorStateProps> = ({
  onRetry,
}) => {
  return (
    <section
      role="alert"
      className="veloop-card mx-auto my-12 max-w-lg rounded-2xl p-8 text-center"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/10">
        <AlertTriangle className="h-7 w-7 text-rose-300" />
      </div>
      <h2 className="mt-4 font-display text-xl font-bold text-white">
        Unable to Load Level Progress
      </h2>
      <p className="mt-2 text-sm text-slate-300">
        We couldn&apos;t load your level information right now. Please check your connection and try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="veloop-gold-btn mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold whitespace-nowrap"
      >
        <RefreshCw className="h-4 w-4" />
        Try Again
      </button>
    </section>
  );
};
