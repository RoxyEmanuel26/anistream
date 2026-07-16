import type { Metadata } from 'next';
import Link from 'next/link';
import { getSearchMetadata } from '@/lib/seo';
import { searchAnime } from '@/lib/api';
import { AnimeGrid } from '@/components/anime/anime-grid';

// Search pages are NEVER cached - always fresh
export const revalidate = 0;

type Params = { searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ searchParams }: Params): Promise<Metadata> {
  const { q } = await searchParams;
  return getSearchMetadata(q);
}

export default async function SearchPage({ searchParams }: Params) {
  const { q } = await searchParams;
  const query = q?.trim() || '';

  const results = query.length >= 2 ? (await searchAnime(query)).results : [];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Search form */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-4">Cari Anime</h1>
        <form action="/search" method="get" role="search" className="max-w-xl">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Cari judul anime..."
              aria-label="Cari anime"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-11 pr-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary transition-colors"
              autoFocus
            />
          </div>
        </form>
      </div>

      {/* Results */}
      {query ? (
        <div>
          <p className="text-gray-400 text-sm mb-4">
            {results.length > 0
              ? `${results.length} hasil untuk "${query}"`
              : `Tidak ada hasil untuk "${query}"`}
          </p>
          {results.length > 0 && <AnimeGrid anime={results} />}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg mb-2">Ketik judul anime yang ingin kamu cari</p>
          <p className="text-sm">Minimal 2 karakter</p>
        </div>
      )}

      {/* Popular genres as discovery fallback */}
      <div className="mt-12">
        <h2 className="text-base font-semibold text-gray-300 mb-3">Jelajahi Genre</h2>
        <div className="flex flex-wrap gap-2">
          {['Action', 'Romance', 'Comedy', 'Fantasy', 'Horror', 'Sports'].map((genre) => (
            <Link
              key={genre}
              href={`/genre/${genre.toLowerCase()}`}
              className="text-sm px-4 py-1.5 rounded-full bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
            >
              {genre}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
