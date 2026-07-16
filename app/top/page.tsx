import type { Metadata } from 'next';
import Link from 'next/link';
import { getTopListMetadata } from '@/lib/seo';
import { buildItemListSchema } from '@/lib/schema';
import { getTopAnime } from '@/lib/api';
import { AnimeGrid } from '@/components/anime/anime-grid';
import Image from 'next/image';
import { formatScore } from '@/lib/utils';

// ISR: 6 hours
export const revalidate = 21600;

const FILTER_OPTIONS = [
  { value: 'airing', label: 'Sedang Tayang' },
  { value: 'upcoming', label: 'Akan Datang' },
  { value: 'bypopularity', label: 'Paling Populer' },
  { value: 'favorite', label: 'Paling Favorit' },
] as const;

type Filter = 'airing' | 'upcoming' | 'bypopularity' | 'favorite';

type Params = { searchParams: Promise<{ filter?: string; page?: string }> };

export async function generateMetadata({ searchParams }: Params): Promise<Metadata> {
  const { filter = 'airing' } = await searchParams;
  return getTopListMetadata(filter);
}

export default async function TopAnimePage({ searchParams }: Params) {
  const { filter = 'airing', page: pageStr = '1' } = await searchParams;
  const page = Math.max(1, parseInt(pageStr));

  const validFilter = FILTER_OPTIONS.find((f) => f.value === filter)?.value ?? 'airing';

  const topAnime = await getTopAnime(validFilter as Filter, page);

  const itemListSchema = buildItemListSchema(
    topAnime,
    `Top Anime ${FILTER_OPTIONS.find((f) => f.value === validFilter)?.label}`,
    '/top',
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Top Anime</h1>
          <p className="text-gray-400 text-sm">Berdasarkan rating dan popularitas MyAnimeList</p>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap mb-8">
          {FILTER_OPTIONS.map((opt) => (
            <Link
              key={opt.value}
              href={`/top?filter=${opt.value}`}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                validFilter === opt.value
                  ? 'bg-primary text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              {opt.label}
            </Link>
          ))}
        </div>

        {/* Top list with rank numbers */}
        {topAnime.length > 0 ? (
          <div className="space-y-3">
            {topAnime.map((anime, index) => {
              const rank = (page - 1) * 25 + index + 1;
              const title = anime.title.english || anime.title.romaji;
              return (
                <Link
                  key={anime.id}
                  href={`/anime/${anime.slug}`}
                  className="flex items-center gap-4 p-3 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-600 hover:bg-gray-800/50 transition-all duration-200 group"
                  prefetch={false}
                >
                  {/* Rank */}
                  <span className={`text-2xl font-black w-10 text-center shrink-0 ${rank <= 3 ? 'text-yellow-400' : 'text-gray-600'}`}>
                    {rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : rank}
                  </span>

                  {/* Poster */}
                  <div className="relative w-12 aspect-[2/3] rounded-lg overflow-hidden bg-gray-800 shrink-0">
                    {anime.images.poster && (
                      <Image
                        src={anime.images.poster}
                        alt={title}
                        fill
                        className="object-cover"
                        sizes="48px"
                        loading="lazy"
                      />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-gray-200 group-hover:text-white transition-colors truncate">
                      {title}
                    </h2>
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      <span className="text-xs text-gray-500">{anime.type}</span>
                      {anime.episodes.total && (
                        <span className="text-xs text-gray-500">{anime.episodes.total} eps</span>
                      )}
                      {anime.year && (
                        <span className="text-xs text-gray-500">{anime.year}</span>
                      )}
                      <div className="flex gap-1 flex-wrap">
                        {anime.genres.slice(0, 2).map((g) => (
                          <span key={g.slug} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-500">
                            {g.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Score */}
                  {anime.score && (
                    <div className="shrink-0 text-right">
                      <span className="text-yellow-400 font-bold">★ {formatScore(anime.score)}</span>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-16">Data tidak tersedia.</p>
        )}
      </div>
    </>
  );
}
