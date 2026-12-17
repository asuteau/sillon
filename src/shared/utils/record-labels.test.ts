import { describe, expect, it } from 'vitest'

import { labelDisplayName, recordLabels } from './record-labels'

describe('recordLabels', () => {
  it('counts a Label once however many catalogue numbers list it', () => {
    expect(
      recordLabels([
        { name: 'Warp', catno: 'WARPLP1' },
        { name: 'Warp', catno: 'WARPCD1' },
      ]),
    ).toEqual(['Warp'])
  })

  it('keeps the disambiguator: homonyms stay apart', () => {
    expect(recordLabels([{ name: 'Warp' }, { name: 'Warp (2)' }])).toEqual([
      'Warp',
      'Warp (2)',
    ])
  })

  it('drops "Not On Label" pseudo-labels but keeps real ones', () => {
    expect(
      recordLabels([
        { name: 'Not On Label (Aphex Twin Self-released)' },
        { name: 'Not On Label' },
        { name: 'R&S Records' },
      ]),
    ).toEqual(['R&S Records'])
  })

  it('has no Label without labels', () => {
    expect(recordLabels(undefined)).toEqual([])
  })
})

describe('labelDisplayName', () => {
  it('drops the disambiguator', () => {
    expect(labelDisplayName('Warp (2)')).toBe('Warp')
    expect(labelDisplayName('Warp')).toBe('Warp')
  })
})
