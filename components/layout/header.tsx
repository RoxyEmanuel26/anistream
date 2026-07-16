import Link from 'next/link';

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'AniStream';

export function Header() {
  const navLinks = [
    { href: '/schedule', label: 'Jadwal' },
    { href: '/top', label: 'Top Anime' },
    { href: '/genre/action', label: 'Genre' },
    { href: '/a-z/a', label: 'A-Z' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-gray-950/90 backdrop-blur-md border-b border-gray-800/50">
      <nav className="container mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="Ke Beranda">
          <span className="text-lg font-black text-white tracking-tight">
            {SITE_NAME}
            <span className="text-primary">.</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-1.5 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-all duration-200"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Search bar */}
        <form
          action="/search"
          method="get"
          role="search"
          className="flex-1 max-w-xs"
        >
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none">
              🔍
            </span>
            <input
              type="search"
              name="q"
              placeholder="Cari anime..."
              aria-label="Cari anime"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-3 py-1.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-gray-500 transition-colors"
            />
          </div>
        </form>
      </nav>

      {/* Mobile bottom nav placeholder — rendered in body if needed */}
    </header>
  );
}
