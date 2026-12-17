import { useQuery } from '@tanstack/react-query'
import { Link, useMatch } from '@tanstack/react-router'
import { Info } from 'lucide-react'

import { profileQueryOptions } from '#/features/profile/profile.queries'
import { CountBadge } from '#/shared/components/CountBadge'
import { CollectionIcon } from '#/shared/components/icons/CollectionIcon'
import { HomeIcon } from '#/shared/components/icons/HomeIcon'
import { SearchIcon } from '#/shared/components/icons/SearchIcon'
import { WantlistIcon } from '#/shared/components/icons/WantlistIcon'

// Active state from the router's data-status; only the active tab shows its label
const TAB_CLASSES =
  'group/tab flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 coarse:min-h-11 coarse:min-w-11 text-sm font-medium text-muted-foreground no-underline transition-colors duration-160 ease-fade hover:text-foreground data-[status=active]:bg-muted data-[status=active]:font-semibold data-[status=active]:text-foreground'
const TAB_LABEL_CLASSES = 'hidden group-data-[status=active]/tab:inline'

export const BottomNav = () => {
  const user = useMatch({
    from: '__root__',
    select: (match) => match.context.user,
  })

  const { data: profile } = useQuery({
    ...profileQueryOptions(user?.username ?? ''),
    enabled: !!user,
  })
  const collectionCount = profile?.recordCount
  const wantlistCount = profile?.wantlistCount

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center pb-4 sm:hidden">
      {/* Soft fade so page text doesn't run under the pill */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background via-background/80 to-transparent"
      />
      <nav className="relative flex items-center gap-1 overflow-hidden rounded-full border border-border bg-card/90 px-2 py-1.5 shadow-[0_8px_24px_rgb(0_0_0/0.12)] backdrop-blur-lg">
        {/* Hash-aware, so About (/#liner-notes) isn't also Home */}
        <Link
          to="/"
          activeOptions={{ includeHash: true }}
          className={TAB_CLASSES}
        >
          <HomeIcon className="size-4 coarse:size-6" />
          <span className={TAB_LABEL_CLASSES}>Home</span>
        </Link>
        {user && (
          <>
            {/* Same order as the Header nav */}
            <Link to="/search" className={TAB_CLASSES}>
              <SearchIcon className="size-4 coarse:size-6" />
              <span className={TAB_LABEL_CLASSES}>Search</span>
            </Link>
            <Link to="/collection" className={TAB_CLASSES}>
              <CollectionIcon className="size-4 coarse:size-6" />
              <span className={TAB_LABEL_CLASSES}>Collection</span>
              <CountBadge count={collectionCount} />
            </Link>
            <Link to="/wantlist" className={TAB_CLASSES}>
              <WantlistIcon className="size-4 coarse:size-6" />
              <span className={TAB_LABEL_CLASSES}>Wantlist</span>
              <CountBadge count={wantlistCount} />
            </Link>
          </>
        )}
        {/* The liner notes, at the foot of the landing page (no Header nav on
            mobile); signed in, there's no landing page */}
        {!user && (
          <Link
            to="/"
            hash="liner-notes"
            activeOptions={{ includeHash: true }}
            className={TAB_CLASSES}
          >
            <Info className="size-4 coarse:size-6" />
            <span className={TAB_LABEL_CLASSES}>About</span>
          </Link>
        )}
      </nav>
    </div>
  )
}
