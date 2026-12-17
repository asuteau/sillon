import { uniqueCopies } from '#/features/collection/collection.model'
import type { CollectionRelease } from '#/features/collection/collection.schema'
import { stripDisambiguator } from '#/shared/utils/artist-name'
import {
  addedYear,
  creditedArtists,
  pressingDecade,
} from '#/shared/utils/list-filter'
import { recordLabels } from '#/shared/utils/record-labels'

const TOP_COUNT = 10

export type TopArtist = { id: number; name: string; copies: number }
export type TopStyle = { name: string; copies: number }

const byCopiesThenName = <T extends { name: string; copies: number }>(
  a: T,
  b: T,
) => b.copies - a.copies || a.name.localeCompare(b.name)

// Every main artist credited counts, told apart by Discogs id: Name variations
// merge, homonyms stay apart. A single-Copy artist is never top.
export const topArtists = (releases: CollectionRelease[]): TopArtist[] => {
  const counts = new Map<number, TopArtist>()
  for (const release of uniqueCopies(releases)) {
    for (const artist of creditedArtists(release.basic_information.artists)) {
      const { id } = artist
      const entry = counts.get(id) ?? {
        id,
        name: stripDisambiguator(artist.name),
        copies: 0,
      }
      entry.copies++
      counts.set(id, entry)
    }
  }
  return [...counts.values()]
    .filter((artist) => artist.copies > 1)
    .sort((a, b) => byCopiesThenName(a, b) || a.id - b.id)
    .slice(0, TOP_COUNT)
}

// A Copy counts once for each style it carries
export const topStyles = (releases: CollectionRelease[]): TopStyle[] => {
  const counts = new Map<string, number>()
  for (const release of uniqueCopies(releases))
    for (const style of new Set(release.basic_information.styles))
      counts.set(style, (counts.get(style) ?? 0) + 1)
  return [...counts]
    .map(([name, copies]) => ({ name, copies }))
    .sort(byCopiesThenName)
    .slice(0, TOP_COUNT)
}

/** name is the full Discogs name, disambiguator included: it keys the Filter */
export type TopLabel = { name: string; copies: number }

// A Copy counts once per distinct Label; a single-Copy Label is never top
export const topLabels = (releases: CollectionRelease[]): TopLabel[] => {
  const counts = new Map<string, number>()
  for (const release of uniqueCopies(releases))
    for (const label of recordLabels(release.basic_information.labels))
      counts.set(label, (counts.get(label) ?? 0) + 1)
  return [...counts]
    .map(([name, copies]) => ({ name, copies }))
    .filter((label) => label.copies > 1)
    .sort(byCopiesThenName)
    .slice(0, TOP_COUNT)
}

export type DecadeCount = { decade: number; copies: number }
export type YearCount = { year: number; copies: number }
export type PressingDecades = {
  /** First to last decade, gaps as zero */
  decades: DecadeCount[]
  /** Copies whose Release has no year (Discogs' 0), left out */
  noYear: number
}

// Every step from the first key to the last, gaps as zero
const fillSteps = (counts: Map<number, number>, step: number) => {
  if (counts.size === 0) return []
  const keys = [...counts.keys()]
  const first = Math.min(...keys)
  const last = Math.max(...keys)
  return Array.from({ length: (last - first) / step + 1 }, (_, i) => {
    const key = first + i * step
    return { key, copies: counts.get(key) ?? 0 }
  })
}

const increment = (counts: Map<number, number>, key: number) =>
  counts.set(key, (counts.get(key) ?? 0) + 1)

// The Release year, not the original year: a 2016 reissue counts in the 2010s
export const pressingDecades = (
  releases: CollectionRelease[],
): PressingDecades => {
  const counts = new Map<number, number>()
  let noYear = 0
  for (const release of uniqueCopies(releases)) {
    const decade = pressingDecade(release.basic_information.year)
    if (decade === undefined) noYear++
    else increment(counts, decade)
  }
  return {
    decades: fillSteps(counts, 10).map(({ key, copies }) => ({
      decade: key,
      copies,
    })),
    noYear,
  }
}

// The year added to Discogs, as Discogs dates it, not when it was bought
export const additionsByYear = (releases: CollectionRelease[]): YearCount[] => {
  const counts = new Map<number, number>()
  for (const release of uniqueCopies(releases))
    increment(counts, addedYear(release.date_added))
  return fillSteps(counts, 1).map(({ key, copies }) => ({ year: key, copies }))
}
