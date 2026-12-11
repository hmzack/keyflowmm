import React, { useEffect, useRef } from 'react';

/**
 * Set your Google AdSense Publisher ID (e.g. 'ca-pub-1234567890123456') and slot IDs
 * once your site is approved in Google AdSense.
 * While empty, AdSlot renders nothing visible so AdSense reviewers never flag empty placeholder boxes.
 */
export const ADSENSE_CLIENT_ID = 'ca-pub-7313587757935318';

export const ADSENSE_SLOTS = {
  leaderboard: '',
  sidebar: '',
};

interface AdSlotProps {
  variant: 'leaderboard' | 'sidebar';
  label?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * CLS = 0 layout-safe container slots for Google AdSense banners.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ variant, label }) => {
  const pushedRef = useRef(false);
  const slotId = ADSENSE_SLOTS[variant];
  const isEnabled = Boolean(ADSENSE_CLIENT_ID && slotId);

  useEffect(() => {
    if (!isEnabled || pushedRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense script load errors gracefully
    }
  }, [isEnabled]);

  if (!isEnabled) {
    return null;
  }

  if (variant === 'sidebar') {
    return (
      <aside
        aria-label={label ?? 'Advertisement'}
        className="hidden 2xl:flex w-[160px] h-[600px] shrink-0 rounded-2xl overflow-hidden items-center justify-center"
      >
        <ins
          className="adsbygoogle"
          style={{ display: 'inline-block', width: 160, height: 600 }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={slotId}
        />
      </aside>
    );
  }

  return (
    <div
      aria-label={label ?? 'Advertisement'}
      className="w-full max-w-[728px] mx-auto h-[90px] rounded-2xl overflow-hidden flex items-center justify-center"
    >
      <ins
        className="adsbygoogle"
        style={{ display: 'inline-block', width: 728, height: 90 }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slotId}
      />
    </div>
  );
};
