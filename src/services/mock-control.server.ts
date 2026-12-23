/**
 * The `/__mock/*` control surface (ADR 0006, docs/mock-mode.md): the one way
 * any driver resets, inspects or signs in the mock. Route files only call
 * `handleMockControl`; everything is scoped to the caller's mock session.
 */

import { getMockState, resetMockState } from './mock-discogs.server'
import {
  DEFAULT_MOCK_SESSION,
  isMockMode,
  MOCK_SESSION_COOKIE,
} from './mock-mode.server'
import { DEFAULT_SCENARIO, scenarioNames } from './mock-scenarios.server'

export interface MockControlDeps {
  enabled: boolean
  /** Sign in a fresh mock user; `cookies` are extra Set-Cookie values to forward */
  login: () => Promise<{ sessionId: string; cookies?: string[] }>
}

const defaultDeps = (): MockControlDeps => ({
  enabled: isMockMode(),
  login: async () => {
    const { loginMockUser } = await import('./mock-login.server')
    const { useAppSession } = await import('./session.server')
    return { sessionId: await loginMockUser(await useAppSession()) }
  },
})

const notFound = () => new Response('Not found', { status: 404 })
const badRequest = (message: string) => new Response(message, { status: 400 })

const sessionIdOf = (request: Request): string => {
  const header = request.headers.get('cookie') ?? ''
  for (const part of header.split(';')) {
    const [name, ...value] = part.trim().split('=')
    if (name === MOCK_SESSION_COOKIE && value.length > 0) {
      const raw = value.join('=')
      try {
        return decodeURIComponent(raw) || DEFAULT_MOCK_SESSION
      } catch {
        return raw
      }
    }
  }
  return DEFAULT_MOCK_SESSION
}

const intParam = (value: string | null): number | undefined | null => {
  if (value === null || value === '') return undefined
  const n = Number(value)
  return Number.isInteger(n) && n >= 0 ? n : null
}

const reset = (request: Request, url: URL) => {
  const scenario = url.searchParams.get('scenario') || DEFAULT_SCENARIO
  if (!scenarioNames().includes(scenario)) {
    return badRequest(
      `Unknown scenario "${scenario}" (known: ${scenarioNames().join(', ')})`,
    )
  }
  const seed = intParam(url.searchParams.get('seed'))
  const size = intParam(url.searchParams.get('size'))
  if (seed === null) return badRequest('seed must be a non-negative integer')
  if (size === null) return badRequest('size must be a non-negative integer')

  const sessionId = sessionIdOf(request)
  const state = resetMockState(sessionId, scenario, { seed, size })
  return Response.json({
    scenario,
    sessionId,
    collection: state.collection.length,
    wantlist: state.wantlist.length,
  })
}

const CONTROL_ROUTES = ['reset', 'state', 'login'] as const
const METHOD: Record<(typeof CONTROL_ROUTES)[number], string> = {
  reset: 'POST',
  state: 'GET',
  login: 'POST',
}

export const handleMockControl = async (
  request: Request,
  deps: MockControlDeps = defaultDeps(),
): Promise<Response> => {
  if (!deps.enabled) return notFound()

  const url = new URL(request.url)
  const name = CONTROL_ROUTES.find((n) => url.pathname === `/__mock/${n}`)
  if (!name) return notFound()
  if (request.method !== METHOD[name]) {
    return new Response('Method not allowed', {
      status: 405,
      headers: { allow: METHOD[name] },
    })
  }

  switch (name) {
    case 'reset':
      return reset(request, url)
    case 'state':
      return Response.json(getMockState(sessionIdOf(request)))
    case 'login': {
      const { sessionId, cookies = [] } = await deps.login()
      const headers = new Headers()
      for (const cookie of cookies) headers.append('set-cookie', cookie)
      return Response.json({ sessionId }, { headers })
    }
  }
}
