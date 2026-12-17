import { Badge } from '#/shared/components/ui/badge'
import { useCountRoll } from '#/shared/hooks/use-count-roll'

interface CountBadgeProps {
  count: number | undefined
  // Digits roll and the badge fades; off where a score drives the count
  animated?: boolean
}

// A soft pill beside its label, like shadcn's tab badges. Catalogue data → Martian Mono; hidden when there is nothing to count
export const CountBadge = ({ count, animated = true }: CountBadgeProps) => {
  const { isHidden, shown, columns, rootRef } = useCountRoll(count, animated)

  if (isHidden) return null

  return (
    <Badge
      ref={rootRef}
      role="img"
      aria-label={String(shown)}
      className="min-w-5 bg-secondary px-1.5 font-mono text-xs leading-none font-medium text-secondary-foreground tabular-nums [font-stretch:87.5%]"
    >
      <span aria-hidden className="flex">
        {columns.map(({ digit, from }, i) => (
          <span
            key={columns.length - i}
            className="relative inline-block h-[1em] overflow-hidden"
          >
            {digit && (
              <span
                data-roll={from === undefined ? undefined : 'in'}
                className="block"
              >
                {digit}
              </span>
            )}
            {from && (
              <span data-roll="out" className="absolute inset-x-0 top-0 block">
                {from}
              </span>
            )}
          </span>
        ))}
      </span>
    </Badge>
  )
}
