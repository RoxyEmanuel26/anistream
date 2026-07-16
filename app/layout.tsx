import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { getBaseMetadata, SITE_CONFIG } from '@/lib/seo';
import { buildWebSiteSchema, buildOrganizationSchema } from '@/lib/schema';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  ...getBaseMetadata(),
  title: {
    default: `Nonton Anime Sub Indo Gratis — ${SITE_CONFIG.name}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    'nonton anime', 'anime sub indo', 'anime subtitle indonesia',
    'streaming anime gratis', 'anime online', 'anime terbaru',
    'anime ongoing', 'anime completed',
  ],
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.url }],
  creator: SITE_CONFIG.name,
  publisher: SITE_CONFIG.name,
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    images: [
      {
        url: SITE_CONFIG.defaultOgImage,
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.name} — Nonton Anime Sub Indo`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: SITE_CONFIG.twitterHandle,
    creator: SITE_CONFIG.twitterHandle,
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // JSON-LD for the site itself (homepage-level schema)
  const websiteSchema = buildWebSiteSchema();
  const orgSchema = buildOrganizationSchema();

  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* Preconnect to image CDNs for faster loads */}
        <link rel="preconnect" href="https://s4.anilist.co" />
        <link rel="preconnect" href="https://cdn.myanimelist.net" />
        {/* Google Discover large image preview */}
        <meta name="robots" content="max-image-preview:large" />
        {/* Site-level JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([websiteSchema, orgSchema]),
          }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-gray-950 text-gray-100 min-h-screen`}>
        {/* Skip to content for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-white focus:px-4 focus:py-2 focus:rounded"
        >
          Langsung ke konten
        </a>

        <Header />

        <main id="main-content" className="min-h-[calc(100vh-4rem)]">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
