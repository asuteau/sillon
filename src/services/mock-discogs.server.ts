/**
 * In-memory Discogs behind the `discogsRequest` seam (ADR 0006).
 *
 * Interface: `mockDiscogsRequest(url, init, sessionId)` dispatches to a route
 * table; `getMockState` / `resetMockState` own the per-session store. Add an
 * endpoint by adding one entry to `routes`. Anything unmatched throws
 * NotMockedError and never reaches the real Discogs.
 */

import type { CollectionRelease } from '#/features/collection/collection.schema'
import type { WantlistItem } from '#/features/wantlist/wantlist.schema'
import { sortRecords, resolveListSort } from '#/shared/utils/list-sort'

import {
  toCollectionRelease,
  toReleaseDetail,
  toWantlistItem,
} from './mock-release.server'
import type { MockRelease } from './mock-release.server'
import { DEFAULT_SCENARIO, loadScenario } from './mock-scenarios.server'
import type { ScenarioOptions } from './mock-scenarios.server'
import { addWant, listWants, removeWant } from './mock-wantlist.server'
import { searchRoutes } from './mock-search.server'

export const MOCK_USERNAME = 'mock-user'

export interface MockState {
  user: { username: string; currency: string }
  /** Every Release the scenario knows, owned or not */
  catalog: MockRelease[]
  collection: CollectionRelease[]
  wantlist: WantlistItem[]
  nextInstanceId: number
}

const initialState = (
  scenarioName: string = DEFAULT_SCENARIO,
  options?: ScenarioOptions,
): MockState => {
  const scenario = loadScenario(scenarioName, options)
  const byId = new Map(scenario.releases.map((r) => [r.id, r]))
  const known = (id: number): MockRelease => {
    const found = byId.get(id)
    if (!found) throw new Error(`Scenario references unknown Release ${id}`)
    return found
  }
  return {
    user: { username: MOCK_USERNAME, currency: 'EUR' },
    catalog: scenario.releases,
    collection: scenario.copies.map((c) =>
      toCollectionRelease(known(c.releaseId), c),
    ),
    wantlist: scenario.wants.map((w) =>
      toWantlistItem(known(w.releaseId), w.dateAdded),
    ),
    nextInstanceId:
      Math.max(0, ...scenario.copies.map((c) => c.instanceId)) + 1,
  }
}

const sessions = new Map<string, MockState>()

export const getMockState = (sessionId: string): MockState => {
  let state = sessions.get(sessionId)
  if (!state) {
    state = initialState()
    sessions.set(sessionId, state)
  }
  return state
}

export const resetMockState = (
  sessionId: string,
  scenario?: string,
  options?: ScenarioOptions,
): MockState => {
  const state = initialState(scenario, options)
  sessions.set(sessionId, state)
  return state
}

export class NotMockedError extends Error {
  constructor(method: string, path: string) {
    super(`Discogs endpoint not mocked: ${method} ${path}`)
    this.name = 'NotMockedError'
  }
}

interface RouteContext {
  state: MockState
  params: Record<string, string>
  query: URLSearchParams
  body: unknown
}

type Handler = (ctx: RouteContext) => Response

interface Route {
  method: string
  pattern: RegExp
  paramNames: string[]
  handler: Handler
}

const route = (method: string, path: string, handler: Handler): Route => {
  const paramNames: string[] = []
  const source = path.replace(/:(\w+)/g, (_, name: string) => {
    paramNames.push(name)
    return '([^/]+)'
  })
  return { method, pattern: new RegExp(`^${source}$`), paramNames, handler }
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

const notFound = () => json({ message: 'Resource not found.' }, 404)

const SORT_KEYS = ['added', 'artist', 'title', 'year'] as const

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

const sortedCollection = (state: MockState, query: URLSearchParams) => {
  const key = SORT_KEYS.find((k) => k === query.get('sort'))
  const order = query.get('sort_order') === 'asc' ? 'asc' : 'desc'
  return sortRecords(state.collection, resolveListSort({ sort: key, order }))
}

const findRelease = (state: MockState, id: string) =>
  state.catalog.find((r) => String(r.id) === id)

// Deterministic stand-in prices, a function of the Release id alone
const basePrice = (releaseId: number) => 8 + ((releaseId * 7) % 35)

const CONDITIONS = [
  ['Mint (M)', 1.6],
  ['Near Mint (NM or M-)', 1.4],
  ['Very Good Plus (VG+)', 1.1],
  ['Very Good (VG)', 0.8],
  ['Good Plus (G+)', 0.5],
  ['Good (G)', 0.35],
  ['Fair (F)', 0.2],
  ['Poor (P)', 0.1],
] as const

const money = (currency: string, amount: number) =>
  `${currency === 'EUR' ? '€' : '$'}${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

const routes: Route[] = [
  route('GET', '/users/:username', ({ state }) =>
    json({
      username: state.user.username,
      curr_abbr: state.user.currency,
      location: 'Paris, France',
      num_collection: state.collection.length,
      num_wantlist: state.wantlist.length,
    }),
  ),

  route(
    'GET',
    '/users/:username/collection/folders/:folder/releases',
    ({ state, params, query }) => {
      if (params.folder !== '0' && params.folder !== '1') return notFound()
      const page = paginate(sortedCollection(state, query), query)
      if (!page) return notFound()
      return json({ pagination: page.pagination, releases: page.items })
    },
  ),

  // Every Copy of one Release
  route(
    'GET',
    '/users/:username/collection/releases/:releaseId',
    ({ state, params }) => {
      const copies = state.collection.filter(
        (c) => String(c.id) === params.releaseId,
      )
      return json({
        pagination: { page: 1, pages: 1, items: copies.length, per_page: 50 },
        releases: copies,
      })
    },
  ),

  route(
    'POST',
    '/users/:username/collection/folders/:folder/releases/:releaseId',
    ({ state, params }) => {
      const release = findRelease(state, params.releaseId)
      if (!release) return notFound()
      const instanceId = state.nextInstanceId++
      state.collection.push(
        toCollectionRelease(release, {
          instanceId,
          releaseId: release.id,
          dateAdded: new Date().toISOString(),
        }),
      )
      return json(
        {
          instance_id: instanceId,
          resource_url: `https://api.discogs.com/users/${state.user.username}/collection/folders/1/releases/${release.id}/instances/${instanceId}`,
        },
        201,
      )
    },
  ),

  route(
    'DELETE',
    '/users/:username/collection/folders/:folder/releases/:releaseId/instances/:instanceId',
    ({ state, params }) => {
      const at = state.collection.findIndex(
        (c) =>
          String(c.instance_id) === params.instanceId &&
          String(c.id) === params.releaseId,
      )
      if (at === -1) return notFound()
      state.collection.splice(at, 1)
      return new Response(null, { status: 204 })
    },
  ),

  route('GET', '/users/:username/collection/value', ({ state }) => {
    const total = state.collection.reduce((sum, c) => sum + basePrice(c.id), 0)
    const { currency } = state.user
    return json({
      minimum: money(currency, total * 0.6),
      median: money(currency, total),
      maximum: money(currency, total * 1.7),
    })
  }),

  // Wantlist (handlers in mock-wantlist.server.ts)
  route('GET', '/users/:username/wants', ({ state, query }) =>
    listWants(state, query),
  ),
  route('PUT', '/users/:username/wants/:releaseId', ({ state, params }) =>
    addWant(state, params.releaseId),
  ),
  route('DELETE', '/users/:username/wants/:releaseId', ({ state, params }) =>
    removeWant(state, params.releaseId),
  ),

  route('GET', '/releases/:releaseId', ({ state, params }) => {
    const release = findRelease(state, params.releaseId)
    return release ? json(toReleaseDetail(release)) : notFound()
  }),

  route('GET', '/marketplace/stats/:releaseId', ({ state, params }) => {
    const release = findRelease(state, params.releaseId)
    if (!release) return notFound()
    return json({
      lowest_price: {
        currency: state.user.currency,
        value: basePrice(release.id),
      },
      num_for_sale: 1 + (release.id % 9),
      blocked_from_sale: false,
    })
  }),

  route(
    'GET',
    '/marketplace/price_suggestions/:releaseId',
    ({ state, params }) => {
      const release = findRelease(state, params.releaseId)
      if (!release) return notFound()
      return json(
        Object.fromEntries(
          CONDITIONS.map(([label, factor]) => [
            label,
            {
              currency: state.user.currency,
              value: Math.round(basePrice(release.id) * factor * 100) / 100,
            },
          ]),
        ),
      )
    },
  ),

  ...searchRoutes.map(([method, path, handler]) =>
    route(method, path, handler),
  ),
]

export const mockDiscogsRequest = async (
  url: string,
  init: RequestInit = {},
  sessionId: string,
): Promise<Response> => {
  const { pathname, searchParams } = new URL(url)
  const method = (init.method ?? 'GET').toUpperCase()

  for (const r of routes) {
    if (r.method !== method) continue
    const match = r.pattern.exec(pathname)
    if (!match) continue
    const params = Object.fromEntries(
      r.paramNames.map((name, i) => [name, decodeURIComponent(match[i + 1])]),
    )
    let body: unknown
    if (typeof init.body === 'string' && init.body) {
      try {
        body = JSON.parse(init.body)
      } catch {
        body = init.body
      }
    }
    return r.handler({
      state: getMockState(sessionId),
      params,
      query: searchParams,
      body,
    })
  }

  throw new NotMockedError(method, pathname)
}
