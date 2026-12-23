/**
 * Wantlist endpoints of the in-memory Discogs. Registered into the route
 * table of `mock-discogs.server.ts`; mutations change the caller's store, so
 * the profile counts (read from the same store) stay consistent.
 */

import {
  resolveListSort,
  SORT_KEYS,
  sortRecords,
} from '#/shared/utils/list-sort'

import { json, paginate } from './mock-discogs.server'
import type { MockState } from './mock-discogs.server'
import { toWantlistItem } from './mock-release.server'

const notFound = () => json({ message: 'Resource not found.' }, 404)

export const listWants = (state: MockState, query: URLSearchParams) => {
  const sort = SORT_KEYS.find((k) => k === query.get('sort'))
  const order = query.get('sort_order') === 'asc' ? 'asc' : 'desc'
  const page = paginate(
    sortRecords(state.wantlist, resolveListSort({ sort, order })),
    query,
  )
  if (!page) return notFound()
  return json({ pagination: page.pagination, wants: page.items })
}

// Discogs' PUT is idempotent: wanting a wanted Release returns it unchanged
export const addWant = (state: MockState, releaseId: string) => {
  const existing = state.wantlist.find((w) => String(w.id) === releaseId)
  if (existing) return json(existing)
  const release = state.catalog.find((r) => String(r.id) === releaseId)
  if (!release) return notFound()
  const want = toWantlistItem(release, new Date().toISOString())
  state.wantlist.push(want)
  return json(want, 201)
}

export const removeWant = (state: MockState, releaseId: string) => {
  const at = state.wantlist.findIndex((w) => String(w.id) === releaseId)
  if (at === -1) return notFound()
  state.wantlist.splice(at, 1)
  return new Response(null, { status: 204 })
}
