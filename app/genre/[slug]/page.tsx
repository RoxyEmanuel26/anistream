import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getGenreMetadata } from '@/lib/seo';
import { buildCollectionPageSchema, buildBreadcrumbSchema, buildItemListSchema, buildFAQSchema, generateGenreFAQs } from '@/lib/schema';
import { getGenreAnime, KNOWN_GENRES, genreNameToSlug, genreSlugToName } from '@/lib/api';
import { AnimeGrid } from '@/components/anime/anime-grid';
import { AnimeGridSkeleton } from '@/components/anime/anime-grid-skeleton';
import { AdSlot } from '@/components/ads/ad-slot';

// ISR: 12 hours for genre pages
export const revalidate = 43200;

export function generateStaticParams() {
  return KNOWN_GENRES.map((genre) => ({ slug: genreNameToSlug(genre) }));
}

type Params = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { page } = await searchParams;
  const genreName = genreSlugToName(slug);
  return getGenreMetadata(genreName, slug, parseInt(page || '1'));
}

export default async function GenrePage({ params, searchParams }: Params) {
  const { slug } = await params;
  const { page: pageStr } = await searchParams;
  const page = Math.max(1, parseInt(pageStr || '1'));

  const genreName = genreSlugToName(slug);

  // Validate genre exists
  const isValidGenre = KNOWN_GENRES.some(
    (g) => genreNameToSlug(g) === slug || g.toLowerCase() === genreName.toLowerCase(),
  );
  if (!isValidGenre) notFound();

  const { results, hasNextPage } = await getGenreAnime(slug, page);

  const breadcrumbs = [
    { label: 'Genre', href: '/genre/action' },
    { label: genreName, href: `/genre/${slug}` },
  ];

  const collectionSchema = buildCollectionPageSchema(
    `Anime ${genreName} Sub Indo`,
    `Kumpulan anime genre ${genreName} terbaik dengan subtitle Indonesia`,
    `/genre/${slug}`,
  );
  const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbs);
  const itemListSchema = results.length > 0 ? buildItemListSchema(results, `Anime ${genreName}`, `/genre/${slug}`) : null;
  const faqSchema = buildFAQSchema(generateGenreFAQs(genreName));

  const schemas = [collectionSchema, breadcrumbSchema, faqSchema, ...(itemListSchema ? [itemListSchema] : [])];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
      />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-1.5 text-sm text-gray-400 flex-wrap">
            <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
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
            Anime {genreName} Sub Indo
          </h1>
          <p className="text-gray-400 text-sm">
            Koleksi anime genre {genreName} terbaik dengan subtitle Indonesia.
            {page > 1 && ` Halaman ${page}.`}
          </p>
        </div>

        {/* Ad slot */}
        <AdSlot placement="genre-mid" className="mb-6" />

        {/* Anime Grid */}
        <Suspense fallback={<AnimeGridSkeleton count={20} />}>
          {results.length > 0 ? (
            <AnimeGrid anime={results} />
          ) : (
            <div className="text-center py-20 text-gray-500">
              <p>Anime genre {genreName} tidak ditemukan.</p>
              <Link href="/" className="text-primary mt-2 inline-block hover:underline">
                Kembali ke Beranda
              </Link>
            </div>
          )}
        </Suspense>

        {/* Pagination */}
        {(page > 1 || hasNextPage) && (
          <nav aria-label="Pagination" className="flex items-center justify-center gap-3 mt-10">
            {page > 1 && (
              <Link
                href={page === 2 ? `/genre/${slug}` : `/genre/${slug}/page/${page - 1}`}
                className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors text-sm"
              >
                ← Sebelumnya
              </Link>
            )}
            <span className="text-sm text-gray-500">Halaman {page}</span>
            {hasNextPage && (
              <Link
                href={`/genre/${slug}/page/${page + 1}`}
                className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors text-sm"
              >
                Selanjutnya →
              </Link>
            )}
          </nav>
        )}

        {/* FAQ Section */}
        <section aria-labelledby="genre-faq" className="mt-12">
          <h2 id="genre-faq" className="text-lg font-semibold text-white mb-4">Pertanyaan Umum</h2>
          <div className="space-y-3">
            {generateGenreFAQs(genreName).map((faq, i) => (
              <details key={i} className="rounded-lg bg-gray-900 border border-gray-800 overflow-hidden">
                <summary className="px-4 py-3 cursor-pointer text-sm font-medium text-gray-200 hover:text-white transition-colors list-none flex items-center justify-between">
                  {faq.question}
                  <span className="text-gray-500">▼</span>
                </summary>
                <p className="px-4 pb-3 text-sm text-gray-400">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related genres internal linking */}
        <section className="mt-8">
          <h2 className="text-base font-semibold text-gray-300 mb-3">Genre Lainnya</h2>
          <div className="flex flex-wrap gap-2">
            {KNOWN_GENRES.filter((g) => genreNameToSlug(g) !== slug).slice(0, 12).map((genre) => (
              <Link
                key={genre}
                href={`/genre/${genreNameToSlug(genre)}`}
                className="text-xs px-3 py-1.5 rounded-full bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
              >
                {genre}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
