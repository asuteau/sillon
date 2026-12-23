import { describe, expect, it } from 'vitest'

import { handleMockControl } from './mock-control.server'
import { getMockState, resetMockState } from './mock-discogs.server'

const req = (path: string, method = 'GET', cookie?: string) =>
  new Request(`http://localhost:3000${path}`, {
    method,
    headers: cookie ? { cookie } : {},
  })

const deps = {
  enabled: true,
  login: async () => ({ sessionId: 'logged-in', cookies: ['a=b; Path=/'] }),
}

const cookieOf = (id: string) => `sillon-mock-session=${id}`

describe('outside mock mode', () => {
  it('404s every control route', async () => {
    for (const [method, path] of [
      ['POST', '/__mock/reset'],
      ['GET', '/__mock/state'],
      ['POST', '/__mock/login'],
    ]) {
      const res = await handleMockControl(req(path, method), {
        ...deps,
        enabled: false,
      })
      expect(res.status).toBe(404)
    }
  })
})

describe('unknown control route', () => {
  it('404s', async () => {
    expect((await handleMockControl(req('/__mock/nope'), deps)).status).toBe(
      404,
    )
  })

  it('405s the wrong method', async () => {
    expect(
      (await handleMockControl(req('/__mock/reset', 'GET'), deps)).status,
    ).toBe(405)
  })
})

describe('POST /__mock/reset', () => {
  it('loads the scenario into the caller session only', async () => {
    resetMockState('other', 'default')
    const before = getMockState('other').collection.length
    const res = await handleMockControl(
      req('/__mock/reset?scenario=empty', 'POST', cookieOf('mine')),
      deps,
    )
    expect(res.status).toBe(200)
    expect(getMockState('mine').collection).toEqual([])
    expect(getMockState('other').collection).toHaveLength(before)
  })

  it('passes seed and size through: same seed, same data', async () => {
    const reset = () =>
      handleMockControl(
        req(
          '/__mock/reset?scenario=large&seed=5&size=30',
          'POST',
          cookieOf('seeded'),
        ),
        deps,
      )
    await reset()
    const first = structuredClone(getMockState('seeded').collection)
    await reset()
    expect(first).toHaveLength(30)
    expect(getMockState('seeded').collection).toEqual(first)
  })

  it('reports the loaded counts', async () => {
    const res = await handleMockControl(
      req('/__mock/reset?scenario=fulfilled-wants', 'POST', cookieOf('c')),
      deps,
    )
    const body = await res.json()
    expect(body.scenario).toBe('fulfilled-wants')
    expect(body.collection).toBe(getMockState('c').collection.length)
    expect(body.wantlist).toBe(getMockState('c').wantlist.length)
  })

  it('400s an unknown scenario, naming the known ones', async () => {
    const res = await handleMockControl(
      req('/__mock/reset?scenario=nope', 'POST'),
      deps,
    )
    expect(res.status).toBe(400)
    expect(await res.text()).toContain('empty')
  })

  it('400s a bad seed', async () => {
    const res = await handleMockControl(
      req('/__mock/reset?scenario=large&seed=abc', 'POST'),
      deps,
    )
    expect(res.status).toBe(400)
  })
})

describe('GET /__mock/state', () => {
  it('dumps the caller store', async () => {
    resetMockState('dump', 'empty')
    const res = await handleMockControl(
      req('/__mock/state', 'GET', cookieOf('dump')),
      deps,
    )
    const body = await res.json()
    expect(body.collection).toEqual([])
    expect(body.wantlist).toEqual([])
    expect(body.user.username).toBeTruthy()
  })
})

describe('POST /__mock/login', () => {
  it('returns the session id and forwards the cookies', async () => {
    const res = await handleMockControl(req('/__mock/login', 'POST'), deps)
    expect(res.status).toBe(200)
    expect((await res.json()).sessionId).toBe('logged-in')
    expect(res.headers.getSetCookie()).toEqual(['a=b; Path=/'])
  })
})

describe('malformed mock session cookie', () => {
  it('does not throw on a bad percent-escape', async () => {
    const res = await handleMockControl(
      req('/__mock/state', 'GET', 'sillon-mock-session=%E0%A4%A'),
      deps,
    )
    expect(res.status).toBe(200)
  })
})
