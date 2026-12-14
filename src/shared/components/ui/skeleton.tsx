import { cn } from '#/shared/utils/cn'

// Placeholder = flat `--muted`, no pulse: it holds the loaded content's
// geometry so nothing moves when the content fades in
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn('rounded-(--radius) bg-muted', className)}
      {...props}
    />
  )
}

export { Skeleton }
