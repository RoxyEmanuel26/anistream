import { cn } from '@/lib/utils';

interface AnimeGridSkeletonProps {
  count?: number;
  className?: string;
}

/**
 * AnimeGridSkeleton — Loading placeholder for AnimeGrid.
 * Uses CSS animation to indicate loading state.
 * Matches the exact dimensions of AnimeCard to prevent CLS.
 */
export function AnimeGridSkeleton({ count = 12, className }: AnimeGridSkeletonProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4',
        className,
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2">
          {/* Poster skeleton */}
          <div className="aspect-[2/3] rounded-xl bg-gray-800 animate-pulse" />
          {/* Title skeleton */}
          <div className="h-3 rounded bg-gray-800 animate-pulse" />
          <div className="h-2.5 w-2/3 rounded bg-gray-800 animate-pulse" />
        </div>
      ))}
    </div>
  );
}
