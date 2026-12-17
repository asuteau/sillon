import { stripDisambiguator } from './artist-name'

// Label counting rule, shared by the Collection and Wantlist Filters and Top
// labels: a Copy counts once per distinct Label, told apart by Discogs name,
// disambiguator included. Self-release pseudo-labels are not Labels.

const NOT_ON_LABEL = /^Not On Label\b/i

/** The distinct Labels a record carries, by Discogs name */
export const recordLabels = (
  labels: { name: string; catno?: string }[] | undefined,
): string[] => [
  ...new Set(
    (labels ?? []).map(({ name }) => name).filter((n) => !NOT_ON_LABEL.test(n)),
  ),
]

/** A Label as shown: without its disambiguator */
export const labelDisplayName = (label: string): string =>
  stripDisambiguator(label)
