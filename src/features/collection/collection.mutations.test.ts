import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getLastRateLimit } from '#/services/discogs.server'
import {
  addToWantlist,
  removeFromWantlist,
} from '#/features/wantlist/wantlist.mutations'

import { addToCollection, removeFromCollection } from './collection.mutations'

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

vi.mock('#/services/session.server', () => ({
  useAppSession: async () => ({
    data: {
      accessToken: 't',
      accessTokenSecret: 's',
      discogsUsername: 'me',
    },
  }),
}))

// Distinct per call so a stale value from an earlier test can't pass
let used = 0

const json = (body: unknown) => {
  used += 1
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      'X-Discogs-Ratelimit': '60',
      'X-Discogs-Ratelimit-Used': String(used),
      'X-Discogs-Ratelimit-Remaining': String(60 - used),
    },
  })
}

describe('Discogs mutations go through discogsRequest', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.includes('/instances') || url.includes('/wants/')
          ? json({ id: 1, rating: 0, basic_information: {} })
          : url.includes('/collection/releases/')
            ? json({ releases: [{ instance_id: 5, folder_id: 1 }] })
            : json({ instance_id: 5 }),
      ),
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  it.each([
    ['addToCollection', () => addToCollection({ data: { releaseId: 1 } })],
    [
      'removeFromCollection',
      () => removeFromCollection({ data: { releaseId: 1 } }),
    ],
    [
      'removeFromWantlist',
      () => removeFromWantlist({ data: { releaseId: 1 } }),
    ],
    [
      'addToWantlist',
      () => addToWantlist({ data: { releaseId: 1 } }).catch(() => null),
    ],
  ])('%s records rate-limit headers', async (_name, run) => {
    await run()
    expect(getLastRateLimit()?.used).toBe(used)
  })
})
