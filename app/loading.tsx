export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-8 space-y-12">
      {/* Hero skeleton */}
      <div className="h-[480px] rounded-2xl bg-gray-900 animate-pulse" />

      {/* Section skeleton */}
      <div>
        <div className="h-6 w-48 bg-gray-800 rounded animate-pulse mb-4" />
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="aspect-[2/3] rounded-xl bg-gray-800 animate-pulse" />
              <div className="h-3 bg-gray-800 rounded animate-pulse" />
              <div className="h-2.5 w-2/3 bg-gray-800 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
