export function Skeleton({ className = '', rows = 1 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`shimmer rounded-xl ${className}`} />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="glass rounded-2xl p-6 space-y-4">
      <div className="shimmer h-4 w-24 rounded-lg" />
      <div className="shimmer h-8 w-40 rounded-lg" />
      <div className="shimmer h-3 w-32 rounded-lg" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 p-4">
          <div className="shimmer h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="shimmer h-4 w-48 rounded-lg" />
            <div className="shimmer h-3 w-32 rounded-lg" />
          </div>
          <div className="shimmer h-5 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  );
}
