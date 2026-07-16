import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // ─── Cloudflare Pages compatibility ───────────────────────
  // Required when using @opennextjs/cloudflare
  // Replaces the default Node.js runtime
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ...(process.env.NODE_ENV === 'production' && {
    output: 'standalone',
  }),

  // ─── Image domains ────────────────────────────────────────
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 's4.anilist.co',
        pathname: '/file/anilistcdn/**',
      },
      {
        protocol: 'https',
        hostname: '*.anilist.co',
      },
      {
        protocol: 'https',
        hostname: 'cdn.myanimelist.net',
      },
      {
        protocol: 'https',
        hostname: 'gogocdn.net',
      },
      {
        protocol: 'https',
        hostname: '*.gogocdn.net',
      },
      {
        protocol: 'https',
        hostname: 'img.flawlessfiles.com',
      },
    ],
    // Use WebP by default for better performance
    formats: ['image/webp', 'image/avif'],
    // Minimize layout shift
    minimumCacheTTL: 86400,
  },

  // ─── API proxy to Cloudflare Worker ───────────────────────
  // In development: proxies /api/* to local Hono worker
  // In production: Cloudflare routes /api/* to the Worker directly
  async rewrites() {
    const workerUrl = process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:8787';
    return [
      {
        source: '/api/:path*',
        destination: `${workerUrl}/api/:path*`,
      },
    ];
  },

  // ─── Headers for SEO and performance ──────────────────────
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // Allow Google Discover large image previews
          { key: 'X-Robots-Tag', value: 'max-image-preview:large' },
          // Prevent clickjacking
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // XSS protection
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // HSTS
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        ],
      },
      {
        // Cache static assets aggressively
        source: '/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },

  // ─── Experimental ─────────────────────────────────────────
  experimental: {
    // Enable PPR (Partial Pre-Rendering) for hybrid static/dynamic pages
    // ppr: true, // Uncomment when stable in your Next.js version
    // Inline CSS for faster first paint
    optimizeCss: true,
    // Enable Turbopack in dev (--turbo flag)
  },

  // ─── Bundle optimization ──────────────────────────────────
  compiler: {
    // Remove console.log in production (keep errors and warnings)
    removeConsole: process.env.NODE_ENV === 'production'
      ? { exclude: ['error', 'warn'] }
      : false,
  },
};

export default nextConfig;
