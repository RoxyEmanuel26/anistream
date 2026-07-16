import Link from 'next/link';
import { KNOWN_GENRES, genreNameToSlug } from '@/lib/api';

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'AniStream';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com';

export function Footer() {
  const currentYear = new Date().getFullYear();

  const popularGenres = KNOWN_GENRES.slice(0, 12);

  const quickLinks = [
    { href: '/', label: 'Beranda' },
    { href: '/schedule', label: 'Jadwal Tayang' },
    { href: '/top', label: 'Top Anime' },
    { href: '/top?filter=upcoming', label: 'Akan Datang' },
    { href: '/a-z/a', label: 'Daftar A-Z' },
    { href: '/search', label: 'Pencarian' },
  ];

  const recentYears = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3];

  return (
    <footer className="bg-gray-950 border-t border-gray-800 mt-12">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="text-xl font-black text-white">
              {SITE_NAME}<span className="text-primary">.</span>
            </Link>
            <p className="mt-2 text-sm text-gray-500 leading-relaxed">
              Platform streaming anime Sub Indo terlengkap. Update setiap hari.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
              Navigasi
            </h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-500 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Genre Links — strong internal linking */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
              Genre
            </h3>
            <ul className="space-y-2">
              {popularGenres.map((genre) => (
                <li key={genre}>
                  <Link
                    href={`/genre/${genreNameToSlug(genre)}`}
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    {genre}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Year Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
              Per Tahun
            </h3>
            <ul className="space-y-2">
              {recentYears.map((year) => (
                <li key={year}>
                  <Link href={`/year/${year}`} className="text-sm text-gray-500 hover:text-white transition-colors">
                    Anime {year}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-600">
            © {currentYear} {SITE_NAME}. Dibuat untuk komunitas anime Indonesia.
          </p>
          <p className="text-xs text-gray-600">
            Konten tersedia untuk tujuan pendidikan dan hiburan.
          </p>
        </div>
      </div>
    </footer>
  );
}
