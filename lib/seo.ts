import type { NormalizedAnime, BreadcrumbItem, AnimeSeason } from '@anistream/types';

// ──────────────────────────────────────────────────────────
// SEO Metadata Generator
//
// Provides generateMetadata-compatible objects for all page
// types. Each function returns a Next.js Metadata object
// with title, description, canonical, OG, Twitter Card.
//
// IMPORTANT: Never return generic/duplicate titles.
// Every page must have 100% unique title + description.
// ──────────────────────────────────────────────────────────

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'AniStream';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com';

// Default OG image — used as fallback when anime has no banner
const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-default.jpg`;

// ─── Base Metadata ────────────────────────────────────────

export function getBaseMetadata() {
  return {
    metadataBase: new URL(SITE_URL),
    // Enable large image previews for Google Discover
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large' as const,
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    // Twitter Card base
    twitter: {
      card: 'summary_large_image' as const,
      site: '@anistream', // Change to your Twitter handle
    },
    // Verification tags
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
    },
  };
}

// ─── Homepage Metadata ────────────────────────────────────

export function getHomeMetadata() {
  return {
    title: `Nonton Anime Sub Indo Gratis — ${SITE_NAME}`,
    description: `Saksikan anime favorit kamu dalam bahasa Indonesia. Update terbaru setiap hari — trending, ongoing, jadwal rilis, dan koleksi lengkap anime Sub Indo di ${SITE_NAME}.`,
    alternates: {
      canonical: SITE_URL,
    },
    openGraph: {
      type: 'website' as const,
      url: SITE_URL,
      title: `Nonton Anime Sub Indo Gratis — ${SITE_NAME}`,
      description: `Streaming anime Sub Indo berkualitas tinggi. Koleksi lengkap, update setiap hari.`,
      siteName: SITE_NAME,
      images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
    },
  };
}

// ─── Anime Detail Metadata ────────────────────────────────

export function getAnimeDetailMetadata(anime: NormalizedAnime) {
  const title = anime.title.english || anime.title.romaji;
  const year = anime.year ? ` (${anime.year})` : '';
  const type = anime.type === 'Movie' ? 'Movie' : 'Series';
  const genreText = anime.genres.slice(0, 3).map((g: { name: string; slug: string }) => g.name).join(', ');

  const metaTitle = `Nonton ${title}${year} Sub Indo — ${type} ${genreText} | ${SITE_NAME}`;
  const metaDesc = anime.synopsisShort
    ? `${anime.synopsisShort} Tonton ${title} Sub Indo lengkap di ${SITE_NAME}.`
    : `Nonton ${title} Sub Indo. ${type} anime ${genreText} dari tahun ${anime.year || 'Jepang'}. Streaming gratis di ${SITE_NAME}.`;

  const canonicalUrl = `${SITE_URL}/anime/${anime.slug}`;
  const ogImage = anime.images.banner || anime.images.poster || DEFAULT_OG_IMAGE;

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'video.tv_show' as const,
      url: canonicalUrl,
      title: metaTitle,
      description: metaDesc,
      siteName: SITE_NAME,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${title} — Anime ${type}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title: metaTitle,
      description: metaDesc,
      images: [ogImage],
    },
  };
}

// ─── Episode Metadata ─────────────────────────────────────

export function getEpisodeMetadata(
  anime: NormalizedAnime,
  episodeNumber: number,
  episodeTitle?: string,
) {
  const animeTitle = anime.title.english || anime.title.romaji;
  const epTitle = episodeTitle ? ` — ${episodeTitle}` : '';
  const metaTitle = `Nonton ${animeTitle} Episode ${episodeNumber}${epTitle} Sub Indo | ${SITE_NAME}`;
  const metaDesc = `Streaming ${animeTitle} Episode ${episodeNumber} subtitle Indonesia gratis di ${SITE_NAME}. ${anime.synopsisShort || ''}`.slice(0, 155);

  const canonicalUrl = `${SITE_URL}/anime/${anime.slug}/episode/${episodeNumber}`;
  const ogImage = anime.images.banner || anime.images.poster || DEFAULT_OG_IMAGE;

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'video.episode' as const,
      url: canonicalUrl,
      title: metaTitle,
      description: metaDesc,
      siteName: SITE_NAME,
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title: metaTitle,
      description: metaDesc,
      images: [ogImage],
    },
  };
}

// ─── Genre Metadata ───────────────────────────────────────

export function getGenreMetadata(genreName: string, genreSlug: string, page = 1) {
  const pageText = page > 1 ? ` — Halaman ${page}` : '';
  const metaTitle = `Anime ${genreName} Terbaik${pageText} — Daftar Lengkap Sub Indo | ${SITE_NAME}`;
  const metaDesc = `Kumpulan anime genre ${genreName} terbaik dengan subtitle Indonesia. Temukan rekomendasi anime ${genreName} lengkap di ${SITE_NAME}.`;

  const canonicalBase = `${SITE_URL}/genre/${genreSlug}`;
  const canonicalUrl = page > 1 ? `${canonicalBase}/page/${page}` : canonicalBase;
  // Canonical for page > 1 points to the page itself, NOT page 1
  // (each page is a unique, indexable page)

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website' as const,
      url: canonicalUrl,
      title: metaTitle,
      description: metaDesc,
      siteName: SITE_NAME,
    },
    // Genre list pages: indexable except high page numbers
    robots: page > 10 ? { index: false } : undefined,
  };
}

// ─── Year Metadata ────────────────────────────────────────

export function getYearMetadata(year: number, page = 1) {
  const pageText = page > 1 ? ` — Halaman ${page}` : '';
  const metaTitle = `Anime ${year} Sub Indo${pageText} — Daftar Terlengkap | ${SITE_NAME}`;
  const metaDesc = `Semua anime yang tayang pada tahun ${year} dengan subtitle Indonesia. Koleksi lengkap anime ${year} di ${SITE_NAME}.`;
  const canonicalUrl = page > 1
    ? `${SITE_URL}/year/${year}/page/${page}`
    : `${SITE_URL}/year/${year}`;

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'website' as const,
      url: canonicalUrl,
      title: metaTitle,
      description: metaDesc,
      siteName: SITE_NAME,
    },
  };
}

// ─── Season Metadata ──────────────────────────────────────

export function getSeasonMetadata(year: number, season: AnimeSeason) {
  const seasonNames: Record<AnimeSeason, string> = {
    winter: 'Winter (Januari)',
    spring: 'Spring (April)',
    summer: 'Summer (Juli)',
    fall: 'Fall (Oktober)',
  };
  const seasonId = seasonNames[season];
  const metaTitle = `Anime ${seasonId} ${year} Sub Indo — Simulcast Terlengkap | ${SITE_NAME}`;
  const metaDesc = `Daftar anime musim ${season} ${year} yang tayang dengan subtitle Indonesia. Ikuti simulcast terbaru musim ini di ${SITE_NAME}.`;
  const canonicalUrl = `${SITE_URL}/season/${year}/${season}`;

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'website' as const,
      url: canonicalUrl,
      title: metaTitle,
      description: metaDesc,
      siteName: SITE_NAME,
    },
  };
}

// ─── Studio Metadata ──────────────────────────────────────

export function getStudioMetadata(studioName: string, studioSlug: string) {
  const metaTitle = `Anime Studio ${studioName} — Koleksi Lengkap Sub Indo | ${SITE_NAME}`;
  const metaDesc = `Semua karya anime dari studio ${studioName} dengan subtitle Indonesia. Temukan anime terbaik produksi ${studioName} di ${SITE_NAME}.`;
  const canonicalUrl = `${SITE_URL}/studio/${studioSlug}`;

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'website' as const,
      url: canonicalUrl,
      title: metaTitle,
      description: metaDesc,
      siteName: SITE_NAME,
    },
  };
}

// ─── Schedule Metadata ────────────────────────────────────

export function getScheduleMetadata() {
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long' });
  return {
    title: `Jadwal Tayang Anime Minggu Ini — Update ${today} | ${SITE_NAME}`,
    description: `Jadwal lengkap anime yang sedang tayang minggu ini dengan subtitle Indonesia. Lihat jadwal harian, episode terbaru, dan anime apa yang rilis hari ini.`,
    alternates: { canonical: `${SITE_URL}/schedule` },
    openGraph: {
      type: 'website' as const,
      url: `${SITE_URL}/schedule`,
      title: `Jadwal Tayang Anime — ${SITE_NAME}`,
      description: 'Jadwal lengkap anime Sub Indo yang sedang tayang minggu ini.',
      siteName: SITE_NAME,
    },
  };
}

// ─── Top List Metadata ────────────────────────────────────

export function getTopListMetadata(filter: string) {
  const filterNames: Record<string, string> = {
    airing: 'Sedang Tayang',
    upcoming: 'Akan Datang',
    bypopularity: 'Paling Populer',
    favorite: 'Paling Favorit',
    all: 'Sepanjang Masa',
  };
  const filterName = filterNames[filter] || filter;
  const metaTitle = `Top Anime ${filterName} Terbaik — Ranking MAL | ${SITE_NAME}`;
  const metaDesc = `Daftar anime terbaik kategori "${filterName}" berdasarkan rating MyAnimeList. Temukan anime top pilihan jutaan penonton di ${SITE_NAME}.`;

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: { canonical: `${SITE_URL}/top?filter=${filter}` },
  };
}

// ─── Search Metadata ──────────────────────────────────────

export function getSearchMetadata(query?: string) {
  const queryText = query ? ` "${query}"` : '';
  return {
    title: `Cari Anime${queryText} — ${SITE_NAME}`,
    description: `Cari anime Sub Indo favoritmu di ${SITE_NAME}. Ribuan judul tersedia.`,
    // Search result pages are NOT indexed to prevent duplicate content
    robots: { index: false, follow: true },
    alternates: { canonical: `${SITE_URL}/search` },
  };
}

// ─── A-Z List Metadata ────────────────────────────────────

export function getAZMetadata(letter: string) {
  const isNumber = letter === '0-9';
  const letterText = isNumber ? 'angka (0-9)' : `huruf ${letter.toUpperCase()}`;
  return {
    title: `Daftar Anime ${letter.toUpperCase()} — A-Z List Sub Indo | ${SITE_NAME}`,
    description: `Semua anime Sub Indo yang dimulai dengan ${letterText}. Temukan judulmu di daftar anime A-Z lengkap ${SITE_NAME}.`,
    alternates: { canonical: `${SITE_URL}/a-z/${letter.toLowerCase()}` },
  };
}

// ─── Breadcrumb Helper ────────────────────────────────────

export function buildBreadcrumbs(items: BreadcrumbItem[]): BreadcrumbItem[] {
  return [{ label: 'Home', href: '/' }, ...items.map((item: BreadcrumbItem) => ({ label: item.label, href: item.href }))];
}

export const SITE_CONFIG = {
  name: SITE_NAME,
  url: SITE_URL,
  defaultOgImage: DEFAULT_OG_IMAGE,
  description: `Platform streaming anime Sub Indo terlengkap. Ribuan judul, update setiap hari.`,
  twitterHandle: '@anistream',
};
