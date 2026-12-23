/**
 * Barcode lookup of the in-memory Discogs: `GET /database/search?barcode=`,
 * the one search Scan a Stack makes. Adding to the Collection or Wantlist
 * reuses the Collection and Wantlist endpoints. Registered into the route
 * table of `mock-discogs.server.ts`.
 */

import { json } from './mock-discogs.server'
import type { MockState } from './mock-discogs.server'
import type { MockRelease } from './mock-release.server'

// Discogs' search result: "Artist - Title", year as a string, label names
const toBarcodeResult = (state: MockState, r: MockRelease) => ({
  id: r.id,
  ...(r.masterId === undefined ? {} : { master_id: r.masterId }),
  title: `${r.artists.map((a) => a.name).join(', ')} - ${r.title}`,
  year: String(r.year),
  country: r.country,
  label: r.labels.map((l) => l.name),
  catno: r.labels[0]?.catno,
  formats: r.formats,
  user_data: {
    in_collection: state.collection.some((c) => c.id === r.id),
    in_wantlist: state.wantlist.some((w) => w.id === r.id),
  },
})

// Dispatched from the `/database/search` route in mock-search.server.ts
export const searchByBarcode = (state: MockState, query: URLSearchParams) => {
  const barcode = query.get('barcode')
  if (!barcode)
    return json({
      pagination: { page: 1, pages: 1, items: 0, per_page: 25 },
      results: [],
    })
  const results = state.catalog
    .filter((r) => r.barcode === barcode)
    .map((r) => toBarcodeResult(state, r))
  return json({
    pagination: {
      page: 1,
      pages: 1,
      items: results.length,
      per_page: 25,
    },
    results,
  })
}
