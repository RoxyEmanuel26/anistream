import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',           // No direct API access
          '/search?',        // Don't index search results with query params
          '/_next/',         // Next.js internals
          '/admin/',         // Future admin panel
          '/*?*ref=',        // Tracking parameters
          '/*?*utm_',        // UTM parameters
          '/*?*fbclid=',     // Facebook click IDs
        ],
      },
      {
        // Allow Googlebot with all features
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },
      {
        // Allow GPTBot (ChatGPT) — for AI visibility
        userAgent: 'GPTBot',
        allow: '/',
        disallow: ['/api/'],
      },
      {
        // Allow ClaudeBot (Claude AI)
        userAgent: 'ClaudeBot',
        allow: '/',
        disallow: ['/api/'],
      },
      {
        // Allow PerplexityBot
        userAgent: 'PerplexityBot',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
