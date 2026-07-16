import type { MetadataRoute } from 'next';
import { genreNameToSlug, KNOWN_GENRES, getRecentYears, AZ_LETTERS } from '@/lib/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com';

/**
 * Sitemap Index — points to all sub-sitemaps.
 * Each sitemap handles a different content category.
 * Max 50,000 URLs per sitemap, max 50MB uncompressed.
 *
 * Sitemaps generated here:
 * - /sitemaps/sitemap-static.xml   (static pages)
 * - /sitemaps/sitemap-genre.xml    (genre pages)
 * - /sitemaps/sitemap-year.xml     (year pages)
 * - /sitemaps/sitemap-season.xml   (season pages)
 * - /sitemaps/sitemap-schedule.xml (schedule pages)
 * - /sitemaps/sitemap-anime.xml    (anime detail — generated dynamically)
 *
 * Submit ONLY this index URL to Google Search Console.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  // Static pages with their priorities
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/schedule`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/top`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/search`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.3, // noindex — kept for crawl discovery only
    },
  ];

  // Genre pages — high SEO value
  const genrePages: MetadataRoute.Sitemap = KNOWN_GENRES.map((genre) => ({
    url: `${SITE_URL}/genre/${genreNameToSlug(genre)}`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  // Year pages — last 10 years
  const yearPages: MetadataRoute.Sitemap = getRecentYears().map((year) => ({
    url: `${SITE_URL}/year/${year}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  // Season pages — last 3 years × 4 seasons
  const seasons = ['winter', 'spring', 'summer', 'fall'] as const;
  const recentYears = getRecentYears().slice(0, 3);
  const seasonPages: MetadataRoute.Sitemap = recentYears.flatMap((year) =>
    seasons.map((season) => ({
      url: `${SITE_URL}/season/${year}/${season}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  );

  // A-Z list pages
  const azPages: MetadataRoute.Sitemap = AZ_LETTERS.map((letter) => ({
    url: `${SITE_URL}/a-z/${letter.toLowerCase()}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }));

  // Combine all
  return [
    ...staticPages,
    ...genrePages,
    ...yearPages,
    ...seasonPages,
    ...azPages,
  ];
}
