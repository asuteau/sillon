import { beforeEach, describe, expect, it } from 'vitest'

import {
  WantlistItemSchema,
  WantlistPageSchema,
} from '#/features/wantlist/wantlist.schema'

import {
  getMockState,
  mockDiscogsRequest,
  MOCK_USERNAME,
  resetMockState,
} from './mock-discogs.server'

const USER = `https://api.discogs.com/users/${MOCK_USERNAME}`
const WANTS = `${USER}/wants`

const call = (url: string, method = 'GET') =>
  mockDiscogsRequest(url, { method }, 's')
const wants = async (query = '') =>
  WantlistPageSchema.parse(await (await call(`${WANTS}?${query}`)).json())
const profile = async () => (await call(USER)).json()

beforeEach(() => {
  resetMockState('s')
})

describe('wantlist list', () => {
  it('parses with the real schema and reports pagination', async () => {
    const res = await wants('per_page=100&page=1')
    const total = getMockState('s').wantlist.length
    expect(res.wants).toHaveLength(total)
    expect(res.pagination).toEqual({ page: 1, pages: 1, items: total })
  })

  it('pages without repeats and 404s past the last page', async () => {
    const first = await wants('per_page=2&page=1')
    const second = await wants('per_page=2&page=2')
    expect(first.pagination.pages).toBe(2)
    const ids = [...first.wants, ...second.wants].map((w) => w.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect((await call(`${WANTS}?per_page=2&page=9`)).status).toBe(404)
  })

  it('sorts by title and by date added', async () => {
    const byTitle = (await wants('sort=title&sort_order=asc')).wants.map(
      (w) => w.basic_information.title,
    )
    expect(byTitle).toEqual([...byTitle].sort((a, b) => a.localeCompare(b)))
    const added = (await wants('sort=added&sort_order=desc')).wants.map((w) =>
      Date.parse(w.date_added),
    )
    expect(added).toEqual([...added].sort((a, b) => b - a))
  })
})

describe('wantlist mutations', () => {
  const unwanted = () => {
    const { catalog, wantlist } = getMockState('s')
    const wanted = new Set(wantlist.map((w) => w.id))
    return catalog.find((r) => !wanted.has(r.id))!
  }

  it('adds a want that sticks and moves the profile count', async () => {
    const before = (await profile()).num_wantlist
    const release = unwanted()
    const res = await call(`${WANTS}/${release.id}`, 'PUT')
    expect(res.status).toBe(201)
    expect(WantlistItemSchema.parse(await res.json()).id).toBe(release.id)
    expect((await wants('per_page=100')).wants.map((w) => w.id)).toContain(
      release.id,
    )
    expect((await profile()).num_wantlist).toBe(before + 1)
  })

  it('treats adding a wanted Release as a no-op', async () => {
    const [{ id }] = getMockState('s').wantlist
    const before = getMockState('s').wantlist.length
    expect((await call(`${WANTS}/${id}`, 'PUT')).status).toBe(200)
    expect(getMockState('s').wantlist).toHaveLength(before)
  })

  it('answers 404 for an unknown Release', async () => {
    expect((await call(`${WANTS}/999999999`, 'PUT')).status).toBe(404)
    expect((await call(`${WANTS}/999999999`, 'DELETE')).status).toBe(404)
  })

  it('removes a want and moves the profile count', async () => {
    const [{ id }] = getMockState('s').wantlist
    const before = (await profile()).num_wantlist
    expect((await call(`${WANTS}/${id}`, 'DELETE')).status).toBe(204)
    expect((await wants('per_page=100')).wants.map((w) => w.id)).not.toContain(
      id,
    )
    expect((await profile()).num_wantlist).toBe(before - 1)
  })

  it('keeps a Fulfilled want until it is removed, then both lists agree', async () => {
    // An open want gets its Copy added: the want stays, so the app can suggest
    // removing it (the suggestion is client-side, from the two lists)
    const { collection, wantlist } = getMockState('s')
    const owned = new Set(collection.map((c) => c.id))
    const open = wantlist.find((w) => !owned.has(w.id))!
    const added = await call(
      `${USER}/collection/folders/1/releases/${open.id}`,
      'POST',
    )
    expect(added.status).toBe(201)
    const state = getMockState('s')
    expect(state.collection.some((c) => c.id === open.id)).toBe(true)
    expect(state.wantlist.some((w) => w.id === open.id)).toBe(true)

    await call(`${WANTS}/${open.id}`, 'DELETE')
    const body = await profile()
    expect(state.wantlist.some((w) => w.id === open.id)).toBe(false)
    expect(state.collection.some((c) => c.id === open.id)).toBe(true)
    expect(body.num_wantlist).toBe(state.wantlist.length)
    expect(body.num_collection).toBe(state.collection.length)
  })
})
