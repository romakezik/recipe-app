export function CardSkeleton() {
  return (
    <li
      aria-hidden="true"
      className="animate-pulse overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200/70"
    >
      <div className="aspect-square bg-stone-200/70" />
      <div className="space-y-2 p-3.5">
        <div className="h-4 w-3/4 rounded bg-stone-200/70" />
        <div className="h-3 w-1/2 rounded bg-stone-200/70" />
      </div>
    </li>
  );
}

export function CardGridSkeleton({
  count = 8,
  grid = "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6",
}: {
  count?: number;
  grid?: string;
}) {
  return (
    <ul className={grid}>
      {Array.from({ length: count }, (_, i) => (
        <CardSkeleton key={i} />
      ))}
    </ul>
  );
}
