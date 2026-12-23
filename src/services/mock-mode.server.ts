/**
 * Mock mode (ADR 0006): `pnpm dev:mock` sets SILLON_MOCK=1 and swaps Discogs
 * for an in-memory implementation. Impossible in production: asking for it
 * there throws instead of silently falling back.
 */
export const isMockMode = (
  env: Record<string, string | undefined> = process.env,
): boolean => {
  if (env.SILLON_MOCK !== '1') return false
  if (env.NODE_ENV === 'production') {
    throw new Error('SILLON_MOCK=1 is refused when NODE_ENV=production')
  }
  return true
}

export const MOCK_SESSION_COOKIE = 'sillon-mock-session'
export const DEFAULT_MOCK_SESSION = 'default'

/** Mock session id of the current request; `default` outside a request or without cookie. */
export const currentMockSessionId = async (): Promise<string> => {
  try {
    const { getCookie } = await import('@tanstack/react-start/server')
    return getCookie(MOCK_SESSION_COOKIE) || DEFAULT_MOCK_SESSION
  } catch {
    return DEFAULT_MOCK_SESSION
  }
}
