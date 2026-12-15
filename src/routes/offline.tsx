import { createFileRoute } from '@tanstack/react-router'
import { WifiOff } from 'lucide-react'

import { Button } from '#/shared/components/ui/button'

export const Route = createFileRoute('/offline')({
  component: OfflinePage,
})

function OfflinePage() {
  const handleRetry = () => window.location.reload()

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-8 text-center">
      <WifiOff size={48} className="text-muted-foreground" />
      <h1 className="text-xl font-semibold">You're offline</h1>
      <p className="max-w-xs text-sm text-muted-foreground">
        Your collection is available if it was loaded during your last session.
      </p>
      <Button onClick={handleRetry} className="mt-2">
        ↺ Try again
      </Button>
    </div>
  )
}
