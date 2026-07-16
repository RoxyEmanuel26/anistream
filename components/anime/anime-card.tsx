import Image from 'next/image';
import Link from 'next/link';
import type { NormalizedAnime } from '@anistream/types';
import { cn, getStatusColor, getStatusLabel, getTypeColor, formatScore } from '@/lib/utils';

interface AnimeCardProps {
  anime: NormalizedAnime;
  showEpisode?: boolean;
  priority?: boolean;
  className?: string;
}

/**
 * AnimeCard — Server Component by default.
 * Renders a poster card with title, type badge, score, and status.
 * Client-side interactivity (hover favorites) is added via a thin wrapper if needed.
 */
export function AnimeCard({ anime, showEpisode, priority, className }: AnimeCardProps) {
  const title = anime.title.english || anime.title.romaji;
  const href = `/anime/${anime.slug}`;

  return (
    <Link
      href={href}
      className={cn(
        'group relative flex flex-col gap-2 rounded-xl overflow-hidden',
        'bg-gray-900 border border-gray-800',
        'hover:border-gray-600 hover:shadow-xl hover:shadow-black/50',
        'transition-all duration-300',
        className,
      )}
      prefetch={false}
    >
      {/* Poster Image */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-gray-800">
        {anime.images.poster ? (
          <Image
            src={anime.images.poster}
            alt={`${title} anime poster`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            priority={priority}
            loading={priority ? undefined : 'lazy'}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs text-center px-2">
            {title}
          </div>
        )}

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Type badge */}
        <div className="absolute top-1.5 left-1.5">
          <span className={cn('text-[10px] px-1.5 py-0.5 rounded border font-semibold backdrop-blur-sm', getTypeColor(anime.type))}>
            {anime.type}
          </span>
        </div>

        {/* Score badge */}
        {anime.score && (
          <div className="absolute top-1.5 right-1.5">
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/70 text-yellow-400 font-semibold backdrop-blur-sm border border-yellow-500/20">
              ★ {formatScore(anime.score)}
            </span>
          </div>
        )}

        {/* Status dot */}
        {anime.status === 'ongoing' && (
          <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-[10px] text-green-400 font-medium">Live</span>
          </div>
        )}

        {/* Episode badge for recent page */}
        {showEpisode && anime.episodes.aired && (
          <div className="absolute bottom-1.5 right-1.5">
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/80 text-white font-medium backdrop-blur-sm">
              Ep {anime.episodes.aired}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-2.5 pb-2.5 flex flex-col gap-1">
        <h3 className="text-xs font-semibold text-gray-200 group-hover:text-white transition-colors leading-tight line-clamp-2">
          {title}
        </h3>

        <div className="flex items-center justify-between gap-1">
          <span className={cn('text-[10px] font-medium', getStatusColor(anime.status))}>
            {getStatusLabel(anime.status)}
          </span>
          {anime.year && (
            <span className="text-[10px] text-gray-500">{anime.year}</span>
          )}
        </div>

        {/* Genre tags - max 2 */}
        {anime.genres.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {anime.genres.slice(0, 2).map((g) => (
              <span key={g.slug} className="text-[9px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-400">
                {g.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
