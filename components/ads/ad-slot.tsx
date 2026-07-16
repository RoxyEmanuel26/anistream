'use client';

import { cn } from '@/lib/utils';

interface AdSlotProps {
  placement:
    | 'home-top'
    | 'home-mid'
    | 'home-bottom'
    | 'detail-top'
    | 'detail-bottom'
    | 'episode-pre'
    | 'episode-post'
    | 'genre-mid'
    | 'sidebar';
  className?: string;
}

/**
 * AdSlot — Adsterra ad placement wrapper.
 *
 * IMPORTANT for Core Web Vitals:
 * - Always reserve space with explicit dimensions (prevents CLS)
 * - Load ads after LCP using lazy initialization
 * - Different sizes per placement and screen size
 *
 * To activate: Replace the placeholder div with actual Adsterra
 * script tags after verifying your account is approved.
 *
 * Adsterra integration:
 * 1. Create an account at adsterra.com
 * 2. Add your domain
 * 3. Create banner zones matching these dimensions
 * 4. Replace the placeholder with the provided script tag
 */
export function AdSlot({ placement, className }: AdSlotProps) {
  // Adsterra zone IDs — replace with your actual zone IDs
  const ADSTERRA_ENABLED = process.env.NEXT_PUBLIC_ADSTERRA_ENABLED === 'true';

  // Placement configurations
  const config = getPlacementConfig(placement);

  if (!ADSTERRA_ENABLED) {
    // Development placeholder — shows the ad dimensions
    if (process.env.NODE_ENV !== 'development') return null;
    return (
      <div
        className={cn(
          'flex items-center justify-center text-xs text-gray-600 border border-dashed border-gray-800 rounded bg-gray-900/50',
          config.heightClass,
          className,
        )}
        aria-hidden="true"
      >
        [Ad: {placement} — {config.label}]
      </div>
    );
  }

  // Production: Reserve space to prevent CLS
  // Insert Adsterra script inside this div
  return (
    <div
      className={cn('flex items-center justify-center', config.heightClass, className)}
      aria-label="Advertisement"
      role="complementary"
    >
      {/* 
        Replace this comment with your Adsterra script:
        <script type="text/javascript">
          atOptions = { 'key': 'your_zone_key', ... };
        </script>
        <script type="text/javascript" src="//your-ad-network.com/..."></script>
      */}
    </div>
  );
}

function getPlacementConfig(placement: AdSlotProps['placement']) {
  const configs = {
    'home-top': { label: '728×90 Leaderboard', heightClass: 'min-h-[90px]' },
    'home-mid': { label: '728×90 Leaderboard', heightClass: 'min-h-[90px]' },
    'home-bottom': { label: '320×50 Mobile Banner', heightClass: 'min-h-[50px]' },
    'detail-top': { label: '300×250 Medium Rectangle', heightClass: 'min-h-[250px] max-w-[300px]' },
    'detail-bottom': { label: '728×90 Leaderboard', heightClass: 'min-h-[90px]' },
    'episode-pre': { label: '300×250 Medium Rectangle', heightClass: 'min-h-[250px]' },
    'episode-post': { label: '728×90 Leaderboard', heightClass: 'min-h-[90px]' },
    'genre-mid': { label: '728×90 Leaderboard', heightClass: 'min-h-[90px]' },
    'sidebar': { label: '300×600 Half Page', heightClass: 'min-h-[600px] max-w-[300px]' },
  };
  return configs[placement] || { label: 'Banner', heightClass: 'min-h-[90px]' };
}
