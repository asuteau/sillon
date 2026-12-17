// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { useScrollToTopOnChange } from '#/shared/hooks/use-scroll-to-top-on-change'

const scrollTo = vi.fn()

beforeEach(() => vi.stubGlobal('scrollTo', scrollTo))
afterEach(() => {
  vi.unstubAllGlobals()
  scrollTo.mockReset()
})

test('scrolls to the top when the key changes, not on mount or re-render', () => {
  const { rerender } = renderHook(({ k }) => useScrollToTopOnChange(k), {
    initialProps: { k: 'added' },
  })
  expect(scrollTo).not.toHaveBeenCalled()

  rerender({ k: 'added' })
  expect(scrollTo).not.toHaveBeenCalled()

  rerender({ k: 'artist' })
  expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0 })
})
