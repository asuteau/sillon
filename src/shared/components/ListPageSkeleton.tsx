import { Page } from '#/shared/components/Page'
import { RecordListSkeleton } from '#/shared/components/RecordListSkeleton'
import { Skeleton } from '#/shared/components/ui/skeleton'

interface ListPageSkeletonProps {
  title: string
}

// A list page (Collection, Wantlist) while its first page loads: the title,
// the sort chips' row and the rows' own geometry
export const ListPageSkeleton = ({ title }: ListPageSkeletonProps) => (
  <Page>
    <header className="mb-6 flex items-end justify-between gap-4">
      <h1 className="type-display text-4xl text-foreground">{title}</h1>
    </header>
    <div aria-hidden className="mb-6 flex items-center gap-2">
      <Skeleton className="h-10 coarse:h-11 w-20 rounded-full" />
      <Skeleton className="h-10 coarse:h-11 w-16 rounded-full" />
      <Skeleton className="h-10 coarse:h-11 w-24 rounded-full" />
    </div>
    <RecordListSkeleton count={8} withArtist />
  </Page>
)
