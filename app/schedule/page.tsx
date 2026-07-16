import type { Metadata } from 'next';
import { getScheduleMetadata } from '@/lib/seo';
import { buildBreadcrumbSchema } from '@/lib/schema';
import { getSchedule } from '@/lib/api';
import Link from 'next/link';
import Image from 'next/image';
import { cn, getDayLabel, getTodayKey, formatScore } from '@/lib/utils';
import type { DayOfWeek } from '@anistream/types';

// ISR: 1 hour for schedule
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return getScheduleMetadata();
}

export default async function SchedulePage() {
  const schedule = await getSchedule();

  const days: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const today = getTodayKey() as DayOfWeek;

  const breadcrumbSchema = buildBreadcrumbSchema([
    { label: 'Jadwal Tayang', href: '/schedule' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Jadwal Tayang Anime Minggu Ini
          </h1>
          <p className="text-gray-400 text-sm">
            Update otomatis setiap hari. Semua anime dengan subtitle Indonesia.
          </p>
        </div>

        {/* Day tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-thin">
          {days.map((day) => (
            <a
              key={day}
              href={`#${day}`}
              className={cn(
                'shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors',
                day === today
                  ? 'bg-primary text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700',
              )}
            >
              {getDayLabel(day)}
              {day === today && <span className="ml-1 text-xs opacity-75">• Hari ini</span>}
            </a>
          ))}
        </div>

        {/* Schedule by day */}
        <div className="space-y-10">
          {days.map((day) => {
            const entries = schedule[day] || [];
            return (
              <section key={day} id={day} aria-labelledby={`${day}-heading`}>
                <h2
                  id={`${day}-heading`}
                  className={cn(
                    'text-lg font-bold mb-4 flex items-center gap-2',
                    day === today ? 'text-primary' : 'text-white',
                  )}
                >
                  {getDayLabel(day)}
                  {day === today && (
                    <span className="text-xs font-normal text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                      Hari ini
                    </span>
                  )}
                  <span className="text-sm font-normal text-gray-500">
                    ({entries.length} anime)
                  </span>
                </h2>

                {entries.length === 0 ? (
                  <p className="text-gray-600 text-sm">Tidak ada anime yang tayang hari ini.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {entries.map(({ anime, episode, time }) => {
                      const title = anime.title.english || anime.title.romaji;
                      return (
                        <Link
                          key={anime.id}
                          href={`/anime/${anime.slug}`}
                          className="group flex flex-col gap-2 rounded-xl overflow-hidden bg-gray-900 border border-gray-800 hover:border-gray-600 transition-all duration-200"
                          prefetch={false}
                        >
                          <div className="relative aspect-[2/3] overflow-hidden bg-gray-800">
                            {anime.images.poster && (
                              <Image
                                src={anime.images.poster}
                                alt={`${title} jadwal tayang`}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                                sizes="(max-width: 640px) 50vw, 33vw"
                                loading="lazy"
                              />
                            )}
                            {episode && (
                              <div className="absolute bottom-1 right-1 bg-primary/80 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
                                Ep {episode}
                              </div>
                            )}
                          </div>
                          <div className="px-2 pb-2">
                            <p className="text-xs font-medium text-gray-200 group-hover:text-white transition-colors line-clamp-2 leading-tight">
                              {title}
                            </p>
                            {time && (
                              <p className="text-[10px] text-gray-500 mt-0.5">{time} JST</p>
                            )}
                            {anime.score && (
                              <p className="text-[10px] text-yellow-400">★ {formatScore(anime.score)}</p>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* SEO content */}
        <section className="mt-12 prose prose-invert max-w-none">
          <h2 className="text-lg font-semibold text-gray-200">
            Tentang Jadwal Tayang Anime
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            Jadwal tayang anime diperbarui secara otomatis setiap hari berdasarkan waktu tayang
            di Jepang (JST). Untuk menonton episode terbaru, klik pada poster anime yang kamu
            inginkan dan pilih episode yang tersedia.
          </p>
        </section>
      </div>
    </>
  );
}
