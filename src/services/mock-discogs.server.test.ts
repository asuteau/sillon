import { beforeEach, describe, expect, it } from 'vitest'

import {
  adoptDefaultMockState,
  getMockState,
  mockDiscogsRequest,
  MOCK_USERNAME,
  resetMockState,
} from './mock-discogs.server'
import { NotMockedError } from './mock-http.server'

const API = 'https://api.discogs.com'

beforeEach(() => {
  resetMockState('a')
  resetMockState('b')
  resetMockState('default')
})

describe('mockDiscogsRequest', () => {
  it('serves the profile of the fake user', async () => {
    const res = await mockDiscogsRequest(
      `${API}/users/${MOCK_USERNAME}`,
      {},
      'a',
    )
    expect(res.ok).toBe(true)
    expect(await res.json()).toMatchObject({
      username: MOCK_USERNAME,
      num_collection: getMockState('a').collection.length,
      num_wantlist: getMockState('a').wantlist.length,
      curr_abbr: 'EUR',
    })
  })

  it('fails with a not mocked error for unknown endpoints', async () => {
    await expect(
      mockDiscogsRequest(`${API}/labels/1`, {}, 'a'),
    ).rejects.toThrow(NotMockedError)
    await expect(
      mockDiscogsRequest(`${API}/labels/1`, {}, 'a'),
    ).rejects.toThrow(/not mocked/i)
  })

  it('never calls the real fetch', async () => {
    const real = globalThis.fetch
    globalThis.fetch = () => {
      throw new Error('real fetch called')
    }
    try {
      await mockDiscogsRequest(`${API}/users/${MOCK_USERNAME}`, {}, 'a')
    } finally {
      globalThis.fetch = real
    }
  })

  it('isolates state per session', () => {
    getMockState('a').user.currency = 'USD'
    expect(getMockState('b').user.currency).toBe('EUR')
    resetMockState('a')
    expect(getMockState('a').user.currency).toBe('EUR')
  })
})

describe('adoptDefaultMockState', () => {
  it('moves the default session state to the new id, default stays pristine', () => {
    resetMockState('default', 'empty')
    adoptDefaultMockState('ctx-a')
    expect(getMockState('ctx-a').collection).toEqual([])
    expect(getMockState('default').collection.length).toBeGreaterThan(0)
  })
})
