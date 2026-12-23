import { beforeEach, describe, expect, it } from 'vitest'

import { getMockState, resetMockState } from './mock-discogs.server'
import { mockDeezerCover } from './mock-deezer.server'

beforeEach(() => {
  resetMockState('s')
})

describe('mockDeezerCover', () => {
  it('returns a deterministic local image, no network', async () => {
    const real = globalThis.fetch
    globalThis.fetch = () => {
      throw new Error('network')
    }
    try {
      const a = await mockDeezerCover(['Talk Talk'], 'Spirit of Eden', 's')
      const b = await mockDeezerCover(['Talk Talk'], 'Spirit of Eden', 's')
      expect(a).toMatch(/^data:image\/svg\+xml/)
      expect(a).toBe(b)
    } finally {
      globalThis.fetch = real
    }
  })

  it('differs between records', async () => {
    expect(await mockDeezerCover(['A'], 'One', 's')).not.toBe(
      await mockDeezerCover(['B'], 'Two', 's'),
    )
  })

  it('finds no cover for a Release seeded without one', async () => {
    const bare = getMockState('s').collection.find(
      (c) => c.basic_information.cover_image === '',
    )!.basic_information
    expect(
      await mockDeezerCover(
        bare.artists.map((a) => a.name),
        bare.title,
        's',
      ),
    ).toBeNull()
  })
})

describe('mockDeezerCover no-cover check', () => {
  it('needs the artist credit to match too', async () => {
    const state = getMockState('s')
    const noCover = state.catalog.find((r) => !r.hasCover)!
    expect(
      await mockDeezerCover(
        [noCover.artists[0]?.name ?? ''],
        noCover.title,
        's',
      ),
    ).toBeNull()
    expect(
      await mockDeezerCover(['Someone Else Entirely'], noCover.title, 's'),
    ).toMatch(/^data:image\/svg\+xml/)
  })
})
