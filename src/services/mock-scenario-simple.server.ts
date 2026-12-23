import { defaultScenario } from './mock-scenario-default.server'
import type { Scenario } from './mock-scenario-default.server'

/** New user: nothing owned, nothing wanted */
export const emptyScenario: Scenario = { releases: [], copies: [], wants: [] }

/** Every want is already owned: the "you have it now" state of the Wantlist */
export const fulfilledWantsScenario: Scenario = {
  releases: defaultScenario.releases,
  copies: defaultScenario.copies,
  wants: defaultScenario.copies.slice(0, 6).map((c, i) => ({
    releaseId: c.releaseId,
    dateAdded: new Date(Date.UTC(2025, 0, 10 + i * 9, 9)).toISOString(),
  })),
}
