// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { Button, buttonVariants } from './button'
import { badgeVariants } from './badge'
import { toggleVariants } from './toggle'

const SIZES = [
  'xs',
  'default',
  'sm',
  'lg',
  'icon-xs',
  'icon',
  'icon-sm',
  'icon-lg',
] as const

// shadcn base-nova's sizes in px: the floor on desktop (and the touch sizes
// never go below it either). Sillon may go above, never below.
const SHADCN_BUTTON = {
  xs: 24,
  default: 32,
  sm: 28,
  lg: 36,
  'icon-xs': 24,
  icon: 32,
  'icon-sm': 28,
  'icon-lg': 36,
} as const
const SHADCN_TOGGLE = { default: 32, sm: 28, lg: 36 } as const

const px = (classes: string, prefix: string, variant = '') => {
  const found = classes
    .split(' ')
    .find((c) => c.startsWith(`${variant}${prefix}-`))
  if (!found) return null
  const arbitrary = /\[(\d+)px\]$/.exec(found)
  return arbitrary ? Number(arbitrary[1]) : Number(found.split('-').pop()) * 4
}

const VARIANTS = [
  'default',
  'outline',
  'secondary',
  'ghost',
  'destructive',
  'link',
  'lacquer',
] as const

describe('buttonVariants', () => {
  it.each(SIZES)('size %s is fully round', (size) => {
    const classes = buttonVariants({ size }).split(' ')
    expect(classes).toContain('rounded-full')
    expect(classes.filter((c) => /^rounded-(?!full)/.test(c))).toEqual([])
  })

  it.each(VARIANTS)('variant %s has no press bounce', (variant) => {
    expect(buttonVariants({ variant })).not.toMatch(/translate-y/)
  })

  it('default is solid foreground', () => {
    expect(buttonVariants()).toMatch(/\bbg-primary\b/)
    expect(buttonVariants()).toMatch(/\btext-primary-foreground\b/)
  })

  it('lacquer paints with satin, not the sweep, with dark text', () => {
    const classes = buttonVariants({ variant: 'lacquer' })
    expect(classes).toMatch(/(^| )bg-\(image:--lacquer-satin\)( |$)/)
    expect(classes).toMatch(/(^| )shadow-\(--lacquer-satin-shadow\)( |$)/)
    expect(classes).toMatch(
      /(^| )hover:bg-\(image:--lacquer-satin-hover\)( |$)/,
    )
    expect(classes).not.toMatch(/bg-\(image:--lacquer\)/)
    expect(classes).toMatch(/\btext-lacquer-foreground\b/)
  })

  // A transparent border would show the page as a ring around the satin
  it('lacquer has no border, even without cn()', () => {
    const classes = buttonVariants({ variant: 'lacquer' }).split(' ')
    expect(classes).toContain('border-0')
    expect(classes).not.toContain('border')
  })

  it('fades over 160ms with the fade easing', () => {
    const classes = buttonVariants()
    expect(classes).toMatch(/\bduration-160\b/)
    expect(classes).toMatch(/\bease-fade\b/)
  })
})

describe('Button', () => {
  it('renders a lacquer button', () => {
    render(<Button variant="lacquer">Connect with Discogs</Button>)
    const button = screen.getByRole('button', { name: 'Connect with Discogs' })
    expect(button.className).toMatch(/text-lacquer-foreground/)
  })
})

describe('sizes never go below shadcn', () => {
  it.each(SIZES)('Button %s on desktop and touch', (size) => {
    const classes = buttonVariants({ size })
    const prop = size.startsWith('icon') ? 'size' : 'h'
    expect(px(classes, prop)).toBeGreaterThanOrEqual(SHADCN_BUTTON[size])
    expect(px(classes, prop, 'coarse:')).toBeGreaterThanOrEqual(
      SHADCN_BUTTON[size],
    )
  })

  // Toggle is sized by padding (line 20px + 2px border + 2 × py)
  it.each(['default', 'sm', 'lg'] as const)(
    'Toggle %s on desktop and touch',
    (size) => {
      const classes = toggleVariants({ size })
      expect(22 + 2 * (px(classes, 'py') ?? 0)).toBeGreaterThanOrEqual(
        SHADCN_TOGGLE[size],
      )
      expect(
        22 + 2 * (px(classes, 'py', 'coarse:') ?? 0),
      ).toBeGreaterThanOrEqual(SHADCN_TOGGLE[size])
    },
  )

  it('Badge is at least shadcn h-5 and Checkbox size-4', () => {
    expect(px(badgeVariants(), 'h')).toBeGreaterThanOrEqual(20)
    const checkbox = readFileSync(join(__dirname, 'checkbox.tsx'), 'utf8')
    expect(checkbox).toMatch(/\bsize-(4|5|6)\b/)
  })

  it('Input is at least shadcn h-8, on desktop and touch', () => {
    const source = readFileSync(join(__dirname, 'input.tsx'), 'utf8')
    expect(source).toMatch(/\bh-(8|9|10|11|12)\b/)
    expect(source).toMatch(/coarse:h-(8|9|10|11|12)\b/)
  })
})

// sm and xs are 28px or less on desktop: only for controls inside a dense row
const DENSE_ROWS = [
  'features/search/components/VersionRow.tsx',
  'features/wantlist/components/FulfilledWantPrompt.tsx',
  'features/scan/components/StackRow.tsx',
  'shared/components/ui/button.tsx',
  'shared/components/ui/toggle.tsx',
]

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name)
    if (e.isDirectory()) return sourceFiles(path)
    return /\.tsx$/.test(e.name) && !/\.test\./.test(e.name) ? [path] : []
  })

describe('small sizes', () => {
  it('are used only inside dense rows', () => {
    const src = join(__dirname, '../../..')
    const offenders = sourceFiles(src)
      .filter((f) => !DENSE_ROWS.some((r) => f.endsWith(r)))
      .filter((f) =>
        /size(=|: )["']?\{?["'](xs|sm|icon-xs|icon-sm)["']/.test(
          readFileSync(f, 'utf8'),
        ),
      )
    expect(offenders).toEqual([])
  })
})
