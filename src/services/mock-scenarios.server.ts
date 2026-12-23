import { defaultScenario } from './mock-scenario-default.server'
import type { Scenario } from './mock-scenario-default.server'
import { buildLargeScenario } from './mock-scenario-large.server'
import {
  emptyScenario,
  fulfilledWantsScenario,
} from './mock-scenario-simple.server'

export type { Scenario }

/** Knobs a driver can pass to a generated scenario (`seed`, `size`); fixed ones ignore them */
export interface ScenarioOptions {
  seed?: number
  size?: number
}

/** Scenario registry: register a builder to add a scenario */
const scenarios = new Map<string, (options: ScenarioOptions) => Scenario>([
  ['default', () => defaultScenario],
  ['empty', () => emptyScenario],
  ['fulfilled-wants', () => fulfilledWantsScenario],
  ['large', buildLargeScenario],
])

export const DEFAULT_SCENARIO = 'default'

export const scenarioNames = (): string[] => [...scenarios.keys()]

export const loadScenario = (
  name: string = DEFAULT_SCENARIO,
  options: ScenarioOptions = {},
): Scenario => {
  const build = scenarios.get(name)
  if (!build) {
    throw new Error(
      `Unknown mock scenario "${name}" (known: ${scenarioNames().join(', ')})`,
    )
  }
  return build(options)
}
