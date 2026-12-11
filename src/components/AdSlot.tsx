import React from 'react';

interface AdSlotProps {
  variant: 'leaderboard' | 'sidebar';
  label?: string;
}

/**
 * Dedicated CLS = 0 layout-safe container slots suitable for future Google AdSense banners
 * without ever shifting the main typing box layout.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ variant, label }) => {
  if (variant === 'sidebar') {
    return (
      <aside
        aria-label={label ?? 'Sponsor sidebar slot'}
        className="hidden 2xl:flex w-[160px] h-[600px] shrink-0 rounded-2xl border border-dashed border-slate-300/60 dark:border-slate-800/80 bg-slate-100/40 dark:bg-slate-900/35 items-center justify-center p-4 text-center select-none"
      >
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-600">
            Ad Slot
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-600">
            160 × 600
            <br />
            CLS-Safe Skyscraper
          </div>
        </div>
      </aside>
    );
  }

  return (
    <div
      aria-label={label ?? 'Sponsor banner slot'}
      className="w-full max-w-[728px] mx-auto h-[90px] rounded-2xl border border-dashed border-slate-300/60 dark:border-slate-800/80 bg-slate-100/40 dark:bg-slate-900/35 flex items-center justify-center px-4 select-none"
    >
      <div className="text-center">
        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-600 block">
          Reserved Sponsor Slot • 728 × 90 (CLS = 0)
        </span>
      </div>
    </div>
  );
};
