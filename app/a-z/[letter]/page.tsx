import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAZMetadata } from '@/lib/seo';
import { buildCollectionPageSchema, buildBreadcrumbSchema } from '@/lib/schema';
import { getAnimeByLetter, AZ_LETTERS } from '@/lib/api';
import { AnimeGrid } from '@/components/anime/anime-grid';

// ISR: 24 hours — A-Z lists are very stable
export const revalidate = 86400;

export function generateStaticParams() {
  return [...AZ_LETTERS.map((l) => ({ letter: l.toLowerCase() })), { letter: '0-9' }];
}

type Params = { params: Promise<{ letter: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { letter } = await params;
  return getAZMetadata(letter);
}

export default async function AZPage({ params }: Params) {
  const { letter } = await params;

  const isValid = AZ_LETTERS.some((l) => l.toLowerCase() === letter) || letter === '0-9';
  if (!isValid) notFound();

  const displayLetter = letter.toUpperCase();
  const { results } = await getAnimeByLetter(letter);

  const breadcrumbs = [
    { label: 'Daftar A-Z', href: '/a-z/a' },
    { label: `Anime ${displayLetter}`, href: `/a-z/${letter}` },
  ];

  const collectionSchema = buildCollectionPageSchema(
    `Daftar Anime ${displayLetter} Sub Indo`,
    `Semua anime Sub Indo berawalan ${displayLetter}`,
    `/a-z/${letter}`,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([collectionSchema, buildBreadcrumbSchema(breadcrumbs)]),
        }}
      />

      <div className="container mx-auto px-4 py-8">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-400">
          <ol className="flex items-center gap-1.5">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li className="text-gray-600">/</li>
            <li><Link href="/a-z/a" className="hover:text-white">A-Z</Link></li>
            <li className="text-gray-600">/</li>
            <li className="text-gray-200">{displayLetter}</li>
          </ol>
        </nav>

        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Daftar Anime {displayLetter} Sub Indo
          </h1>
          <p className="text-gray-400 text-sm">
            {results.length} anime berawalan {displayLetter}
          </p>
        </div>

        {/* A-Z letter grid */}
        <div className="flex flex-wrap gap-1.5 mb-8">
          {[...AZ_LETTERS.map((l) => l.toLowerCase()), '0-9'].map((l) => (
            <Link
              key={l}
              href={`/a-z/${l}`}
              className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                l === letter
                  ? 'bg-primary text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
              title={`Anime ${l.toUpperCase()}`}
            >
              {l.toUpperCase()}
            </Link>
          ))}
        </div>

        {/* Results */}
        {results.length > 0 ? (
          <AnimeGrid anime={results} />
        ) : (
          <p className="text-gray-500 text-center py-20">
            Tidak ada anime yang dimulai dengan huruf {displayLetter}.
          </p>
        )}
      </div>
    </>
  );
}
