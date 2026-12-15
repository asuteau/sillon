import { Link } from '@tanstack/react-router'

import { Button, buttonVariants } from '#/shared/components/ui/button'

export function NotFound({ children }: { children?: React.ReactNode }) {
  return (
    <div className="space-y-2 p-2">
      <div className="text-gray-600 dark:text-gray-400">
        {children || <p>The page you are looking for does not exist.</p>}
      </div>
      <p className="flex items-center gap-2 flex-wrap">
        <Button onClick={() => window.history.back()}>Go back</Button>
        <Link to="/" className={buttonVariants({ variant: 'outline' })}>
          Start over
        </Link>
      </p>
    </div>
  )
}
