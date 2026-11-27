// app/(public)/martyrs/loading.tsx
import { GridSkeleton, Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-5 py-12">
      <Skeleton className="h-40 w-full" />
      <GridSkeleton n={18} />
    </div>
  );
}
