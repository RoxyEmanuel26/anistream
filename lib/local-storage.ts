// ──────────────────────────────────────────────────────────
// Local Storage Utilities (Client-Only)
//
// All functions in this file are SSR-safe — they check for
// window availability before accessing localStorage.
//
// Usage: Import these ONLY in Client Components (use client).
// Server Components must NOT use these functions.
// ──────────────────────────────────────────────────────────

import type { WatchHistoryItem, FavoriteItem, UserPreferences } from '@anistream/types';

// Storage keys — prefixed to avoid collision
const KEYS = {
  WATCH_HISTORY: 'ani:history',
  FAVORITES: 'ani:favorites',
  PREFERENCES: 'ani:prefs',
  RECENT_SEARCHES: 'ani:searches',
  PREFERRED_SERVER: 'ani:server',
} as const;

// Max items to keep in storage
const MAX_HISTORY = 50;
const MAX_FAVORITES = 200;
const MAX_SEARCHES = 20;

// ─── Safe localStorage accessor ──────────────────────────

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded — silently fail
    console.warn('[Storage] Failed to save:', key);
  }
}

// ─── Watch History ────────────────────────────────────────

export function getWatchHistory(): WatchHistoryItem[] {
  return safeGet<WatchHistoryItem[]>(KEYS.WATCH_HISTORY, []);
}

export function addToWatchHistory(item: Omit<WatchHistoryItem, 'watchedAt'>): void {
  const history = getWatchHistory();

  // Remove existing entry for the same anime+episode (to update position)
  const filtered = history.filter(
    (h) => !(h.animeId === item.animeId && h.episodeNumber === item.episodeNumber),
  );

  // Add to the front (most recent first)
  const updated = [{ ...item, watchedAt: Date.now() }, ...filtered].slice(0, MAX_HISTORY);
  safeSet(KEYS.WATCH_HISTORY, updated);
}

export function removeFromWatchHistory(animeId: string): void {
  const history = getWatchHistory().filter((h) => h.animeId !== animeId);
  safeSet(KEYS.WATCH_HISTORY, history);
}

export function clearWatchHistory(): void {
  safeSet(KEYS.WATCH_HISTORY, []);
}

export function getLastWatchedEpisode(animeId: string): WatchHistoryItem | undefined {
  return getWatchHistory().find((h) => h.animeId === animeId);
}

// ─── Favorites ────────────────────────────────────────────

export function getFavorites(): FavoriteItem[] {
  return safeGet<FavoriteItem[]>(KEYS.FAVORITES, []);
}

export function isFavorite(animeId: string): boolean {
  return getFavorites().some((f) => f.animeId === animeId);
}

export function toggleFavorite(item: Omit<FavoriteItem, 'addedAt'>): boolean {
  const favorites = getFavorites();
  const existingIndex = favorites.findIndex((f) => f.animeId === item.animeId);

  if (existingIndex >= 0) {
    // Remove
    favorites.splice(existingIndex, 1);
    safeSet(KEYS.FAVORITES, favorites);
    return false; // Not favorite anymore
  } else {
    // Add (limit to max)
    const updated = [{ ...item, addedAt: Date.now() }, ...favorites].slice(0, MAX_FAVORITES);
    safeSet(KEYS.FAVORITES, updated);
    return true; // Now favorite
  }
}

export function clearFavorites(): void {
  safeSet(KEYS.FAVORITES, []);
}

// ─── User Preferences ─────────────────────────────────────

const DEFAULT_PREFERENCES: UserPreferences = {
  darkMode: true, // Dark mode by default for anime sites
  preferredServer: undefined,
  preferredQuality: undefined,
  volume: 80,
};

export function getPreferences(): UserPreferences {
  return { ...DEFAULT_PREFERENCES, ...safeGet<Partial<UserPreferences>>(KEYS.PREFERENCES, {}) };
}

export function savePreference<K extends keyof UserPreferences>(
  key: K,
  value: UserPreferences[K],
): void {
  const prefs = getPreferences();
  safeSet(KEYS.PREFERENCES, { ...prefs, [key]: value });
}

export function getPreferredServer(): string | undefined {
  return getPreferences().preferredServer;
}

export function setPreferredServer(serverName: string): void {
  savePreference('preferredServer', serverName);
}

// ─── Recent Searches ──────────────────────────────────────

export function getRecentSearches(): string[] {
  return safeGet<string[]>(KEYS.RECENT_SEARCHES, []);
}

export function addRecentSearch(query: string): void {
  if (!query.trim() || query.length < 2) return;
  const searches = getRecentSearches().filter((s) => s !== query);
  const updated = [query, ...searches].slice(0, MAX_SEARCHES);
  safeSet(KEYS.RECENT_SEARCHES, updated);
}

export function clearRecentSearches(): void {
  safeSet(KEYS.RECENT_SEARCHES, []);
}

// ─── React Hooks ─────────────────────────────────────────
// These hooks are meant to be used in Client Components only.

export function useLocalStorage() {
  // Note: These are synchronous reads — component must handle
  // the SSR/client mismatch with useEffect + useState pattern.
  return {
    history: getWatchHistory,
    favorites: getFavorites,
    preferences: getPreferences,
    isFavorite,
    toggleFavorite,
    addToWatchHistory,
    addRecentSearch,
    getRecentSearches,
    getLastWatchedEpisode,
    setPreferredServer,
    getPreferredServer,
  };
}
