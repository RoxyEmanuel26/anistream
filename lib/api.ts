import type {
  NormalizedAnime,
  AnimeListResult,
  SearchResult,
  WeeklySchedule,
  EpisodeWithServers,
  ApiResponse,
  StreamServer,
} from '@anistream/types';

// ──────────────────────────────────────────────────────────
// API Client — Web App Layer
//
// This module is the ONLY place in the frontend that should
// make fetch() calls. All requests go to /api/* which is
// routed through our Cloudflare Worker (Hono API gateway).
//
// Server Components use this on the edge/server side.
// Client Components must use SWR or React Query — NOT this.
// ──────────────────────────────────────────────────────────

const BASE_URL = process.env.NEXT_PUBLIC_WORKER_URL || '';

class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${path}`;

  try {
    const res = await fetch(url, {
      ...options,
      // Next.js fetch cache options
      next: options?.next as NextFetchRequestConfig,
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: { code: 'FETCH_ERROR', message: res.statusText } }));
      throw new ApiError(
        (error as ApiResponse<T>).error?.message || 'API request failed',
        res.status,
        (error as ApiResponse<T>).error?.code || 'FETCH_ERROR',
      );
    }

    return res.json() as Promise<ApiResponse<T>>;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(
      err instanceof Error ? err.message : 'Network error',
      0,
      'NETWORK_ERROR',
    );
  }
}

// ─── Typed Next.js fetch extensions ────────────────────────
type NextFetchRequestConfig = {
  revalidate?: number | false;
  tags?: string[];
};

// ──────────────────────────────────────────────────────────
// API Functions — used in generateStaticParams and page fetch
// ──────────────────────────────────────────────────────────

/**
 * Get trending anime for homepage hero section.
 * Cached for 10 minutes via worker Redis + Next.js revalidate.
 */
export async function getTrending(page = 1): Promise<NormalizedAnime[]> {
  const res = await apiFetch<NormalizedAnime[]>(`/api/anime/trending?page=${page}`, {
    next: { revalidate: 600, tags: ['trending'] }, // 10 min
  });
  return res.data ?? [];
}

/**
 * Get recent episodes for homepage latest section.
 */
export async function getRecentEpisodes(page = 1): Promise<NormalizedAnime[]> {
  const res = await apiFetch<NormalizedAnime[]>(`/api/anime/recent?page=${page}`, {
    next: { revalidate: 300, tags: ['recent'] }, // 5 min
  });
  return res.data ?? [];
}

/**
 * Search anime by query.
 * NOT cached in Next.js — always fetches fresh (but Redis cache in worker handles this).
 */
export async function searchAnime(
  query: string,
  page = 1,
): Promise<{ results: NormalizedAnime[]; hasNextPage: boolean }> {
  const res = await apiFetch<{ results: NormalizedAnime[]; hasNextPage: boolean }>(
    `/api/anime/search?q=${encodeURIComponent(query)}&page=${page}`,
    {
      next: { revalidate: 300 }, // 5 min
    },
  );
  return res.data ?? { results: [], hasNextPage: false };
}

/**
 * Get anime detail by AniList ID.
 * Long cache — anime metadata rarely changes.
 */
export async function getAnimeDetail(anilistId: number, consumetId?: string): Promise<NormalizedAnime | null> {
  const params = consumetId ? `?consumetId=${consumetId}` : '';
  try {
    const res = await apiFetch<NormalizedAnime>(`/api/anime/${anilistId}${params}`, {
      next: { revalidate: 21600, tags: [`anime:${anilistId}`] }, // 6 hours
    });
    return res.data ?? null;
  } catch {
    return null;
  }
}

/**
 * Get anime by genre with pagination.
 */
export async function getGenreAnime(
  slug: string,
  page = 1,
): Promise<{ results: NormalizedAnime[]; hasNextPage: boolean }> {
  const res = await apiFetch<{ results: NormalizedAnime[]; hasNextPage: boolean }>(
    `/api/anime/genre/${slug}?page=${page}`,
    {
      next: { revalidate: 43200, tags: [`genre:${slug}`] }, // 12 hours
    },
  );
  return res.data ?? { results: [], hasNextPage: false };
}

/**
 * Get weekly airing schedule.
 */
export async function getSchedule(): Promise<WeeklySchedule> {
  const res = await apiFetch<WeeklySchedule>('/api/anime/schedule', {
    next: { revalidate: 3600, tags: ['schedule'] }, // 1 hour
  });
  return res.data ?? {
    monday: [], tuesday: [], wednesday: [], thursday: [],
    friday: [], saturday: [], sunday: [],
  };
}

/**
 * Get top anime by category.
 */
export async function getTopAnime(
  filter: 'airing' | 'upcoming' | 'bypopularity' | 'favorite' = 'airing',
  page = 1,
): Promise<NormalizedAnime[]> {
  const res = await apiFetch<NormalizedAnime[]>(`/api/anime/top?filter=${filter}&page=${page}`, {
    next: { revalidate: 21600, tags: ['top', `top:${filter}`] }, // 6 hours
  });
  return res.data ?? [];
}

/**
 * Get seasonal anime list.
 */
export async function getSeasonalAnime(
  year: number,
  season: 'winter' | 'spring' | 'summer' | 'fall',
  page = 1,
): Promise<NormalizedAnime[]> {
  const res = await apiFetch<NormalizedAnime[]>(
    `/api/anime/season/${year}/${season}?page=${page}`,
    {
      next: { revalidate: 43200, tags: [`season:${year}:${season}`] }, // 12 hours
    },
  );
  return res.data ?? [];
}

/**
 * Get episode streaming servers.
 * Short cache — stream URLs can expire.
 * Called from CLIENT components only (user-initiated).
 */
export async function getEpisodeServers(episodeId: string): Promise<StreamServer[]> {
  const res = await apiFetch<StreamServer[]>(`/api/episode/${episodeId}/servers`, {
    cache: 'no-store', // Always fresh for streaming
  });
  return res.data ?? [];
}

// ─── Utility: Static params generators ────────────────────

/**
 * Well-known anime genres for static generation.
 * AniList genre names (properly cased).
 */
export const KNOWN_GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy',
  'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life',
  'Sports', 'Supernatural', 'Thriller', 'Mecha', 'Music',
  'Psychological', 'School', 'Military', 'Historical', 'Magic',
  'Ecchi', 'Game', 'Parody', 'Police', 'Samurai',
  'Mahou Shoujo', 'Kids', 'Super Power', 'Martial Arts',
] as const;

export type KnownGenre = (typeof KNOWN_GENRES)[number];

/**
 * Genre slug ↔ display name mapping.
 */
export function genreSlugToName(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function genreNameToSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

/**
 * Get recent years for static generation (last 5 years).
 */
export function getRecentYears(): number[] {
  const current = new Date().getFullYear();
  return Array.from({ length: 10 }, (_, i) => current - i);
}

/**
 * A-Z letters for static generation.
 */
/**
 * A-Z letters for static generation.
 */
export const AZ_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * Get anime by starting letter.
 */
export async function getAnimeByLetter(
  letter: string,
  page = 1,
): Promise<{ results: NormalizedAnime[]; hasNextPage: boolean }> {
  const res = await apiFetch<{ results: NormalizedAnime[]; hasNextPage: boolean }>(
    `/api/anime/a-z/${encodeURIComponent(letter)}?page=${page}`,
    {
      next: { revalidate: 86400, tags: [`az:${letter}`] }, // 24 hours
    },
  );
  return res.data ?? { results: [], hasNextPage: false };
}

/**
 * Get anime by year.
 */
export async function getAnimeByYear(
  year: number,
  page = 1,
): Promise<{ results: NormalizedAnime[]; hasNextPage: boolean }> {
  const res = await apiFetch<{ results: NormalizedAnime[]; hasNextPage: boolean }>(
    `/api/anime/year/${year}?page=${page}`,
    {
      next: { revalidate: 86400, tags: [`year:${year}`] }, // 24 hours
    },
  );
  return res.data ?? { results: [], hasNextPage: false };
}

/**
 * Get anime by studio slug.
 */
export async function getStudioAnime(
  slug: string,
  page = 1,
): Promise<{ results: NormalizedAnime[]; hasNextPage: boolean; studioName: string }> {
  const res = await apiFetch<{ results: NormalizedAnime[]; hasNextPage: boolean; studioName: string }>(
    `/api/anime/studio/${slug}?page=${page}`,
    {
      next: { revalidate: 86400, tags: [`studio:${slug}`] }, // 24 hours
    },
  );
  return res.data ?? { results: [], hasNextPage: false, studioName: slug };
}
