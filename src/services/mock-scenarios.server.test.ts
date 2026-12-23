import { describe, expect, it } from 'vitest'

import { loadScenario, scenarioNames } from './mock-scenarios.server'
import { getMockState, resetMockState } from './mock-discogs.server'

describe('scenario registry', () => {
  it('lists every scenario of the contract', () => {
    expect(scenarioNames()).toEqual(
      expect.arrayContaining(['default', 'empty', 'large', 'fulfilled-wants']),
    )
  })
})

describe('empty', () => {
  it('has no Copies and no wants', () => {
    const s = loadScenario('empty')
    expect(s.copies).toEqual([])
    expect(s.wants).toEqual([])
  })
})

describe('fulfilled-wants', () => {
  it('only wants Releases whose exact Release is in the Collection', () => {
    const s = loadScenario('fulfilled-wants')
    const owned = new Set(s.copies.map((c) => c.releaseId))
    expect(s.wants.length).toBeGreaterThan(1)
    expect(s.wants.every((w) => owned.has(w.releaseId))).toBe(true)
  })
})

describe('large', () => {
  it('has 2,000+ Copies by default, spanning several pages of 100', () => {
    expect(loadScenario('large').copies.length).toBeGreaterThanOrEqual(2000)
  })

  it('also has a Wantlist long enough to page', () => {
    expect(loadScenario('large').wants.length).toBeGreaterThan(200)
  })

  it('gives the same data for the same seed', () => {
    expect(loadScenario('large', { seed: 7 })).toEqual(
      loadScenario('large', { seed: 7 }),
    )
  })

  it('gives different data for another seed', () => {
    expect(loadScenario('large', { seed: 7 }).releases).not.toEqual(
      loadScenario('large', { seed: 8 }).releases,
    )
  })

  it('honours a size', () => {
    expect(loadScenario('large', { size: 50 }).copies).toHaveLength(50)
  })

  it('is internally consistent: every Copy and want names a known Release, ids unique', () => {
    const s = loadScenario('large')
    const ids = new Set(s.releases.map((r) => r.id))
    expect(ids.size).toBe(s.releases.length)
    expect(s.copies.every((c) => ids.has(c.releaseId))).toBe(true)
    expect(s.wants.every((w) => ids.has(w.releaseId))).toBe(true)
    expect(new Set(s.copies.map((c) => c.instanceId)).size).toBe(
      s.copies.length,
    )
  })

  it('loads into a session store', () => {
    resetMockState('large-test', 'large', { seed: 3, size: 120 })
    expect(getMockState('large-test').collection).toHaveLength(120)
  })
})
