/**
 * Mock Discogs search endpoints: Master and artist search (Search page and
 * Discography), a Master's pressings, artist and Master detail. Owned and
 * Wanted Masters come from the live store, so adding a Copy updates the badges.
 *
 * Exports plain route entries; `mock-discogs.server.ts` registers them. Only
 * types are imported from it; shared helpers live in `mock-http.server.ts`,
 * so the modules never load each other at runtime.
 */

import { stripDisambiguator } from '#/shared/utils/artist-name'

import { artistsOf, coverOf, creditOf, mastersOf } from './mock-masters.server'
import type { MockMaster } from './mock-masters.server'
import type { MockState } from './mock-discogs.server'
import { searchByBarcode } from './mock-scan.server'
import { mockCoverDataUri } from './mock-cover.server'
import type { MockRelease } from './mock-release.server'

interface SearchContext {
  state: MockState
  params: Record<string, string>
  query: URLSearchParams
}

export type SearchRoute = readonly [
  method: string,
  path: string,
  handler: (ctx: SearchContext) => Response,
]

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

const notFound = () => json({ message: 'Resource not found.' }, 404)

const normalize = (text: string): string =>
  text.normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase()

const intParam = (value: string | null, fallback: number, max: number) => {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : fallback
}

// Discogs search answers an empty page, never a 404, past the last page
const pageOf = <T>(
  items: T[],
  query: URLSearchParams,
  defaultPerPage: number,
) => {
  const perPage = intParam(query.get('per_page'), defaultPerPage, 100)
  const page = intParam(query.get('page'), 1, Number.MAX_SAFE_INTEGER)
  return {
    items: items.slice((page - 1) * perPage, page * perPage),
    pagination: {
      page,
      pages: Math.max(1, Math.ceil(items.length / perPage)),
      items: items.length,
    },
  }
}

const ownedMasterIds = (state: MockState, list: 'collection' | 'wantlist') =>
  new Set(state[list].flatMap((r) => r.basic_information.master_id ?? []))

const searchMasters = ({ state, query }: SearchContext): Response => {
  const owned = ownedMasterIds(state, 'collection')
  const wanted = ownedMasterIds(state, 'wantlist')
  const artist = query.get('artist')
  const text = query.get('q')
  const format = query.get('format')

  let matches = mastersOf(state.catalog).filter((master) => {
    const credit = normalize(stripDisambiguator(creditOf(master)))
    const haystack = `${credit} ${normalize(master.title)}`
    return (
      (!artist || credit.includes(normalize(stripDisambiguator(artist)))) &&
      (!text ||
        normalize(text)
          .split(/\s+/)
          .every((word) => haystack.includes(word))) &&
      (!format || master.tags.includes(format))
    )
  })
  if (query.get('sort') === 'year') {
    const direction = query.get('sort_order') === 'asc' ? 1 : -1
    matches = [...matches].sort((a, b) => direction * (a.year - b.year))
  }

  const page = pageOf(matches, query, 50)
  return json({
    pagination: page.pagination,
    results: page.items.map((master) => ({
      id: master.id,
      title: `${creditOf(master)} - ${master.title}`,
      year: String(master.year),
      thumb: coverOf(master),
      cover_image: coverOf(master),
      format: master.tags,
      user_data: {
        in_collection: owned.has(master.id),
        in_wantlist: wanted.has(master.id),
      },
    })),
  })
}

const searchArtists = ({ state, query }: SearchContext): Response => {
  const words = normalize(stripDisambiguator(query.get('q') ?? '')).split(/\s+/)
  const matches = artistsOf(state.catalog).filter((artist) => {
    const names = [artist.name, ...artist.variations].map((name) =>
      normalize(stripDisambiguator(name)),
    )
    return words.every((word) => names.some((name) => name.includes(word)))
  })
  const page = pageOf(matches, query, 50)
  return json({
    pagination: page.pagination,
    results: page.items.map((artist) => ({
      id: artist.id,
      title: artist.name,
      // A few artists have no picture: those get a Monogram
      thumb: artist.id % 4 === 0 ? '' : mockCoverDataUri(artist.name, ''),
      styles: artist.styles,
    })),
  })
}

const database = (ctx: SearchContext): Response => {
  // Scan a Stack's lookup (mock-scan.server.ts)
  if (ctx.query.get('barcode')) return searchByBarcode(ctx.state, ctx.query)
  const type = ctx.query.get('type')
  if (type === 'master') return searchMasters(ctx)
  if (type === 'artist') return searchArtists(ctx)
  throw new Error(
    `Discogs endpoint not mocked: GET /database/search (type=${type ?? 'none'})`,
  )
}

const findMaster = (state: MockState, id: string): MockMaster | undefined =>
  mastersOf(state.catalog).find((m) => String(m.id) === id)

const formatLine = (release: MockRelease): string =>
  release.formats
    .map((f) =>
      [f.qty === '1' ? f.name : `${f.qty}x${f.name}`, ...f.descriptions].join(
        ', ',
      ),
    )
    .join(', ')

const versions = ({ state, params, query }: SearchContext): Response => {
  const master = findMaster(state, params.masterId)
  if (!master) return notFound()
  const format = query.get('format')
  const pressings = state.catalog
    .filter(
      (r) =>
        r.masterId === master.id &&
        (!format || r.formats.some((f) => f.name === format)),
    )
    .sort((a, b) => b.year - a.year || a.id - b.id)

  const page = pageOf(pressings, query, 50)
  return json({
    pagination: page.pagination,
    versions: page.items.map((release) => ({
      id: release.id,
      thumb: release.hasCover ? coverOf(master) : '',
      released: String(release.year),
      country: release.country,
      major_formats: [...new Set(release.formats.map((f) => f.name))],
      format: formatLine(release),
      formats: release.formats,
      stats: {
        user: {
          in_collection: state.collection.filter((c) => c.id === release.id)
            .length,
          in_wantlist: state.wantlist.filter((w) => w.id === release.id).length,
        },
      },
    })),
  })
}

const masterDetail = ({ state, params }: SearchContext): Response => {
  const master = findMaster(state, params.masterId)
  if (!master) return notFound()
  return json({
    id: master.id,
    title: master.title,
    year: master.year,
    artists: master.artists,
  })
}

const artistDetail = ({ state, params }: SearchContext): Response => {
  const artist = artistsOf(state.catalog).find(
    (a) => String(a.id) === params.artistId,
  )
  if (!artist) return notFound()
  return json({
    id: artist.id,
    name: artist.name,
    profile: `${stripDisambiguator(artist.name)} is a made-up entry of the Sillon mock catalog.`,
    namevariations: artist.variations,
  })
}

export const searchRoutes: SearchRoute[] = [
  ['GET', '/database/search', database],
  ['GET', '/masters/:masterId', masterDetail],
  ['GET', '/masters/:masterId/versions', versions],
  ['GET', '/artists/:artistId', artistDetail],
]
