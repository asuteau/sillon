import { beforeEach, describe, expect, it } from 'vitest'

import {
  CollectionPageSchema,
  CollectionValueSchema,
} from '#/features/collection/collection.schema'
import { ReleaseDetailSchema } from '#/features/search/search.schema'
import {
  MarketplaceStatsSchema,
  PriceSuggestionsSchema,
} from '#/features/marketplace/marketplace.schema'

import {
  getMockState,
  mockDiscogsRequest,
  MOCK_USERNAME,
  resetMockState,
} from './mock-discogs.server'

const API = 'https://api.discogs.com'
const USER = `${API}/users/${MOCK_USERNAME}`
const LIST = `${USER}/collection/folders/0/releases`

const get = (url: string) => mockDiscogsRequest(url, {}, 's')
const page = async (query: string) =>
  CollectionPageSchema.parse(await (await get(`${LIST}?${query}`)).json())

beforeEach(() => {
  resetMockState('s')
})

describe('collection list', () => {
  it('parses with the real schema and reports pagination', async () => {
    const res = await page('per_page=10&page=1')
    const total = getMockState('s').collection.length
    expect(res.releases).toHaveLength(10)
    expect(res.pagination).toEqual({
      page: 1,
      pages: Math.ceil(total / 10),
      items: total,
    })
  })

  it('pages through the whole collection without repeats', async () => {
    const { pagination } = await page('per_page=10&page=1')
    const ids: number[] = []
    for (let p = 1; p <= pagination.pages; p++) {
      ids.push(
        ...(await page(`per_page=10&page=${p}`)).releases.map(
          (r) => r.instance_id,
        ),
      )
    }
    expect(ids).toHaveLength(pagination.items)
    expect(new Set(ids).size).toBe(pagination.items)
  })

  it('answers 404 past the last page, like Discogs', async () => {
    const res = await get(`${LIST}?per_page=10&page=99`)
    expect(res.status).toBe(404)
  })

  it('sorts by date added, newest first', async () => {
    const { releases } = await page('sort=added&sort_order=desc&per_page=100')
    const dates = releases.map((r) => Date.parse(r.date_added))
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })

  it('sorts by year ascending', async () => {
    const { releases } = await page('sort=year&sort_order=asc&per_page=100')
    const years = releases.map((r) => r.basic_information.year)
    expect(years).toEqual([...years].sort((a, b) => a - b))
  })

  it('sorts by title', async () => {
    const { releases } = await page('sort=title&sort_order=asc&per_page=100')
    const titles = releases.map((r) => r.basic_information.title)
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)))
  })

  it('serves an empty collection as one empty page', async () => {
    getMockState('s').collection = []
    expect(await page('per_page=1&page=1')).toEqual({
      releases: [],
      pagination: { page: 1, pages: 1, items: 0 },
    })
  })
})

describe('default scenario edge cases', () => {
  it('has about thirty Releases', () => {
    const n = getMockState('s').collection.length
    expect(n).toBeGreaterThanOrEqual(28)
    expect(n).toBeLessThanOrEqual(36)
  })

  it('holds a Release as two Copies', () => {
    const counts = new Map<number, number>()
    for (const c of getMockState('s').collection)
      counts.set(c.id, (counts.get(c.id) ?? 0) + 1)
    expect([...counts.values()].some((n) => n >= 2)).toBe(true)
  })

  it('has a Release with no Master', () => {
    expect(
      getMockState('s').collection.some(
        (c) => c.basic_information.master_id === undefined,
      ),
    ).toBe(true)
  })

  it('has a CJK title or artist', () => {
    const cjk = /[\u3040-\u30ff\u4e00-\u9fff]/
    expect(
      getMockState('s').collection.some(
        (c) =>
          cjk.test(c.basic_information.title) ||
          c.basic_information.artists.some((a) => cjk.test(a.name)),
      ),
    ).toBe(true)
  })

  it('has a Release with no cover', () => {
    expect(
      getMockState('s').collection.some(
        (c) => c.basic_information.cover_image === '',
      ),
    ).toBe(true)
  })

  it('has a Fulfilled want: wantlisted Release also in the Collection', () => {
    const { collection, wantlist } = getMockState('s')
    const owned = new Set(collection.map((c) => c.id))
    expect(wantlist.some((w) => owned.has(w.id))).toBe(true)
  })

  it('keeps the profile counts in step with the store', async () => {
    const res = await get(USER)
    const body = await res.json()
    const { collection, wantlist } = getMockState('s')
    expect(body.num_collection).toBe(collection.length)
    expect(body.num_wantlist).toBe(wantlist.length)
  })
})

describe('instances and mutations', () => {
  it('lists the Copies of a Release', async () => {
    const dup = getMockState('s').collection.find(
      (c, _i, all) => all.filter((o) => o.id === c.id).length > 1,
    )!
    const res = await get(`${USER}/collection/releases/${dup.id}`)
    const body = await res.json()
    expect(body.releases.length).toBeGreaterThanOrEqual(2)
    expect(body.releases[0]).toMatchObject({
      instance_id: expect.any(Number),
      folder_id: 1,
    })
  })

  it('adds a Copy as the newest one', async () => {
    const releaseId = getMockState('s').catalog.find(
      (r) => !getMockState('s').collection.some((c) => c.id === r.id),
    )!.id
    const res = await mockDiscogsRequest(
      `${USER}/collection/folders/1/releases/${releaseId}`,
      { method: 'POST' },
      's',
    )
    expect(res.status).toBe(201)
    const { instance_id } = await res.json()
    const newest = await page('sort=added&sort_order=desc&per_page=1')
    expect(newest.releases[0]).toMatchObject({ id: releaseId, instance_id })
  })

  it('removes one Copy by instance', async () => {
    const [first] = getMockState('s').collection
    const before = getMockState('s').collection.length
    const res = await mockDiscogsRequest(
      `${USER}/collection/folders/${first.folder_id}/releases/${first.id}/instances/${first.instance_id}`,
      { method: 'DELETE' },
      's',
    )
    expect(res.status).toBe(204)
    expect(getMockState('s').collection).toHaveLength(before - 1)
  })
})

describe('record screen endpoints', () => {
  it('serves a Release detail the real schema parses', async () => {
    const [first] = getMockState('s').collection
    const detail = ReleaseDetailSchema.parse(
      await (await get(`${API}/releases/${first.id}`)).json(),
    )
    expect(detail.title).toBe(first.basic_information.title)
  })

  it('404s an unknown Release', async () => {
    expect((await get(`${API}/releases/1`)).status).toBe(404)
  })

  it('serves marketplace stats and price suggestions', async () => {
    const [first] = getMockState('s').collection
    MarketplaceStatsSchema.parse(
      await (await get(`${API}/marketplace/stats/${first.id}`)).json(),
    )
    const prices = PriceSuggestionsSchema.parse(
      await (
        await get(`${API}/marketplace/price_suggestions/${first.id}`)
      ).json(),
    )
    expect(Object.keys(prices).length).toBeGreaterThan(0)
  })

  it('serves a collection value in Discogs format', async () => {
    const value = CollectionValueSchema.parse(
      await (await get(`${USER}/collection/value`)).json(),
    )
    expect(value.median).toMatch(/^€[\d,]+\.\d{2}$/)
  })
})
