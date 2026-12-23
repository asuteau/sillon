/**
 * In-memory Discogs behind the `discogsRequest` seam (ADR 0006).
 *
 * Interface: `mockDiscogsRequest(url, init, sessionId)` dispatches to a route
 * table; `getMockState` / `resetMockState` own the per-session store. Add an
 * endpoint by adding one entry to `routes`. Anything unmatched throws
 * NotMockedError and never reaches the real Discogs.
 */

export const MOCK_USERNAME = 'mock-user'

export interface MockState {
  user: { username: string; currency: string }
  collection: unknown[]
  wantlist: unknown[]
}

const initialState = (): MockState => {
  return {
    user: { username: MOCK_USERNAME, currency: 'EUR' },
    collection: [],
    wantlist: [],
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

export const resetMockState = (sessionId: string): MockState => {
  const state = initialState()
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
