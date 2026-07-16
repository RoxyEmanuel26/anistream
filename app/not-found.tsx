import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 flex flex-col items-center justify-center min-h-[60vh] text-center py-16">
      <p className="text-8xl mb-6 animate-bounce">😿</p>
      <h1 className="text-3xl font-bold text-white mb-3">Halaman Tidak Ditemukan</h1>
      <p className="text-gray-400 mb-8 max-w-md">
        Anime atau halaman yang kamu cari tidak tersedia. Mungkin sudah dihapus atau URL-nya salah.
      </p>
      <div className="flex gap-3">
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
        >
          Ke Beranda
        </Link>
        <Link
          href="/search"
          className="px-5 py-2.5 rounded-xl bg-gray-800 text-gray-300 font-medium hover:bg-gray-700 hover:text-white transition-colors border border-gray-700"
        >
          Cari Anime
        </Link>
      </div>
    </div>
  );
}
