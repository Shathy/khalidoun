// app/(public)/martyrs/[slug]/loading.tsx
import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <>
      <header className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[320px_1fr]">
        <Skeleton className="mx-auto aspect-[3/4] w-full max-w-[300px] rounded-3xl" />
        <div className="space-y-5">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="h-14 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
          <div className="grid grid-cols-2 gap-4 pt-4 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-5 pb-24 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <Skeleton className="h-32" />
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square" />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-40" />
        </div>
      </main>
    </>
  );
}
