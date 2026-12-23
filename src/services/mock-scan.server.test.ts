import { beforeEach, describe, expect, it } from 'vitest'
import { z } from 'zod'

import { BarcodeMatchSchema } from '#/features/scan/scan.schema'
import { WantlistItemSchema } from '#/features/wantlist/wantlist.schema'

import {
  getMockState,
  mockDiscogsRequest,
  MOCK_USERNAME,
  NotMockedError,
  resetMockState,
} from './mock-discogs.server'
import {
  BARCODE_NOT_IN_COLLECTION,
  BARCODE_OWNED,
  BARCODE_UNKNOWN,
} from './mock-scenario-default.server'

const API = 'https://api.discogs.com'
const USER = `${API}/users/${MOCK_USERNAME}`

const call = (url: string, method = 'GET') =>
  mockDiscogsRequest(url, { method }, 's')
const lookup = async (barcode: string) => {
  const res = await call(
    `${API}/database/search?barcode=${barcode}&type=release&per_page=25`,
  )
  const { results } = z
    .object({ results: z.array(z.unknown()) })
    .parse(await res.json())
  return results.map((r) => BarcodeMatchSchema.parse(r))
}

beforeEach(() => {
  resetMockState('s')
})

describe('barcode lookup', () => {
  it('matches an owned Release and flags it in the Collection', async () => {
    const matches = await lookup(BARCODE_OWNED)
    expect(matches.length).toBeGreaterThan(0)
    expect(matches[0].title).toMatch(/ - /)
    expect(matches[0].user_data?.in_collection).toBe(true)
  })

  it('matches a Release not in the Collection', async () => {
    const matches = await lookup(BARCODE_NOT_IN_COLLECTION)
    expect(matches).toHaveLength(1)
    expect(matches[0].user_data).toEqual({
      in_collection: false,
      in_wantlist: false,
    })
  })

  it('returns no results for an unknown barcode', async () => {
    expect(await lookup(BARCODE_UNKNOWN)).toEqual([])
  })

  it('leaves other searches not mocked', async () => {
    await expect(call(`${API}/database/search?q=x`)).rejects.toThrow(
      NotMockedError,
    )
  })

  it('flags user data from the live store after an add', async () => {
    const [match] = await lookup(BARCODE_NOT_IN_COLLECTION)
    const added = await call(
      `${USER}/collection/folders/1/releases/${match.id}`,
      'POST',
    )
    expect(added.status).toBe(201)
    expect((await lookup(BARCODE_NOT_IN_COLLECTION))[0].user_data).toEqual({
      in_collection: true,
      in_wantlist: false,
    })
    expect(getMockState('s').collection.some((c) => c.id === match.id)).toBe(
      true,
    )
  })

  it('wants then un-wants a scanned Release', async () => {
    const [match] = await lookup(BARCODE_NOT_IN_COLLECTION)
    const put = await call(`${USER}/wants/${match.id}`, 'PUT')
    WantlistItemSchema.parse(await put.json())
    expect((await lookup(BARCODE_NOT_IN_COLLECTION))[0].user_data).toEqual({
      in_collection: false,
      in_wantlist: true,
    })
    expect((await call(`${USER}/wants/${match.id}`, 'DELETE')).status).toBe(204)
  })
})
