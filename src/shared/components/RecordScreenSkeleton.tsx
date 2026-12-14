import { Skeleton } from '#/shared/components/ui/skeleton'

// The record screen while its record is being prepared: the content's own
// layout (cover, heading, one disc, marketplace, action), flat and still.
// The real content replaces it in place.
export const RecordScreenSkeleton = () => (
  <div
    role="status"
    aria-label="Loading"
    className="flex min-h-0 flex-col gap-5 overflow-hidden"
  >
    <div className="aspect-square min-h-40 w-full">
      <Skeleton className="mx-auto aspect-square h-full max-w-full" />
    </div>

    {/* Artist, two-line-capable title, three catalogue lines: as tall as the
        real heading, so the cover shrinks to the same size */}
    <div className="flex flex-col items-center gap-2">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-9 w-56 max-w-full" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-36" />
    </div>

    <div className="flex justify-center">
      <Skeleton className="size-12 rounded-full sm:size-16" />
    </div>

    <div className="flex flex-col items-center gap-2 border-t border-border pt-4">
      <Skeleton className="h-4 w-20" />
      <div className="flex min-h-19.5 flex-col items-center justify-center gap-2">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="h-5.5 w-60 rounded-full" />
        <Skeleton className="h-5 w-40" />
      </div>
    </div>

    <Skeleton className="mx-auto h-4 w-32" />

    <div className="flex justify-center pt-1 pb-6">
      <Skeleton className="h-10 coarse:h-11 w-40 rounded-full" />
    </div>
  </div>
)
