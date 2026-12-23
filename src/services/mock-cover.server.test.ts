import { describe, expect, it } from 'vitest'

import { mockCoverDataUri } from './mock-cover.server'

describe('mockCoverDataUri', () => {
  it('does not split a surrogate pair when truncating', () => {
    const title = `${'a'.repeat(21)}😀tail`
    expect(() => mockCoverDataUri('x', title)).not.toThrow()
  })
})
