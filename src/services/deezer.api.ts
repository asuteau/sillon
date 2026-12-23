import { createServerFn } from '@tanstack/react-start'

export const getDeezerCover = createServerFn()
  .inputValidator((data: { credits: string[]; title: string }) => data)
  .handler(async ({ data }) => {
    // Mock mode (ADR 0006): local covers, never the network
    const { isMockMode, currentMockSessionId } =
      await import('#/services/mock-mode.server')
    if (isMockMode()) {
      const { mockDeezerCover } = await import('#/services/mock-deezer.server')
      return mockDeezerCover(
        data.credits,
        data.title,
        await currentMockSessionId(),
      )
    }
    const { fetchDeezerCover } = await import('#/services/deezer.server')
    return fetchDeezerCover(data.credits, data.title)
  })
