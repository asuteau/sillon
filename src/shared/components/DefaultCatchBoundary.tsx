import type { ErrorComponentProps } from '@tanstack/react-router'

import { Button, buttonVariants } from '#/shared/components/ui/button'
import {
  ErrorComponent,
  Link,
  rootRouteId,
  useMatch,
  useRouter,
} from '@tanstack/react-router'

export function DefaultCatchBoundary({ error }: ErrorComponentProps) {
  const router = useRouter()
  const isRoot = useMatch({
    strict: false,
    select: (state) => state.id === rootRouteId,
  })

  console.error(error)

  return (
    <div className="min-w-0 flex-1 p-4 flex flex-col items-center justify-center gap-6">
      <ErrorComponent error={error} />
      <div className="flex gap-2 items-center flex-wrap">
        <Button
          onClick={() => {
            router.invalidate()
          }}
        >
          Try again
        </Button>
        {isRoot ? (
          <Link to="/" className={buttonVariants({ variant: 'outline' })}>
            Home
          </Link>
        ) : (
          <Link
            to="/"
            className={buttonVariants({ variant: 'outline' })}
            onClick={(e) => {
              e.preventDefault()
              window.history.back()
            }}
          >
            Go back
          </Link>
        )}
      </div>
    </div>
  )
}
