import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getYearMetadata } from '@/lib/seo';
import { buildCollectionPageSchema, buildBreadcrumbSchema } from '@/lib/schema';
import { getAnimeByYear } from '@/lib/api';
import { getRecentYears } from '@/lib/utils';
import { AnimeGrid } from '@/components/anime/anime-grid';

// ISR: 24 hours — past years are stable, current year updates daily
export const revalidate = 86400;

export function generateStaticParams() {
  return getRecentYears().map((year) => ({ year: String(year) }));
}

type Params = { params: Promise<{ year: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const { year } = await params;
  const { page } = await searchParams;
  return getYearMetadata(parseInt(year), parseInt(page || '1'));
}

export default async function YearPage({ params, searchParams }: Params) {
  const { year: yearStr } = await params;
  const { page: pageStr } = await searchParams;
  const year = parseInt(yearStr);
  const page = Math.max(1, parseInt(pageStr || '1'));

  // Validate year range
  const currentYear = new Date().getFullYear();
  if (isNaN(year) || year < 1960 || year > currentYear + 1) notFound();

  const { results, hasNextPage } = await getAnimeByYear(year, page);

  const breadcrumbs = [
    { label: 'Top Anime', href: '/top' },
    { label: `Anime ${year}`, href: `/year/${year}` },
  ];

  const collectionSchema = buildCollectionPageSchema(
    `Anime ${year} Sub Indo`,
    `Daftar lengkap anime tahun ${year} dengan subtitle Indonesia`,
    `/year/${year}`,
  );
  const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbs);

  // Year navigation — 3 years before and after
  const nearbyYears = Array.from({ length: 7 }, (_, i) => year - 3 + i).filter(
    (y) => y >= 1990 && y <= currentYear + 1,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([collectionSchema, breadcrumbSchema]) }}
      />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-400">
          <ol className="flex items-center gap-1.5 flex-wrap">
            <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
            <li className="text-gray-600">/</li>
            <li><Link href="/top" className="hover:text-white transition-colors">Top Anime</Link></li>
            <li className="text-gray-600">/</li>
            <li className="text-gray-200">Anime {year}</li>
          </ol>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Anime {year} Sub Indo
          </h1>
          <p className="text-gray-400 text-sm">
            Koleksi anime yang tayang pada tahun {year} dengan subtitle Indonesia.
            {page > 1 && ` Halaman ${page}.`}
          </p>
        </div>

        {/* Year navigation */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8">
          {nearbyYears.map((y) => (
            <Link
              key={y}
              href={`/year/${y}`}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                y === year
                  ? 'bg-primary text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              {y}
            </Link>
          ))}
        </div>

        {/* Results */}
        {results.length > 0 ? (
          <AnimeGrid anime={results} />
        ) : (
          <div className="text-center py-20 text-gray-500">
            <p>Tidak ada anime untuk tahun {year}.</p>
          </div>
        )}

        {/* Pagination */}
        {(page > 1 || hasNextPage) && (
          <nav aria-label="Pagination" className="flex items-center justify-center gap-3 mt-10">
            {page > 1 && (
              <Link
                href={page === 2 ? `/year/${year}` : `/year/${year}?page=${page - 1}`}
                className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors text-sm"
              >
                ← Sebelumnya
              </Link>
            )}
            <span className="text-sm text-gray-500">Halaman {page}</span>
            {hasNextPage && (
              <Link
                href={`/year/${year}?page=${page + 1}`}
                className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors text-sm"
              >
                Selanjutnya →
              </Link>
            )}
          </nav>
        )}

        {/* SEO content */}
        <section className="mt-12 prose prose-invert max-w-none">
          <h2 className="text-lg font-semibold text-gray-200">Tentang Anime Tahun {year}</h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            Temukan semua anime yang pertama kali tayang pada tahun {year}. Daftar ini mencakup
            serial TV, film, OVA, dan ONA yang diproduksi studio Jepang, semuanya tersedia dengan
            subtitle Indonesia di {process.env.NEXT_PUBLIC_SITE_NAME || 'AniStream'}.
          </p>
        </section>

        {/* More years links */}
        <section className="mt-8">
          <h2 className="text-base font-semibold text-gray-300 mb-3">Tahun Lainnya</h2>
          <div className="flex flex-wrap gap-2">
            {getRecentYears().filter((y) => y !== year).slice(0, 10).map((y) => (
              <Link
                key={y}
                href={`/year/${y}`}
                className="text-sm px-3 py-1.5 rounded-full bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
              >
                {y}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
