import { beforeEach, describe, expect, it } from 'vitest'

import type { MasterResult } from '#/features/search/search.schema'
import {
  ArtistDetailSchema,
  ArtistSearchPageSchema,
  MasterArtistsSchema,
  SearchPageSchema,
  VersionsPageSchema,
} from '#/features/search/search.schema'
import { isStudioAlbum, readCredit } from '#/features/search/search.utils'

import { mockDiscogsRequest, resetMockState } from './mock-discogs.server'

const API = 'https://api.discogs.com'
const get = (path: string) => mockDiscogsRequest(`${API}${path}`, {}, 's')
const masters = async (query: string) =>
  SearchPageSchema.parse(await (await get(`/database/search?${query}`)).json())
const byTitle = (results: MasterResult[], needle: string) =>
  results.find((r) => r.title.includes(needle))

beforeEach(() => {
  resetMockState('s')
})

describe('master search', () => {
  it('finds a Master by free text and flags Owned and Wanted Masters', async () => {
    const { results } = await masters('q=spirit+of+eden&type=master')
    const master = byTitle(results, 'Spirit of Eden')
    expect(master?.title).toBe('Talk Talk - Spirit of Eden')
    expect(master?.user_data).toEqual({
      in_collection: true,
      in_wantlist: true,
    })
  })

  it('flags a Master wanted but not owned', async () => {
    const { results } = await masters('q=world+of+echo&type=master')
    expect(results[0].user_data).toEqual({
      in_collection: false,
      in_wantlist: true,
    })
  })

  it('follows the Collection: adding a Copy makes the Master owned', async () => {
    await mockDiscogsRequest(
      `${API}/users/mock-user/collection/folders/1/releases/1030`,
      { method: 'POST' },
      's',
    )
    const { results } = await masters('q=world+of+echo&type=master')
    expect(results[0].user_data?.in_collection).toBe(true)
  })

  it('pages results', async () => {
    const page = await masters('q=a&type=master&per_page=5&page=2')
    expect(page.pagination.page).toBe(2)
    expect(page.results.length).toBeLessThanOrEqual(5)
    expect(page.pagination.pages).toBeGreaterThan(1)
  })
})

describe('Discography search', () => {
  const discography = async (query: string) =>
    (await masters(`${query}&type=master&sort=year&sort_order=desc`)).results

  it('lists newest first and tags the Main release formats', async () => {
    const results = await discography('artist=Radiohead&per_page=100')
    const years = results.map((r) => Number(r.year))
    expect(years).toEqual([...years].sort((a, b) => b - a))
    expect(byTitle(results, 'Kid A')?.format).toContain('Album')
  })

  it('filters by format tag', async () => {
    const results = await discography('artist=Radiohead&format=EP')
    expect(results.length).toBeGreaterThan(0)
    expect(results.every((r) => r.format?.includes('EP'))).toBe(true)
  })

  it('classifies Studio albums from the Main release', async () => {
    const results = await discography('artist=Talk+Talk')
    const studio = (title: string) => {
      const r = byTitle(results, title)
      return isStudioAlbum(r!.title, r!.format ?? [])
    }
    expect(studio('Spirit of Eden')).toBe(true)
    expect(studio('Natural History')).toBe(false)
  })

  it('returns homonyms, settled by credit then by artist ID', async () => {
    const results = await discography('artist=Nirvana')
    const artist = { name: 'Nirvana (2)', variations: [], id: 3007 }
    const credit = (r: { title: string }) =>
      readCredit(r.title.split(' - ')[0], artist)
    const homonym = byTitle(results, 'All of Us')!
    expect(credit(homonym)).toBe('uncredited')
    expect(credit(byTitle(results, 'Nevermind')!)).toBe('credited')
  })

  it('offers collaborations the credit alone cannot settle', async () => {
    const results = await discography('artist=Stereolab')
    const split = byTitle(results, 'Simple Headphone Mind')!
    const stereolab = { name: 'Stereolab', variations: [], id: 3009 }
    expect(readCredit(split.title.split(' - ')[0], stereolab)).toBe('unclear')
    const master = MasterArtistsSchema.parse(
      await (await get(`/masters/${split.id}`)).json(),
    )
    expect(master.artists.map((a) => a.id)).toContain(3009)

    const talk = await discography('artist=Talk+Talk')
    const lookalike = byTitle(talk, 'Revisited')!
    const talkTalk = { name: 'Talk Talk', variations: [], id: 3001 }
    expect(readCredit(lookalike.title.split(' - ')[0], talkTalk)).toBe(
      'unclear',
    )
    const other = MasterArtistsSchema.parse(
      await (await get(`/masters/${lookalike.id}`)).json(),
    )
    expect(other.artists.map((a) => a.id)).not.toContain(3001)
  })

  it('finds CJK names', async () => {
    expect((await discography('artist=坂本龍一')).length).toBe(1)
  })
})

describe('versions', () => {
  it('lists the pressings of a Master with Copy and want counts', async () => {
    const page = VersionsPageSchema.parse(
      await (
        await get('/masters/2001/versions?format=Vinyl&per_page=50&page=1')
      ).json(),
    )
    expect(page.versions.map((v) => v.id).sort()).toEqual([1001, 1031])
    expect(page.versions.map((v) => v.released)).toEqual(['2012', '1988'])
    const owned = page.versions.find((v) => v.id === 1001)!
    expect(owned.stats.user).toEqual({ in_collection: 1, in_wantlist: 0 })
    const wanted = page.versions.find((v) => v.id === 1031)!
    expect(wanted.stats.user).toEqual({ in_collection: 0, in_wantlist: 1 })
  })

  it('is empty for a Master without pressings', async () => {
    const page = VersionsPageSchema.parse(
      await (await get('/masters/2101/versions')).json(),
    )
    expect(page.versions).toEqual([])
  })
})

describe('artists', () => {
  it('searches artists, homonyms included', async () => {
    const { results } = ArtistSearchPageSchema.parse(
      await (await get('/database/search?q=nirvana&type=artist')).json(),
    )
    expect(results.map((a) => a.title)).toEqual(['Nirvana (2)', 'Nirvana'])
  })

  it('serves the artist with Name variations', async () => {
    const detail = ArtistDetailSchema.parse(
      await (await get('/artists/3024')).json(),
    )
    expect(detail.name).toBe('久石譲')
    expect(detail.namevariations).toContain('久石 譲')
  })

  it('404s an unknown artist', async () => {
    expect((await get('/artists/1')).status).toBe(404)
  })
})
