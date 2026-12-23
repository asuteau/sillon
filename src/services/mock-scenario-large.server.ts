import type { MockCopy, MockRelease } from './mock-release.server'
import type { Scenario } from './mock-scenario-default.server'

/** Copies in `large` unless the driver asks for another size: ~21 pages of 100 */
export const LARGE_DEFAULT_SIZE = 2100
export const LARGE_DEFAULT_SEED = 1

/** Small deterministic PRNG: same seed, same sequence, on every machine */
const mulberry32 = (seed: number) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FIRST = [
  'Silent',
  'Golden',
  'Midnight',
  'Paper',
  'Velvet',
  'Hollow',
  'Electric',
  'Pale',
  'Distant',
  'Broken',
  'Quiet',
  'Neon',
  'Marble',
  'Wild',
  'Slow',
  'Amber',
]
const SECOND = [
  'Orchard',
  'Engines',
  'Harbour',
  'Cartographers',
  'Lanterns',
  'Tides',
  'Choir',
  'Machines',
  'Garden',
  'Signals',
  'Horizon',
  'Sparrows',
  'Echoes',
  'Railway',
  'Society',
  'Ensemble',
]
const TITLE_A = [
  'Songs for',
  'Letters from',
  'The Last',
  'Under the',
  '返信',
  'Notes on',
  'Visions of',
  'A Map of',
  'Dancing in',
  'Return to',
]
const TITLE_B = [
  'Winter',
  'the Sea',
  'Daylight',
  'Static',
  'Nowhere',
  'Glass',
  'Summer',
  'the Machine',
  'Embers',
  'Tomorrow',
  'Rain',
  'Concrete',
]
const STYLES = [
  'Art Rock',
  'Post Rock',
  'Ambient',
  'Jazz-Funk',
  'Synth-pop',
  'Shoegaze',
  'Folk Rock',
  'Dub',
  'Krautrock',
  'Soul',
  'Hip Hop',
  'Disco',
]
const LABELS = [
  'Parlophone',
  'Warp',
  '4AD',
  'Blue Note',
  'Sub Pop',
  'Rough Trade',
]
const COUNTRIES = ['Europe', 'UK', 'US', 'France', 'Japan', 'Germany']

const DAY = 86_400_000
const START = Date.UTC(2019, 0, 1, 12)

const releaseCount = (size: number) => Math.max(1, Math.round(size * 0.9))

/**
 * Generated library for virtualization and paging checks. Same data shape as
 * the hand-written scenarios; `seed` fixes every pick, `size` is the number of
 * Copies (some Releases are owned twice, a few have no Master or cover).
 */
export const buildLargeScenario = ({
  seed = LARGE_DEFAULT_SEED,
  size = LARGE_DEFAULT_SIZE,
}: { seed?: number; size?: number } = {}): Scenario => {
  const rand = mulberry32(seed)
  const int = (n: number) => Math.floor(rand() * n)
  const pick = <T>(list: T[]): T => list[int(list.length)]

  const nReleases = releaseCount(size)
  const nWanted = Math.max(1, Math.round(size * 0.25))
  const artistPool = Math.max(1, Math.round(nReleases / 4))

  const artists = Array.from({ length: artistPool }, (_, i) => ({
    id: 400_000 + i,
    name: `${pick(FIRST)} ${pick(SECOND)} ${i + 1}`,
  }))

  const makeRelease = (i: number): MockRelease => {
    const artist = pick(artists)
    const noMaster = rand() < 0.05
    return {
      id: 100_000 + i,
      masterId: noMaster ? undefined : 600_000 + i,
      title: `${pick(TITLE_A)} ${pick(TITLE_B)} ${i + 1}`,
      year: 1965 + int(60),
      country: pick(COUNTRIES),
      artists: [{ id: artist.id, name: artist.name }],
      styles: [pick(STYLES), pick(STYLES)].filter(
        (s, k, all) => all.indexOf(s) === k,
      ),
      formats: [
        {
          name: 'Vinyl',
          qty: rand() < 0.1 ? '2' : '1',
          descriptions: ['LP', 'Album'],
        },
      ],
      labels: [{ name: pick(LABELS), catno: `CAT ${100 + int(900)}` }],
      hasCover: rand() >= 0.03,
    }
  }

  // Releases are wanted-only past the owned block, so Wantlist never lists a Copy it owns
  const releases = Array.from({ length: nReleases + nWanted }, (_, i) =>
    makeRelease(i),
  )

  const copies: MockCopy[] = Array.from({ length: size }, (_, i) => ({
    instanceId: 700_000 + i,
    // First pass covers every owned Release once; the surplus are duplicate Copies
    releaseId: releases[i < nReleases ? i : int(nReleases)].id,
    dateAdded: new Date(START + i * DAY + int(DAY)).toISOString(),
  }))

  const wants = Array.from({ length: nWanted }, (_, i) => ({
    releaseId: releases[nReleases + i].id,
    dateAdded: new Date(START + i * 2 * DAY + int(DAY)).toISOString(),
  }))

  return { releases, copies, wants }
}
