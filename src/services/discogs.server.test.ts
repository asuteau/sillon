import { afterEach, describe, expect, it, vi } from 'vitest'

import { discogsRequest } from './discogs.server'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('discogsRequest in mock mode', () => {
  it('answers from memory and never calls fetch', async () => {
    vi.stubEnv('SILLON_MOCK', '1')
    vi.stubEnv('NODE_ENV', 'development')
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    const res = await discogsRequest('https://api.discogs.com/users/mock-user')

    expect(res.ok).toBe(true)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('rejects unmocked endpoints instead of reaching Discogs', async () => {
    vi.stubEnv('SILLON_MOCK', '1')
    vi.stubEnv('NODE_ENV', 'development')
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    await expect(
      discogsRequest('https://api.discogs.com/database/search?q=x'),
    ).rejects.toThrow(/not mocked/i)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('refuses mock mode in production', async () => {
    vi.stubEnv('SILLON_MOCK', '1')
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubGlobal('fetch', vi.fn())

    await expect(
      discogsRequest('https://api.discogs.com/users/x'),
    ).rejects.toThrow(/production/i)
  })
})
