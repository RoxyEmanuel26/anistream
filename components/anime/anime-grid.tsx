import type { NormalizedAnime } from '@anistream/types';
import { AnimeCard } from './anime-card';
import { cn } from '@/lib/utils';

interface AnimeGridProps {
  anime: NormalizedAnime[];
  showEpisode?: boolean;
  className?: string;
  columns?: 'default' | 'compact';
}

/**
 * AnimeGrid — Responsive grid of AnimeCard components.
 * Server Component — renders statically with ISR data.
 */
export function AnimeGrid({ anime, showEpisode, className, columns = 'default' }: AnimeGridProps) {
  if (anime.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-gray-500 text-sm">
        Tidak ada anime yang tersedia saat ini.
      </div>
    );
  }

  return (
    <div
      className={cn(
        'grid gap-3 md:gap-4',
        columns === 'default'
          ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6'
          : 'grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8',
        className,
      )}
    >
      {anime.map((a, index) => (
        <AnimeCard
          key={a.id}
          anime={a}
          showEpisode={showEpisode}
          priority={index < 6} // Prioritize LCP for first 6 cards
        />
      ))}
    </div>
  );
}
