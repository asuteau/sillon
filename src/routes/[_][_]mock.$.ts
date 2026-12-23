import { createFileRoute } from '@tanstack/react-router'

// Dev-only control surface (ADR 0006); 404s unless SILLON_MOCK=1
const control = async ({ request }: { request: Request }) => {
  const { handleMockControl } = await import('#/services/mock-control.server')
  return handleMockControl(request)
}

export const Route = createFileRoute('/__mock/$')({
  server: {
    handlers: { ANY: control },
  },
})
