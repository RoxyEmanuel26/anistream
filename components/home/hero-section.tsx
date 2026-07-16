import Image from 'next/image';
import Link from 'next/link';
import type { NormalizedAnime } from '@anistream/types';
import { cn, getStatusLabel, getStatusColor } from '@/lib/utils';

interface HeroSectionProps {
  featuredAnime: NormalizedAnime[];
}

/**
 * HeroSection — Featured anime display for homepage.
 * Shows the top trending anime with a large banner.
 * Server Component — renders statically.
 */
export function HeroSection({ featuredAnime }: HeroSectionProps) {
  if (featuredAnime.length === 0) return null;

  // Primary featured anime (first item)
  const primary = featuredAnime[0];
  const title = primary.title.english || primary.title.romaji;
  const href = `/anime/${primary.slug}`;

  return (
    <section
      aria-label="Featured Anime"
      className="relative h-[480px] md:h-[560px] w-full overflow-hidden"
    >
      {/* Background banner */}
      {primary.images.banner || primary.images.poster ? (
        <Image
          src={primary.images.banner || primary.images.poster}
          alt={`${title} — Featured`}
          fill
          priority
          className="object-cover object-top"
          sizes="100vw"
          quality={85}
        />
      ) : (
        <div className="w-full h-full bg-gray-900" />
      )}

      {/* Gradient overlays for readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-gray-950/95 via-gray-950/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-gray-950/20" />

      {/* Content */}
      <div className="absolute inset-0 flex items-end md:items-center">
        <div className="container mx-auto px-4 pb-8 md:pb-0 max-w-2xl">

          {/* Trending badge */}
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-bold text-orange-400 bg-orange-400/10 border border-orange-400/30 px-2 py-0.5 rounded-full">
              🔥 Trending #1
            </span>
            {primary.status === 'ongoing' && (
              <span className="flex items-center gap-1 text-xs text-green-400">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                Sedang Tayang
              </span>
            )}
          </div>

          {/* Title */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 leading-tight">
            {title}
          </h2>

          {/* Romaji subtitle */}
          {primary.title.romaji !== title && (
            <p className="text-gray-400 text-sm mb-3">{primary.title.romaji}</p>
          )}

          {/* Metadata pills */}
          <div className="flex items-center gap-2 flex-wrap mb-4">
            {primary.year && (
              <span className="text-xs text-gray-300 bg-gray-800/80 px-2 py-0.5 rounded">
                {primary.year}
              </span>
            )}
            {primary.episodes.total && (
              <span className="text-xs text-gray-300 bg-gray-800/80 px-2 py-0.5 rounded">
                {primary.episodes.total} Episode
              </span>
            )}
            {primary.score && (
              <span className="text-xs text-yellow-400 bg-gray-800/80 px-2 py-0.5 rounded">
                ★ {primary.score.toFixed(1)}
              </span>
            )}
            {primary.genres.slice(0, 3).map((g) => (
              <span key={g.slug} className="text-xs text-gray-300 bg-gray-800/80 px-2 py-0.5 rounded">
                {g.name}
              </span>
            ))}
          </div>

          {/* Synopsis preview */}
          {primary.synopsisShort && (
            <p className="text-gray-300 text-sm leading-relaxed mb-5 line-clamp-2 md:line-clamp-3 max-w-lg">
              {primary.synopsisShort}
            </p>
          )}

          {/* CTA Buttons */}
          <div className="flex items-center gap-3">
            <Link
              href={href}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-gray-900 font-semibold text-sm hover:bg-gray-100 transition-colors"
            >
              <span>▶</span>
              Tonton Sekarang
            </Link>
            <Link
              href={href}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-800/80 text-white font-semibold text-sm border border-gray-700 hover:bg-gray-700 transition-colors"
            >
              Detail
            </Link>
          </div>
        </div>
      </div>

      {/* Thumbnail list — other featured anime */}
      {featuredAnime.length > 1 && (
        <div className="absolute bottom-4 right-4 hidden md:flex gap-2">
          {featuredAnime.slice(1, 5).map((anime, i) => {
            const t = anime.title.english || anime.title.romaji;
            return (
              <Link
                key={anime.id}
                href={`/anime/${anime.slug}`}
                className="group relative w-16 aspect-[2/3] rounded-lg overflow-hidden border border-gray-700 hover:border-white transition-colors opacity-70 hover:opacity-100"
                title={t}
                prefetch={false}
              >
                {anime.images.poster && (
                  <Image
                    src={anime.images.poster}
                    alt={`${t} thumbnail`}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                )}
                <div className="absolute inset-0 bg-gray-900/40 group-hover:bg-transparent transition-colors" />
                <span className="absolute bottom-0.5 left-0.5 text-[8px] text-white font-bold bg-black/50 px-0.5 rounded">
                  #{i + 2}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
