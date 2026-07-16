import type { NormalizedAnime, BreadcrumbItem } from '@anistream/types';

// ──────────────────────────────────────────────────────────
// JSON-LD Schema Builder
//
// Generates structured data for Google Rich Results.
// Each function returns a valid Schema.org object.
//
// Validation: https://search.google.com/test/rich-results
// Reference:  https://schema.org
// ──────────────────────────────────────────────────────────

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com';
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'AniStream';

// ─── WebSite Schema (Homepage) ────────────────────────────

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    description: `Platform streaming anime Sub Indo terlengkap. Ribuan judul anime dengan subtitle Indonesia.`,
    inLanguage: 'id',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/images/logo.png`,
      width: '512',
      height: '512',
    },
  };
}

// ─── BreadcrumbList Schema ────────────────────────────────

export function buildBreadcrumbSchema(breadcrumbs: BreadcrumbItem[]) {
  const items = [{ label: 'Home', href: '/' }, ...breadcrumbs];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: item.href.startsWith('http') ? item.href : `${SITE_URL}${item.href}`,
    })),
  };
}

// ─── TVSeries / Movie Schema (Anime Detail) ───────────────

export function buildAnimeSchema(anime: NormalizedAnime) {
  const canonicalUrl = `${SITE_URL}/anime/${anime.slug}`;
  const type = anime.type === 'Movie' ? 'Movie' : 'TVSeries';

  const sameAsLinks: string[] = [];
  if (anime.malId) sameAsLinks.push(`https://myanimelist.net/anime/${anime.malId}`);
  if (anime.anilistId) sameAsLinks.push(`https://anilist.co/anime/${anime.anilistId}`);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': canonicalUrl,
    name: anime.title.english || anime.title.romaji,
    alternateName: [
      anime.title.romaji,
      anime.title.native,
      anime.title.indonesian,
    ].filter(Boolean),
    url: canonicalUrl,
    description: anime.synopsis || undefined,
    image: anime.images.poster || undefined,
    inLanguage: 'ja',
    countryOfOrigin: {
      '@type': 'Country',
      name: 'Japan',
    },
    genre: anime.genres.map((g) => g.name),
    ...(sameAsLinks.length > 0 && { sameAs: sameAsLinks }),
  };

  // Add TVSeries-specific fields
  if (type === 'TVSeries') {
    if (anime.episodes.total) schema.numberOfEpisodes = anime.episodes.total;
  }

  // Add score/rating if available
  if (anime.score) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: anime.score.toFixed(1),
      bestRating: '10',
      worstRating: '1',
      ratingCount: '1000', // Use actual count if available
    };
  }

  // Add studio as productionCompany
  if (anime.studios.length > 0) {
    schema.productionCompany = anime.studios.map((s) => ({
      '@type': 'Organization',
      name: s.name,
      url: `${SITE_URL}/studio/${s.slug}`,
    }));
  }

  // Add trailer if available
  if (anime.trailer?.embedUrl) {
    schema.trailer = {
      '@type': 'VideoObject',
      embedUrl: anime.trailer.embedUrl,
      name: `${anime.title.english || anime.title.romaji} — Official Trailer`,
    };
  }

  return schema;
}

// ─── VideoObject Schema (Episode Watch Page) ──────────────

export function buildEpisodeVideoSchema(
  anime: NormalizedAnime,
  episodeNumber: number,
  episodeTitle?: string,
  episodeThumbnail?: string,
  airDate?: string,
  durationMinutes?: number,
) {
  const animeTitle = anime.title.english || anime.title.romaji;
  const epTitle = episodeTitle ? ` — ${episodeTitle}` : '';
  const canonicalUrl = `${SITE_URL}/anime/${anime.slug}/episode/${episodeNumber}`;

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    '@id': canonicalUrl,
    name: `${animeTitle} Episode ${episodeNumber}${epTitle} Sub Indo`,
    description: `Nonton ${animeTitle} Episode ${episodeNumber} subtitle Indonesia di ${SITE_NAME}. ${anime.synopsisShort || ''}`.slice(0, 300),
    thumbnailUrl: episodeThumbnail || anime.images.poster,
    uploadDate: airDate || new Date().toISOString().split('T')[0],
    inLanguage: 'ja',
    // Indicates the video is subtitled (not dubbed)
    accessibilityFeature: 'captions',
    // Link to the watch page
    embedUrl: canonicalUrl,
    potentialAction: {
      '@type': 'WatchAction',
      target: canonicalUrl,
    },
    // Part of the parent TVSeries
    partOfSeries: {
      '@type': anime.type === 'Movie' ? 'Movie' : 'TVSeries',
      '@id': `${SITE_URL}/anime/${anime.slug}`,
      name: animeTitle,
    },
    // Episode info
    partOfEpisode: {
      '@type': 'TVEpisode',
      episodeNumber: episodeNumber,
      name: episodeTitle || `Episode ${episodeNumber}`,
    },
  };

  // Add duration if known
  if (durationMinutes) {
    schema.duration = `PT${durationMinutes}M`;
  }

  return schema;
}

// ─── ItemList Schema (Anime List Pages) ──────────────────

export function buildItemListSchema(
  animeList: NormalizedAnime[],
  pageTitle: string,
  pageUrl: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: pageTitle,
    url: `${SITE_URL}${pageUrl}`,
    itemListElement: animeList.slice(0, 20).map((anime, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${SITE_URL}/anime/${anime.slug}`,
      name: anime.title.english || anime.title.romaji,
      image: anime.images.poster,
    })),
  };
}

// ─── CollectionPage Schema (Genre, Season, Year pages) ───

export function buildCollectionPageSchema(
  title: string,
  description: string,
  canonicalUrl: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: `${SITE_URL}${canonicalUrl}`,
    inLanguage: 'id',
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

// ─── FAQPage Schema ───────────────────────────────────────

export interface FAQItem {
  question: string;
  answer: string;
}

export function buildFAQSchema(faqs: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

// ─── FAQ generators per page type ─────────────────────────

export function generateAnimeFAQs(anime: NormalizedAnime): FAQItem[] {
  const title = anime.title.english || anime.title.romaji;
  const genreText = anime.genres.slice(0, 2).map((g) => g.name).join(' dan ');
  const faqs: FAQItem[] = [
    {
      question: `Di mana bisa nonton ${title} Sub Indo?`,
      answer: `Kamu bisa menonton ${title} dengan subtitle Indonesia gratis di ${SITE_NAME}. Tersedia berbagai pilihan server streaming.`,
    },
    {
      question: `Berapa episode ${title}?`,
      answer: anime.episodes.total
        ? `${title} memiliki total ${anime.episodes.total} episode.`
        : `Jumlah episode ${title} belum tersedia atau masih ongoing.`,
    },
  ];

  if (genreText) {
    faqs.push({
      question: `Apa genre ${title}?`,
      answer: `${title} termasuk genre ${genreText}. ${anime.synopsisShort || ''}`,
    });
  }

  if (anime.year) {
    faqs.push({
      question: `Kapan ${title} rilis?`,
      answer: `${title} pertama kali tayang pada tahun ${anime.year}${anime.season ? ` musim ${anime.season}` : ''}.`,
    });
  }

  return faqs;
}

export function generateGenreFAQs(genreName: string): FAQItem[] {
  return [
    {
      question: `Apa anime genre ${genreName} terbaik?`,
      answer: `Berikut adalah daftar anime genre ${genreName} terbaik berdasarkan rating dan popularitas. Semua tersedia dengan subtitle Indonesia.`,
    },
    {
      question: `Di mana nonton anime genre ${genreName} Sub Indo?`,
      answer: `${SITE_NAME} menyediakan koleksi lengkap anime genre ${genreName} dengan subtitle Indonesia. Update setiap hari.`,
    },
  ];
}

// ─── Helper: Render schema to <script> tag ────────────────

export function schemaToScriptTag(schema: Record<string, unknown> | Record<string, unknown>[]) {
  return JSON.stringify(Array.isArray(schema) ? schema : [schema]);
}
