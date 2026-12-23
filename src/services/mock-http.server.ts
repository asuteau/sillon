/**
 * Leaf helpers shared by the mock Discogs modules: JSON responses, Discogs'
 * pagination, the not-mocked error. Imports nothing from the mock, so route
 * modules and `mock-discogs.server.ts` can both use it without a cycle.
 */

export class NotMockedError extends Error {
  constructor(method: string, path: string) {
    super(`Discogs endpoint not mocked: ${method} ${path}`)
    this.name = 'NotMockedError'
  }
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

const intParam = (value: string | null, fallback: number) => {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

// Discogs' own page rules: 404 past the last page, one empty page when empty
export const paginate = <T>(items: T[], query: URLSearchParams) => {
  const perPage = Math.min(intParam(query.get('per_page'), 50), 100)
  const page = intParam(query.get('page'), 1)
  const pages = Math.max(1, Math.ceil(items.length / perPage))
  if (page > pages) return null
  return {
    items: items.slice((page - 1) * perPage, page * perPage),
    pagination: { page, pages, items: items.length, per_page: perPage },
  }
}
