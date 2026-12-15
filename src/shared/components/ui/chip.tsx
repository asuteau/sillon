import type * as React from 'react'

import { Toggle } from '#/shared/components/ui/toggle'

interface ChipProps extends Omit<
  React.ComponentProps<typeof Toggle>,
  'pressed' | 'onPressedChange'
> {
  active?: boolean
}

// A shadcn Toggle: the pressed chip is solid foreground. Chips that aren't
// toggles (Filter, Retry, remove) pass `aria-pressed={undefined}`
export const Chip = ({ active = false, ...props }: ChipProps) => (
  <Toggle pressed={active} {...props} />
)

// Chips always sit on one line; narrow screens scroll it sideways.
// The inner padding keeps the focus outline clear of the scroll clip
export const ChipRow = ({
  className,
  children,
  ...props
}: React.ComponentProps<'div'>) => (
  <div data-slot="chip-row" className={className} {...props}>
    <div className="-m-1 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {children}
    </div>
  </div>
)
