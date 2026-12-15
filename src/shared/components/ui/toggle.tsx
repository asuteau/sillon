import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'

import { cn } from '#/shared/utils/cn'

// Sized by padding, not height: baseline-aligned counts stay centred
// Pressable = round like a record; pressed is solid foreground (the Chip look)
const toggleCva = cva(
  "group/toggle inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border border-border text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-160 ease-fade outline-none select-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:pointer-events-none disabled:opacity-50 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:text-background [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      size: {
        default:
          'min-w-8 px-3 py-1.5 coarse:py-[11px] has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5',
        sm: "min-w-7 px-2.5 py-1 coarse:py-[9px] text-[0.8rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: 'min-w-9 px-3.5 py-2 coarse:py-[13px]',
      },
    },
    defaultVariants: { size: 'default' },
  },
)

const toggleVariants = (props?: VariantProps<typeof toggleCva>) =>
  cn(toggleCva(props))

function Toggle({
  className,
  size = 'default',
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleCva>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleCva({ size }), className)}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
