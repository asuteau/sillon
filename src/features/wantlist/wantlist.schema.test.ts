import { describe, expect, it } from 'vitest'

import { listFilterOptions } from '#/shared/utils/filter-options'
import { filterRecords } from '#/shared/utils/list-filter'

import { WantlistItemSchema } from './wantlist.schema'

// A Wantlist entry as Discogs returns it, trimmed to the fields Sillon reads
const WANT = {
  id: 2242413,
  date_added: '2021-03-14T09:21:07-07:00',
  basic_information: {
    master_id: 13814,
    title: 'Loveless',
    year: 1991,
    artists: [{ id: 6464, name: 'My Bloody Valentine', anv: '', join: '' }],
    cover_image: 'https://i.discogs.com/cover.jpg',
    thumb: 'https://i.discogs.com/thumb.jpg',
    styles: ['Shoegaze'],
    formats: [{ name: 'Vinyl', qty: '1', descriptions: ['LP', 'Album'] }],
    labels: [{ name: 'Creation Records', catno: 'CRELP 060' }],
  },
}

describe('WantlistItemSchema', () => {
  it('keeps artist IDs: the artist filter tells artists apart by them', () => {
    expect(
      WantlistItemSchema.parse(WANT).basic_information.artists,
    ).toMatchObject([{ id: 6464, name: 'My Bloody Valentine' }])
  })

  it('keeps labels with their catalogue numbers', () => {
    expect(WantlistItemSchema.parse(WANT).basic_information.labels).toEqual([
      { name: 'Creation Records', catno: 'CRELP 060' },
    ])
  })

  it('reads an entry without labels as having none', () => {
    const { labels: _labels, ...basic } = WANT.basic_information
    expect(
      WantlistItemSchema.parse({ ...WANT, basic_information: basic })
        .basic_information.labels,
    ).toEqual([])
  })
})

describe('Label filter on parsed Wantlist entries', () => {
  const want = (id: number, labels: { name: string }[]) =>
    WantlistItemSchema.parse({
      ...WANT,
      id,
      basic_information: { ...WANT.basic_information, labels },
    })
  const wants = [
    want(1, [{ name: 'Warp' }]),
    want(2, [{ name: 'Warp (2)' }]),
    want(3, [{ name: 'Not On Label (Self-released)' }]),
    want(4, [{ name: 'Warp' }, { name: 'Warp' }]),
  ]

  it('narrows by Discogs name, disambiguator kept', () => {
    expect(filterRecords(wants, { label: 'Warp' }).map((w) => w.id)).toEqual([
      1, 4,
    ])
    expect(
      filterRecords(wants, { label: 'Warp (2)' }).map((w) => w.id),
    ).toEqual([2])
  })

  it('combines with another kind', () => {
    expect(
      filterRecords(wants, { label: 'Warp', decade: 1990 }).map((w) => w.id),
    ).toEqual([1, 4])
    expect(filterRecords(wants, { label: 'Warp', decade: 2000 })).toEqual([])
  })

  it('offers Labels counted once per entry, without pseudo-labels', () => {
    expect(listFilterOptions(wants, {}).label).toMatchObject([
      { value: 'Warp', label: 'Warp', count: 2 },
      { value: 'Warp (2)', label: 'Warp', count: 1 },
    ])
  })
})
