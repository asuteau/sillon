import { Skeleton } from '#/shared/components/ui/skeleton'

import { RECORD_ROW_MEDIA_CLASSES, RecordList } from './RecordList'

interface RecordListSkeletonProps {
  /** Rows to hold; the loaded list replaces them */
  count?: number
  /** Artist line above the title, as on a master row outside a Discography */
  withArtist?: boolean
  /** Catalogue line on the right (year…) */
  withMeta?: boolean
}

// A RecordList while it loads: RecordRow's own geometry, flat sleeves and
// text bars, nothing moving
export const RecordListSkeleton = ({
  count = 6,
  withArtist = false,
  withMeta = true,
}: RecordListSkeletonProps) => (
  <RecordList aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => (
      <li key={i} className="flex items-center gap-4 px-1 py-3">
        <Skeleton className={RECORD_ROW_MEDIA_CLASSES} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          {withArtist && <Skeleton className="h-3 w-24" />}
          <Skeleton className="h-4 w-2/3 max-w-72" />
        </span>
        {withMeta && <Skeleton className="h-3 w-8 shrink-0" />}
      </li>
    ))}
  </RecordList>
)
