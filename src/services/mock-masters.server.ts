/**
 * Masters and artists for the mock search endpoints. Derived from the
 * scenario's Releases (one Master per master id) plus a few Masters nobody
 * owns, which exercise the Discography rules of CONTEXT.md: Studio album
 * classification, homonyms and collaborations.
 */

import { mockCoverDataUri } from './mock-cover.server'
import type { MockRelease } from './mock-release.server'

export interface MockMaster {
  id: number
  title: string
  year: number
  /** Artists credited, in credit order; names as Discogs prints them */
  artists: { id: number; name: string }[]
  /** Format tags of the Main release ("Vinyl", "LP", "Album"...) */
  tags: string[]
}

export interface MockArtist {
  id: number
  /** Canonical Discogs name, disambiguator included */
  name: string
  variations: string[]
  styles: string[]
}

const album = ['Vinyl', 'LP', 'Album']

// Masters with no Release in any scenario: their pressings are not stocked
export const EXTRA_MASTERS: MockMaster[] = [
  {
    id: 2101,
    title: 'Natural History',
    year: 1990,
    artists: [{ id: 3001, name: 'Talk Talk' }],
    tags: ['Vinyl', 'LP', 'Compilation'],
  },
  // A homonym of Nirvana (2): found by name, credited to someone else
  {
    id: 2102,
    title: 'All of Us',
    year: 1968,
    artists: [{ id: 3101, name: 'Nirvana' }],
    tags: album,
  },
  // A collaboration: the credit alone cannot tell, the Master's artist IDs do
  {
    id: 2103,
    title: 'Simple Headphone Mind',
    year: 1997,
    artists: [
      { id: 3009, name: 'Stereolab' },
      { id: 3102, name: 'Nurse With Wound' },
    ],
    tags: ['Vinyl', '12"', 'EP'],
  },
  // One band whose name ends with "Talk Talk": the credit reads like a collaboration
  {
    id: 2104,
    title: 'Spirit of Eden Revisited',
    year: 2019,
    artists: [{ id: 3103, name: 'Ghost Choir & Talk Talk' }],
    tags: album,
  },
  {
    id: 2105,
    title: 'Airbag / How Am I Driving?',
    year: 1998,
    artists: [{ id: 3002, name: 'Radiohead' }],
    tags: ['Vinyl', '12"', 'EP'],
  },
  // Tagged Album but live: only its title gives it away
  {
    id: 2106,
    title: 'I Might Be Wrong: Live Recordings',
    year: 2001,
    artists: [{ id: 3002, name: 'Radiohead' }],
    tags: album,
  },
  {
    id: 2107,
    title: 'Interstellar Overdrive Sessions',
    year: 1990,
    artists: [{ id: 3019, name: 'Pink Floyd' }],
    tags: [...album, 'Unofficial Release'],
  },
]

const tagsOf = (release: MockRelease): string[] => [
  ...new Set(
    release.formats.flatMap((f) => [
      f.name,
      ...f.descriptions.filter((d) => d !== 'Reissue'),
    ]),
  ),
]

// The oldest Release stands for the Master, as the Main release does
export const mastersOf = (catalog: MockRelease[]): MockMaster[] => {
  const byMaster = new Map<number, MockRelease>()
  for (const release of catalog) {
    if (release.masterId === undefined) continue
    const current = byMaster.get(release.masterId)
    if (!current || release.year < current.year) {
      byMaster.set(release.masterId, release)
    }
  }
  const derived = [...byMaster].map(([id, release]) => ({
    id,
    title: release.title,
    year: release.year,
    artists: release.artists.map(({ id: artistId, name }) => ({
      id: artistId,
      name,
    })),
    tags: tagsOf(release),
  }))
  return [...derived, ...EXTRA_MASTERS.filter((m) => !byMaster.has(m.id))]
}

export const creditOf = (master: MockMaster): string =>
  master.artists.map((a) => a.name).join(' & ')

export const coverOf = (master: MockMaster): string =>
  mockCoverDataUri(creditOf(master), master.title)

export const artistsOf = (catalog: MockRelease[]): MockArtist[] => {
  const byId = new Map<number, MockArtist>()
  const touch = (id: number, name: string): MockArtist => {
    let artist = byId.get(id)
    if (!artist) {
      artist = { id, name, variations: [], styles: [] }
      byId.set(id, artist)
    }
    return artist
  }
  for (const release of catalog) {
    for (const credit of release.artists) {
      const artist = touch(credit.id, credit.name)
      if (credit.anv && !artist.variations.includes(credit.anv)) {
        artist.variations.push(credit.anv)
      }
      artist.styles = [...new Set([...artist.styles, ...release.styles])]
    }
  }
  for (const master of EXTRA_MASTERS) {
    for (const credit of master.artists) touch(credit.id, credit.name)
  }
  return [...byId.values()]
}
