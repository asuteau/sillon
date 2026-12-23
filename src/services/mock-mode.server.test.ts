import { describe, expect, it } from 'vitest'

import { isMockMode } from './mock-mode.server'

describe('isMockMode', () => {
  it('is off by default', () => {
    expect(isMockMode({})).toBe(false)
  })

  it('is on with SILLON_MOCK=1 outside production', () => {
    expect(isMockMode({ SILLON_MOCK: '1', NODE_ENV: 'development' })).toBe(true)
  })

  it('refuses to run in production', () => {
    expect(() =>
      isMockMode({ SILLON_MOCK: '1', NODE_ENV: 'production' }),
    ).toThrow(/production/i)
  })

  it('stays off in production when not requested', () => {
    expect(isMockMode({ NODE_ENV: 'production' })).toBe(false)
  })
})
