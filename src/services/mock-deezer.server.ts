import { mockCoverDataUri } from './mock-cover.server'
import { getMockState } from './mock-discogs.server'

/**
 * Stand-in for `fetchDeezerCover` in mock mode: no network, a deterministic
 * local cover. Null ("no match") for a Release the scenario seeded without
 * one, so the House sleeve shows.
 */
export const mockDeezerCover = async (
  credits: string[],
  title: string,
  sessionId: string,
): Promise<string | null> => {
  const noCover = getMockState(sessionId).catalog.some(
    (r) => !r.hasCover && r.title === title,
  )
  if (noCover) return null
  return mockCoverDataUri(credits[0] ?? '', title)
}
