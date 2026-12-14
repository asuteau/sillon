import { RecordList } from '#/shared/components/RecordList'
import { Skeleton } from '#/shared/components/ui/skeleton'

interface VersionListSkeletonProps {
  count?: number
}

// The versions list while it loads: VersionRow's own geometry, year and
// format lines, two action buttons
export const VersionListSkeleton = ({
  count = 6,
}: VersionListSkeletonProps) => (
  <RecordList aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => (
      <li key={i} className="flex items-center gap-3 py-3">
        <span className="flex min-w-0 flex-1 flex-col gap-1 px-1">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-3.5 w-40 max-w-full" />
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <Skeleton className="h-7 coarse:h-10 w-9.5 coarse:w-10.5 sm:w-28 rounded-full" />
          <Skeleton className="h-7 coarse:h-10 w-9.5 coarse:w-10.5 sm:w-24 rounded-full" />
        </span>
      </li>
    ))}
  </RecordList>
)
