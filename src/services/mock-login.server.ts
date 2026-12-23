import { MOCK_SESSION_COOKIE } from './mock-mode.server'
import { adoptDefaultMockState, MOCK_USERNAME } from './mock-discogs.server'
import type { SessionData } from './session.server'

/**
 * Sign in the fake user without OAuth. With a mock session cookie, reuse its
 * id (state kept). Without one, mint a new id (parallel browser contexts stay
 * isolated) that adopts the `default` session's state, so a cookie-less
 * `POST /__mock/reset` done before login is what the UI shows.
 */
export const loginMockUser = async (session: {
  update: (data: SessionData) => Promise<unknown>
}): Promise<string> => {
  const { getCookie, setCookie } = await import('@tanstack/react-start/server')
  const existing = getCookie(MOCK_SESSION_COOKIE)
  const sessionId = existing || crypto.randomUUID()
  const state = adoptDefaultMockState(sessionId)

  setCookie(MOCK_SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  })
  await session.update({
    accessToken: 'mock',
    accessTokenSecret: 'mock',
    discogsUsername: MOCK_USERNAME,
    numCollection: state.collection.length,
    numWantlist: state.wantlist.length,
    currency: state.user.currency,
    country: 'FR',
  })
  return sessionId
}
