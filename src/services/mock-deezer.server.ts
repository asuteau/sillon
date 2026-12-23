import { stripDisambiguator } from '#/shared/utils/artist-name'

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
    (r) =>
      !r.hasCover &&
      r.title === title &&
      (credits.length === 0 ||
        r.artists.some(
          (a) =>
            credits.includes(a.name) ||
            credits
              .map(stripDisambiguator)
              .includes(stripDisambiguator(a.name)),
        )),
  )
  if (noCover) return null
  return mockCoverDataUri(credits[0] ?? '', title)
}
