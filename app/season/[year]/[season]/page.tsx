import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSeasonMetadata } from '@/lib/seo';
import { buildCollectionPageSchema, buildBreadcrumbSchema } from '@/lib/schema';
import { getSeasonalAnime } from '@/lib/api';
import { AnimeGrid } from '@/components/anime/anime-grid';
import type { AnimeSeason } from '@anistream/types';
import { getSeasonLabel, getRecentYears } from '@/lib/utils';

// ISR: 12 hours for recent season, 7 days for past
export const revalidate = 43200;

const VALID_SEASONS: AnimeSeason[] = ['winter', 'spring', 'summer', 'fall'];

export function generateStaticParams() {
  const years = getRecentYears().slice(0, 3);
  return years.flatMap((year) =>
    VALID_SEASONS.map((season) => ({ year: String(year), season })),
  );
}

type Params = { params: Promise<{ year: string; season: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { year, season } = await params;
  return getSeasonMetadata(parseInt(year), season as AnimeSeason);
}

export default async function SeasonPage({ params }: Params) {
  const { year: yearStr, season } = await params;
  const year = parseInt(yearStr);

  if (isNaN(year) || !VALID_SEASONS.includes(season as AnimeSeason)) notFound();

  const anime = await getSeasonalAnime(year, season as AnimeSeason);

  const seasonName = getSeasonLabel(season);
  const breadcrumbs = [
    { label: 'Top Anime', href: '/top' },
    { label: `Anime ${year}`, href: `/year/${year}` },
    { label: `${seasonName} ${year}`, href: `/season/${year}/${season}` },
  ];

  const collectionSchema = buildCollectionPageSchema(
    `Anime ${seasonName} ${year} Sub Indo`,
    `Daftar anime musim ${seasonName} tahun ${year} dengan subtitle Indonesia`,
    `/season/${year}/${season}`,
  );

  const seasonLabels: Record<string, string> = {
    winter: 'Januari – Maret',
    spring: 'April – Juni',
    summer: 'Juli – September',
    fall: 'Oktober – Desember',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([collectionSchema, buildBreadcrumbSchema(breadcrumbs)]),
        }}
      />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-400">
          <ol className="flex items-center gap-1.5 flex-wrap">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            {breadcrumbs.map((crumb, i) => (
              <li key={crumb.href} className="flex items-center gap-1.5">
                <span className="text-gray-600">/</span>
                {i === breadcrumbs.length - 1 ? (
                  <span className="text-gray-200">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-white transition-colors">{crumb.label}</Link>
                )}
              </li>
            ))}
          </ol>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Anime {seasonName} {year} Sub Indo
          </h1>
          <p className="text-gray-400 text-sm">
            {seasonLabels[season]} {year} — {anime.length} anime tersedia dengan subtitle Indonesia.
          </p>
        </div>

        {/* Season selector */}
        <div className="flex gap-2 flex-wrap mb-8">
          {VALID_SEASONS.map((s) => (
            <Link
              key={s}
              href={`/season/${year}/${s}`}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                s === season
                  ? 'bg-primary text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              {getSeasonLabel(s)}
            </Link>
          ))}
        </div>

        {/* Anime grid */}
        {anime.length > 0 ? (
          <AnimeGrid anime={anime} />
        ) : (
          <div className="text-center py-20 text-gray-500">
            <p>Tidak ada anime untuk musim {seasonName} {year}.</p>
          </div>
        )}

        {/* Cross-season navigation */}
        <section className="mt-12">
          <h2 className="text-base font-semibold text-gray-300 mb-3">Musim Lainnya</h2>
          <div className="flex flex-wrap gap-2">
            {getRecentYears().slice(0, 4).flatMap((y) =>
              VALID_SEASONS.map((s) => (
                <Link
                  key={`${y}-${s}`}
                  href={`/season/${y}/${s}`}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    y === year && s === season
                      ? 'border-primary text-primary'
                      : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white hover:border-gray-600'
                  }`}
                >
                  {getSeasonLabel(s)} {y}
                </Link>
              )),
            )}
          </div>
        </section>
      </div>
    </>
  );
}
