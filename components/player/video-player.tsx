'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import type { StreamServer } from '@anistream/types';
import { cn } from '@/lib/utils';
import { AdSlot } from '@/components/ads/ad-slot';

interface VideoPlayerProps {
  animeSlug: string;
  animeTitle: string;
  episodeNumber: number;
  episodeId?: string;
  totalEpisodes: number;
}

/**
 * VideoPlayer — Client Component for the watch page.
 * Handles:
 * - Server selection (direct m3u8 vs iframe embed)
 * - Server list fetching from API
 * - Server preference persistence in localStorage
 * - Episode prev/next navigation
 */
export function VideoPlayer({
  animeSlug,
  animeTitle,
  episodeNumber,
  episodeId,
  totalEpisodes,
}: VideoPlayerProps) {
  const [servers, setServers] = useState<StreamServer[]>([]);
  const [activeServer, setActiveServer] = useState<StreamServer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const fetchServers = useCallback(async () => {
    if (!episodeId) {
      setError('Episode ID tidak tersedia. Coba refresh halaman.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/episode/${episodeId}/servers`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const serverList: StreamServer[] = data.data ?? [];

      setServers(serverList);

      // Auto-select: prefer saved server, then first available
      const savedServer = localStorage.getItem('ani:server');
      const preferred = serverList.find((s) => s.name === savedServer) || serverList[0];
      if (preferred) setActiveServer(preferred);
    } catch (err) {
      setError('Gagal memuat server. Coba pilih server lain atau refresh.');
      console.error('[VideoPlayer] fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [episodeId]);

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  const handleServerSelect = (server: StreamServer) => {
    setActiveServer(server);
    localStorage.setItem('ani:server', server.name);
  };

  const prevEpisode = episodeNumber > 1 ? episodeNumber - 1 : null;
  const nextEpisode = episodeNumber < totalEpisodes ? episodeNumber + 1 : null;

  return (
    <div className="space-y-4">
      {/* Video Frame */}
      <div className="relative w-full bg-black rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="flex flex-col items-center gap-3 text-gray-400">
              <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-sm">Memuat server streaming…</p>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-center px-4">
              <p className="text-3xl mb-3">⚠️</p>
              <p className="text-red-400 text-sm mb-4">{error}</p>
              <button
                onClick={fetchServers}
                className="px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary/90 transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        )}

        {activeServer && !loading && !error && (
          activeServer.isEmbedded ? (
            // Iframe embed (most streaming servers)
            <iframe
              ref={iframeRef}
              src={activeServer.url}
              title={`${animeTitle} Episode ${episodeNumber} — ${activeServer.name}`}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          ) : (
            // Direct video (m3u8 or mp4)
            <video
              src={activeServer.url}
              controls
              autoPlay
              className="absolute inset-0 w-full h-full"
              title={`${animeTitle} Episode ${episodeNumber}`}
            >
              Video tidak didukung browser ini.
            </video>
          )
        )}
      </div>

      {/* Episode Navigation */}
      <div className="flex items-center justify-between gap-3">
        {prevEpisode ? (
          <Link
            href={`/anime/${animeSlug}/episode/${prevEpisode}`}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors text-sm font-medium"
          >
            ← Ep {prevEpisode}
          </Link>
        ) : (
          <div />
        )}

        <span className="text-sm text-gray-500 font-medium">Episode {episodeNumber}</span>

        {nextEpisode ? (
          <Link
            href={`/anime/${animeSlug}/episode/${nextEpisode}`}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors text-sm font-medium"
          >
            Ep {nextEpisode} →
          </Link>
        ) : (
          <div />
        )}
      </div>

      {/* Pre-episode ad slot */}
      <AdSlot placement="episode-pre" />

      {/* Server Selection */}
      {servers.length > 0 && (
        <div>
          <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide font-medium">
            Pilih Server
          </p>
          <div className="flex flex-wrap gap-2">
            {servers.map((server) => (
              <button
                key={server.serverId}
                onClick={() => handleServerSelect(server)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200',
                  activeServer?.serverId === server.serverId
                    ? 'bg-primary text-white border-primary'
                    : 'bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-500 hover:text-white',
                )}
              >
                {server.name}
                {server.quality && (
                  <span className="ml-1 opacity-60 font-normal">{server.quality}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading server hint */}
      {servers.length === 0 && !loading && !error && (
        <p className="text-sm text-gray-500 text-center py-4">
          Tidak ada server yang tersedia untuk episode ini.
        </p>
      )}

      {/* Post-episode ad slot */}
      <AdSlot placement="episode-post" />
    </div>
  );
}
