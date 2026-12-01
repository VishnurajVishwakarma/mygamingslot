export default function Loading() {
  return (
    <div aria-label="Loading mygamingslot" aria-busy="true" className="space-y-6">
      <div className="skeleton-shimmer h-5 w-28 rounded-md" />
      <div className="skeleton-shimmer h-10 w-2/3 rounded-lg" />
      <div className="skeleton-shimmer h-5 w-full max-w-xl rounded-md" />
      <div className="grid grid-cols-1 gap-4 pt-3 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => <div key={item} className="skeleton-shimmer h-72 rounded-xl" />)}
      </div>
    </div>
  );
}
