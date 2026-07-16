import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getHomeMetadata } from '@/lib/seo';
import { buildItemListSchema } from '@/lib/schema';
import { getTrending, getRecentEpisodes } from '@/lib/api';
import { AnimeGrid } from '@/components/anime/anime-grid';
import { HeroSection } from '@/components/home/hero-section';
import { SectionHeader } from '@/components/ui/section-header';
import { AnimeGridSkeleton } from '@/components/anime/anime-grid-skeleton';
import { AdSlot } from '@/components/ads/ad-slot';

// ISR: revalidate homepage every 10 minutes
export const revalidate = 600;

export function generateMetadata(): Metadata {
  return getHomeMetadata();
}

export default async function HomePage() {
  // Fetch both sections in parallel
  const [trending, recent] = await Promise.allSettled([
    getTrending(1),
    getRecentEpisodes(1),
  ]);

  const trendingAnime = trending.status === 'fulfilled' ? trending.value : [];
  const recentAnime = recent.status === 'fulfilled' ? recent.value : [];

  // JSON-LD: ItemList for trending section
  const trendingSchema = buildItemListSchema(
    trendingAnime,
    'Anime Trending Sekarang',
    '/',
  );

  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(trendingSchema) }}
      />

      {/* Hero — top 5 trending anime as featured */}
      {trendingAnime.length > 0 && (
        <HeroSection featuredAnime={trendingAnime.slice(0, 5)} />
      )}

      <div className="container mx-auto px-4 py-8 space-y-12">

        {/* Ad Slot — above the fold, after hero, non-intrusive */}
        <AdSlot placement="home-top" className="my-4" />

        {/* Trending Section */}
        <section aria-labelledby="trending-heading">
          <SectionHeader
            id="trending-heading"
            title="🔥 Trending Sekarang"
            href="/top?filter=airing"
            linkText="Lihat Semua"
          />
          <Suspense fallback={<AnimeGridSkeleton count={12} />}>
            <AnimeGrid anime={trendingAnime} />
          </Suspense>
        </section>

        {/* Ad Slot — between sections */}
        <AdSlot placement="home-mid" className="my-2" />

        {/* Recent Episodes Section */}
        <section aria-labelledby="recent-heading">
          <SectionHeader
            id="recent-heading"
            title="🆕 Episode Terbaru"
            href="/schedule"
            linkText="Jadwal Lengkap"
          />
          <Suspense fallback={<AnimeGridSkeleton count={12} />}>
            <AnimeGrid anime={recentAnime} showEpisode />
          </Suspense>
        </section>

        {/* Internal linking section — genre hubs */}
        <section aria-labelledby="genre-nav-heading" className="py-4">
          <SectionHeader id="genre-nav-heading" title="Browse by Genre" />
          <GenreNavigationGrid />
        </section>

        {/* SEO content block — editorial context */}
        <section className="prose prose-invert max-w-none py-4">
          <h2 className="text-xl font-semibold text-gray-100">
            Nonton Anime Sub Indo di {process.env.NEXT_PUBLIC_SITE_NAME || 'AniStream'}
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            Temukan ribuan judul anime dengan subtitle Indonesia berkualitas tinggi.
            Dari anime action, romance, fantasy, hingga slice of life — semua tersedia lengkap
            dan gratis. Update otomatis setiap hari mengikuti jadwal tayang Jepang.
          </p>
          <p className="text-gray-400 text-sm leading-relaxed">
            Nikmati pengalaman menonton tanpa gangguan: tampilan bersih, loading cepat,
            pilihan server multiple, dan kompatibel di semua perangkat.
          </p>
        </section>

      </div>
    </>
  );
}

// ─── Genre Navigation Grid ────────────────────────────────

function GenreNavigationGrid() {
  const popularGenres = [
    { name: 'Action', slug: 'action', emoji: '⚔️' },
    { name: 'Romance', slug: 'romance', emoji: '💕' },
    { name: 'Comedy', slug: 'comedy', emoji: '😂' },
    { name: 'Fantasy', slug: 'fantasy', emoji: '🔮' },
    { name: 'Supernatural', slug: 'supernatural', emoji: '👻' },
    { name: 'Sci-Fi', slug: 'sci-fi', emoji: '🚀' },
    { name: 'Drama', slug: 'drama', emoji: '🎭' },
    { name: 'Sports', slug: 'sports', emoji: '⚽' },
    { name: 'Horror', slug: 'horror', emoji: '😱' },
    { name: 'Mystery', slug: 'mystery', emoji: '🔍' },
    { name: 'Slice of Life', slug: 'slice-of-life', emoji: '🌸' },
    { name: 'Mecha', slug: 'mecha', emoji: '🤖' },
  ];

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
      {popularGenres.map((genre) => (
        <a
          key={genre.slug}
          href={`/genre/${genre.slug}`}
          className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-600 transition-all duration-200 text-center group"
        >
          <span className="text-2xl">{genre.emoji}</span>
          <span className="text-xs text-gray-400 group-hover:text-white transition-colors font-medium">
            {genre.name}
          </span>
        </a>
      ))}
    </div>
  );
}
