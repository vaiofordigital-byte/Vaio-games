import { Skeleton } from "@/components/ui/skeleton";

export function PromptCardSkeleton() {
  return (
    <div className="rounded-2xl panel hairline overflow-hidden">
      <Skeleton className="w-full aspect-[4/3] bg-white/5" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-3/4 bg-white/5" />
        <Skeleton className="h-3 w-1/2 bg-white/5" />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
      {Array.from({ length: count }).map((_, i) => <PromptCardSkeleton key={i} />)}
    </div>
  );
}

export function PageSpinner({ label = "Loading…" }) {
  return (
    <div className="min-h-[40vh] grid place-items-center text-white/55 text-sm">{label}</div>
  );
}
