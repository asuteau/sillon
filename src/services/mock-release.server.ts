import type { CollectionRelease } from '#/features/collection/collection.schema'
import type { WantlistItem } from '#/features/wantlist/wantlist.schema'

import { mockCoverDataUri } from './mock-cover.server'

/** A Release as a scenario declares it: the one source for every Discogs shape */
export interface MockRelease {
  id: number
  /** Absent for a Release with no Master */
  masterId?: number
  title: string
  year: number
  country: string
  artists: { id: number; name: string; anv?: string }[]
  styles: string[]
  formats: {
    name: string
    qty: string
    descriptions: string[]
    text?: string
  }[]
  labels: { name: string; catno: string }[]
  /** What a scan of this Release's barcode reads; a Release may share one */
  barcode?: string
  /** False: Discogs has no image and Deezer finds none */
  hasCover: boolean
}

export interface MockCopy {
  instanceId: number
  releaseId: number
  /** ISO date */
  dateAdded: string
}

const creditLine = (r: MockRelease) => r.artists.map((a) => a.name).join(', ')

const basicInformation = (r: MockRelease) => {
  const cover = r.hasCover ? mockCoverDataUri(creditLine(r), r.title) : ''
  return {
    ...(r.masterId === undefined ? {} : { master_id: r.masterId }),
    title: r.title,
    year: r.year,
    artists: r.artists,
    cover_image: cover,
    thumb: cover,
    styles: r.styles,
    formats: r.formats,
    labels: r.labels,
  }
}

export const toCollectionRelease = (
  release: MockRelease,
  copy: MockCopy,
): CollectionRelease => ({
  id: release.id,
  instance_id: copy.instanceId,
  folder_id: 1,
  date_added: copy.dateAdded,
  basic_information: basicInformation(release),
})

export const toWantlistItem = (
  release: MockRelease,
  dateAdded: string,
): WantlistItem => ({
  id: release.id,
  date_added: dateAdded,
  basic_information: basicInformation(release),
})

export const toReleaseDetail = (r: MockRelease) => ({
  id: r.id,
  master_id: r.masterId ?? null,
  title: r.title,
  year: r.year,
  country: r.country,
  artists: r.artists.map(({ name, anv }) => ({ name, anv })),
  styles: r.styles,
  formats: r.formats,
  labels: r.labels,
})
