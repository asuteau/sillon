import { MOCK_SESSION_COOKIE } from './mock-mode.server'
import { getMockState, MOCK_USERNAME } from './mock-discogs.server'
import type { SessionData } from './session.server'

/**
 * Sign in the fake user without OAuth. Each login gets its own mock session id
 * (cookie), so parallel browser contexts have isolated state.
 */
export const loginMockUser = async (session: {
  update: (data: SessionData) => Promise<unknown>
}): Promise<string> => {
  const { setCookie } = await import('@tanstack/react-start/server')
  const sessionId = crypto.randomUUID()
  const state = getMockState(sessionId)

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
