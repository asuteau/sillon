import { defaultScenario } from './mock-scenario-default.server'
import type { Scenario } from './mock-scenario-default.server'

export type { Scenario }

/** Scenario registry: add `empty`, `large`, `fulfilled-wants` here (#178) */
const scenarios = new Map<string, () => Scenario>([
  ['default', () => defaultScenario],
])

export const DEFAULT_SCENARIO = 'default'

export const scenarioNames = (): string[] => [...scenarios.keys()]

export const loadScenario = (name: string = DEFAULT_SCENARIO): Scenario => {
  const build = scenarios.get(name)
  if (!build) {
    throw new Error(
      `Unknown mock scenario "${name}" (known: ${scenarioNames().join(', ')})`,
    )
  }
  return build()
}
