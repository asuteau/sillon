import { Link } from '@tanstack/react-router'

import { DISCOGS_NOTICE } from '#/shared/utils/legal'

// On every page, signed in or not. On mobile, the bottom padding clears the
// BottomNav.
export const Footer = () => (
  <footer className="mx-auto w-full max-w-270 px-4 pt-4 pb-20 sm:pt-6 sm:pb-8">
    {/* Mobile: one text block with Legal trailing the notice (saves a line);
        sm+: notice and Legal side by side */}
    <div className="type-catalogue border-t border-border pt-4 text-[10px] leading-snug text-muted-foreground sm:flex sm:items-start sm:justify-between sm:gap-8 sm:pt-6 sm:text-[11px]">
      <p className="m-0 inline max-w-[60ch] sm:block">{DISCOGS_NOTICE}</p>
      <Link
        to="/legal"
        className="ml-1.5 shrink-0 text-muted-foreground no-underline hover:text-foreground hover:underline sm:ml-0"
      >
        Legal
      </Link>
    </div>
  </footer>
)
