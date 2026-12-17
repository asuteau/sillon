import { useEffect, useRef } from 'react'

// A new result starts at the top, not wherever the last one was scrolled to.
// Not on mount: back navigation restores the scroll position
export const useScrollToTopOnChange = (key: string) => {
  const shownKey = useRef(key)
  useEffect(() => {
    if (shownKey.current !== key) {
      shownKey.current = key
      window.scrollTo({ top: 0 })
    }
  }, [key])
}
