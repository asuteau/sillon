import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { handleOAuthCallback, initiateOAuth } from './auth.api'

// Run server fn handlers directly: no Start runtime in unit tests
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    const builder = {
      inputValidator: () => builder,
      handler: (fn: unknown) => fn,
    }
    return builder
  },
}))

const update = vi.fn()
vi.mock('#/services/session.server', () => ({
  useAppSession: async () => ({ data: {}, update }),
}))

const setCookie = vi.fn()
vi.mock('@tanstack/react-start/server', () => ({
  setCookie: (...args: unknown[]) => setCookie(...args),
  getCookie: () => undefined,
}))

beforeEach(() => {
  vi.stubEnv('SILLON_MOCK', '1')
  vi.stubEnv('NODE_ENV', 'development')
  vi.stubEnv('PUBLIC_URL', 'http://localhost:3000')
  vi.stubGlobal('fetch', vi.fn())
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  update.mockClear()
  setCookie.mockClear()
})

describe('mock mode login', () => {
  it('sends the login straight to the callback, without Discogs', async () => {
    const url = await initiateOAuth()
    expect(url).toMatch(/^http:\/\/localhost:3000\/auth\/callback\?/)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('creates the fake session and an isolated mock session cookie', async () => {
    await expect(
      handleOAuthCallback({ data: { oauth_token: 't', oauth_verifier: 'v' } }),
    ).rejects.toMatchObject({ options: { to: '/' } })

    expect(fetch).not.toHaveBeenCalled()
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        accessToken: expect.any(String),
        discogsUsername: 'mock-user',
      }),
    )
    expect(setCookie).toHaveBeenCalledWith(
      'sillon-mock-session',
      expect.any(String),
      expect.anything(),
    )
  })
})
