import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getAnimeDetailMetadata, buildBreadcrumbs } from '@/lib/seo';
import {
  buildAnimeSchema,
  buildBreadcrumbSchema,
  buildFAQSchema,
  generateAnimeFAQs,
} from '@/lib/schema';
import { cn, getStatusLabel, getStatusColor, getTypeColor, formatScore, getSeasonLabel } from '@/lib/utils';
import { getAnimeDetail } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { AdSlot } from '@/components/ads/ad-slot';

// ISR: 6 hours — anime metadata is very stable
export const revalidate = 21600;

// ─── Static Params ────────────────────────────────────────
// Pre-generate the top 100 anime at build time.
// Others are generated on-demand and cached via ISR.
export async function generateStaticParams() {
  // Import is done here to avoid bundling in client
  const { getTopAnime } = await import('@/lib/api');
  try {
    const topAnime = await getTopAnime('bypopularity', 1);
    return topAnime.slice(0, 100).map((anime) => ({ slug: anime.slug }));
  } catch {
    return [];
  }
}

// ─── Dynamic Metadata ────────────────────────────────────

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;

  // Slug for detail pages includes the AniList ID in format: {slug}--{anilistId}
  // e.g., "naruto--20"
  const [, idStr] = slug.split('--');
  const anilistId = parseInt(idStr);

  if (isNaN(anilistId)) {
    return { title: 'Anime Not Found' };
  }

  const anime = await getAnimeDetail(anilistId);
  if (!anime) return { title: 'Anime Not Found' };

  return getAnimeDetailMetadata(anime);
}

// ─── Page ─────────────────────────────────────────────────

export default async function AnimeDetailPage({ params }: Params) {
  const { slug } = await params;

  // Parse AniList ID from slug
  const parts = slug.split('--');
  const anilistId = parseInt(parts[parts.length - 1]);

  if (isNaN(anilistId)) {
    notFound();
  }

  const anime = await getAnimeDetail(anilistId);
  if (!anime) {
    notFound();
  }

  const breadcrumbs = buildBreadcrumbs([
    { label: 'Anime', href: '/top' },
    ...anime.genres.slice(0, 1).map((g) => ({ label: g.name, href: `/genre/${g.slug}` })),
    { label: anime.title.english || anime.title.romaji, href: `/anime/${anime.slug}` },
  ]);

  const animeSchema = buildAnimeSchema(anime);
  const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbs);
  const faqItems = generateAnimeFAQs(anime);
  const faqSchema = buildFAQSchema(faqItems);

  const title = anime.title.english || anime.title.romaji;

  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([animeSchema, breadcrumbSchema, faqSchema]),
        }}
      />

      {/* Banner / Hero */}
      {anime.images.banner && (
        <div className="relative h-[280px] md:h-[360px] w-full overflow-hidden">
          <Image
            src={anime.images.banner}
            alt={`${title} — banner`}
            fill
            priority
            className="object-cover object-top"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent" />
        </div>
      )}

      <div className="container mx-auto px-4">
        {/* Breadcrumb nav */}
        <nav aria-label="Breadcrumb" className="py-3">
          <ol className="flex items-center gap-1.5 text-sm text-gray-400 flex-wrap">
            {breadcrumbs.map((crumb, i) => (
              <li key={crumb.href} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-gray-600">/</span>}
                {i === breadcrumbs.length - 1 ? (
                  <span className="text-gray-200 truncate max-w-[200px]">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-white transition-colors">
                    {crumb.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-8 pb-12">

          {/* Sidebar — poster + metadata */}
          <aside>
            {/* Poster */}
            <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gray-900 shadow-2xl mb-4">
              {anime.images.poster ? (
                <Image
                  src={anime.images.poster}
                  alt={`${title} poster`}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, 260px"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-600">
                  No Image
                </div>
              )}
              {/* Type badge overlay */}
              <div className="absolute top-2 left-2">
                <span className={cn('text-xs px-2 py-0.5 rounded border font-medium', getTypeColor(anime.type))}>
                  {anime.type}
                </span>
              </div>
            </div>

            {/* Metadata table */}
            <dl className="space-y-2 text-sm">
              <MetaRow label="Status">
                <span className={cn('font-medium', getStatusColor(anime.status))}>
                  {getStatusLabel(anime.status)}
                </span>
              </MetaRow>
              {anime.episodes.total && (
                <MetaRow label="Episode">{anime.episodes.total} episode</MetaRow>
              )}
              {anime.score && (
                <MetaRow label="Skor">
                  <span className="text-yellow-400 font-semibold">★ {formatScore(anime.score)}</span>
                </MetaRow>
              )}
              {anime.year && (
                <MetaRow label="Tahun">
                  <Link href={`/year/${anime.year}`} className="hover:text-white transition-colors">
                    {anime.year}
                  </Link>
                  {anime.season && (
                    <>
                      {' '}·{' '}
                      <Link
                        href={`/season/${anime.year}/${anime.season}`}
                        className="hover:text-white transition-colors"
                      >
                        {getSeasonLabel(anime.season)}
                      </Link>
                    </>
                  )}
                </MetaRow>
              )}
              {anime.duration && (
                <MetaRow label="Durasi">{anime.duration}</MetaRow>
              )}
              {anime.source && (
                <MetaRow label="Sumber">{anime.source}</MetaRow>
              )}
              {anime.rating && (
                <MetaRow label="Rating">{anime.rating}</MetaRow>
              )}
              {anime.studios.length > 0 && (
                <MetaRow label="Studio">
                  <div className="flex flex-wrap gap-1">
                    {anime.studios.map((s) => (
                      <Link
                        key={s.slug}
                        href={`/studio/${s.slug}`}
                        className="hover:text-white transition-colors"
                      >
                        {s.name}
                      </Link>
                    ))}
                  </div>
                </MetaRow>
              )}
              {anime.title.native && (
                <MetaRow label="Judul JP">
                  <span className="text-gray-300">{anime.title.native}</span>
                </MetaRow>
              )}
            </dl>

            {/* Genres */}
            {anime.genres.length > 0 && (
              <div className="mt-4">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Genre</p>
                <div className="flex flex-wrap gap-1.5">
                  {anime.genres.map((g) => (
                    <Link key={g.slug} href={`/genre/${g.slug}`}>
                      <Badge
                        variant="outline"
                        className="text-xs hover:bg-gray-700 cursor-pointer transition-colors"
                      >
                        {g.name}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Main content */}
          <div className="space-y-8">
            {/* Title */}
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">
                {title}
              </h1>
              {anime.title.romaji && anime.title.romaji !== title && (
                <p className="text-gray-400 mt-1">{anime.title.romaji}</p>
              )}
            </div>

            {/* Ad Slot — after title, before synopsis */}
            <AdSlot placement="detail-top" className="max-w-full" />

            {/* Synopsis */}
            {anime.synopsis && (
              <section aria-labelledby="synopsis-heading">
                <h2 id="synopsis-heading" className="text-lg font-semibold text-white mb-3">
                  Sinopsis
                </h2>
                <p className="text-gray-300 leading-relaxed text-sm">{anime.synopsis}</p>
              </section>
            )}

            {/* Trailer */}
            {anime.trailer?.embedUrl && (
              <section aria-labelledby="trailer-heading">
                <h2 id="trailer-heading" className="text-lg font-semibold text-white mb-3">
                  Trailer
                </h2>
                <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-900 max-w-2xl">
                  <iframe
                    src={anime.trailer.embedUrl}
                    title={`${title} Trailer`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    className="absolute inset-0 w-full h-full"
                  />
                </div>
              </section>
            )}

            {/* Episode List placeholder */}
            <section aria-labelledby="episodes-heading">
              <h2 id="episodes-heading" className="text-lg font-semibold text-white mb-3">
                Daftar Episode
              </h2>
              {/* Client component for episode list with server selection */}
              <EpisodePlaceholder
                animeSlug={anime.slug}
                totalEpisodes={anime.episodes.aired || anime.episodes.total || 0}
              />
            </section>

            {/* Ad Slot — after episode list */}
            <AdSlot placement="detail-bottom" />

            {/* Related anime */}
            {anime.related && anime.related.length > 0 && (
              <section aria-labelledby="related-heading">
                <h2 id="related-heading" className="text-lg font-semibold text-white mb-3">
                  Anime Terkait
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {anime.related.slice(0, 8).map((r) => (
                    <Link
                      key={r.id}
                      href={`/anime/${r.slug}`}
                      className="group flex flex-col gap-1.5"
                    >
                      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-900">
                        {r.image && (
                          <Image src={r.image} alt={r.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 640px) 50vw, 33vw" />
                        )}
                      </div>
                      <p className="text-xs text-gray-300 group-hover:text-white transition-colors line-clamp-2">
                        {r.title}
                      </p>
                      <span className="text-xs text-gray-500">{r.relation}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* FAQ Section — SEO value */}
            <section aria-labelledby="faq-heading">
              <h2 id="faq-heading" className="text-lg font-semibold text-white mb-4">
                Pertanyaan Umum
              </h2>
              <div className="space-y-3">
                {faqItems.map((faq, i) => (
                  <details
                    key={i}
                    className="group rounded-lg bg-gray-900 border border-gray-800 overflow-hidden"
                  >
                    <summary className="px-4 py-3 cursor-pointer text-sm font-medium text-gray-200 hover:text-white transition-colors list-none flex items-center justify-between">
                      {faq.question}
                      <span className="text-gray-500 group-open:rotate-180 transition-transform duration-200">
                        ▼
                      </span>
                    </summary>
                    <p className="px-4 pb-3 text-sm text-gray-400 leading-relaxed">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Sub-components ───────────────────────────────────────

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="text-gray-500 w-20 shrink-0">{label}</dt>
      <dd className="text-gray-300">{children}</dd>
    </div>
  );
}

function EpisodePlaceholder({
  animeSlug,
  totalEpisodes,
}: {
  animeSlug: string;
  totalEpisodes: number;
}) {
  if (totalEpisodes === 0) {
    return (
      <p className="text-gray-500 text-sm">Episode belum tersedia.</p>
    );
  }

  // Show static episode links for SEO (crawlable)
  const episodeNumbers = Array.from(
    { length: Math.min(totalEpisodes, 12) },
    (_, i) => i + 1,
  );

  return (
    <div>
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 mb-3">
        {episodeNumbers.map((n) => (
          <Link
            key={n}
            href={`/anime/${animeSlug}/episode/${n}`}
            className="text-center py-2 px-1 rounded-lg bg-gray-900 hover:bg-primary hover:text-white text-sm text-gray-300 border border-gray-800 hover:border-primary transition-all duration-200 font-medium"
            prefetch={false}
          >
            {n}
          </Link>
        ))}
      </div>
      {totalEpisodes > 12 && (
        <p className="text-xs text-gray-500">
          + {totalEpisodes - 12} episode lainnya tersedia
        </p>
      )}
    </div>
  );
}
