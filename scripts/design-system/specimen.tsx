import '#/styles.css'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRouteWithContext,
  createRouter,
} from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ExternalLink,
  Info,
  MoreHorizontal,
  Plus,
  X,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

import { profileQueryOptions } from '#/features/profile/profile.queries'
import { BottomNav } from '#/shared/components/BottomNav'
import { CountBadge } from '#/shared/components/CountBadge'
import { Header } from '#/shared/components/Header'
import { HouseSleeve } from '#/shared/components/HouseSleeve'
import { ReadingState } from '#/shared/components/ReadingState'
import { RecordHeading } from '#/shared/components/RecordHeading'
import { MasterCard } from '#/features/search/components/MasterCard'
import { RecordList } from '#/shared/components/RecordList'
import { SortChips } from '#/shared/components/SortChips'
import { ThemeToggle } from '#/shared/components/ThemeToggle'
import { Disc } from '#/shared/components/brand/Disc'
import { GrooveLoader } from '#/shared/components/brand/GrooveLoader'
import { GrooveMark } from '#/shared/components/brand/GrooveMark'
import { Wordmark } from '#/shared/components/brand/Wordmark'
import { CollectionIcon } from '#/shared/components/icons/CollectionIcon'
import { FulfilledWantIcon } from '#/shared/components/icons/FulfilledWantIcon'
import { HomeIcon } from '#/shared/components/icons/HomeIcon'
import { PortraitIcon } from '#/shared/components/icons/PortraitIcon'
import { RandomPickIcon } from '#/shared/components/icons/RandomPickIcon'
import { ScanIcon } from '#/shared/components/icons/ScanIcon'
import { SearchIcon } from '#/shared/components/icons/SearchIcon'
import { WantlistIcon } from '#/shared/components/icons/WantlistIcon'
import { Button } from '#/shared/components/ui/button'
import { Chip, ChipRow } from '#/shared/components/ui/chip'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '#/shared/components/ui/dialog'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '#/shared/components/ui/drawer'
import { Input } from '#/shared/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '#/shared/components/ui/sheet'
import type { ListSort } from '#/shared/utils/list-sort'

const params = new URLSearchParams(location.search)
const MEASURE = params.get('measure') === '1'
const MIN_TARGET = 44

const VARIANTS = [
  'default',
  'outline',
  'secondary',
  'ghost',
  'destructive',
  'link',
  'lacquer',
] as const
const TEXT_SIZES = ['sm', 'default', 'lg'] as const
const ICON_SIZES = ['icon-sm', 'icon', 'icon-lg'] as const

const COLOURS = [
  'background',
  'foreground',
  'card',
  'popover',
  'primary',
  'secondary',
  'muted',
  'muted-foreground',
  'accent',
  'border',
  'input',
  'destructive',
] as const
const LACQUER = ['--lacquer-1', '--lacquer-2', '--lacquer-3'] as const

const Section = ({
  id,
  title,
  note,
  children,
}: {
  id: string
  title: string
  note?: string
  children: ReactNode
}) => (
  <section id={id} className="border-t border-border py-8">
    <h2 className="type-caps mb-1 text-xs text-muted-foreground">{title}</h2>
    {note && <p className="mb-4 text-xs text-muted-foreground">{note}</p>}
    <div className="flex flex-col gap-4">{children}</div>
  </section>
)

const Row = ({ label, children }: { label?: string; children: ReactNode }) => (
  <div className="flex flex-col gap-2">
    {label && (
      <p className="type-catalogue text-[10px] text-muted-foreground">
        {label}
      </p>
    )}
    <div className="flex flex-wrap items-center gap-3">{children}</div>
  </div>
)

const CUSTOM_ICONS = [
  ['Home', HomeIcon],
  ['Collection', CollectionIcon],
  ['Wantlist', WantlistIcon],
  ['FulfilledWant', FulfilledWantIcon],
  ['Scan', ScanIcon],
  ['RandomPick', RandomPickIcon],
  ['Search', SearchIcon],
  ['Portrait', PortraitIcon],
] as const

const LUCIDE_ICONS = [
  ['ChevronLeft', ChevronLeft],
  ['X', X],
  ['MoreHorizontal', MoreHorizontal],
  ['Plus', Plus],
  ['ArrowUp', ArrowUp],
  ['ArrowDown', ArrowDown],
  ['ExternalLink', ExternalLink],
  ['Info', Info],
] as const

const Specimen = () => {
  const [sort, setSort] = useState<ListSort>({ sort: 'added', order: 'desc' })
  const [chip, setChip] = useState(true)

  // ThemeToggle applies the OS theme on mount; the frame's ?theme= wins.
  // A parent's effect runs after its children's
  useEffect(() => {
    const theme = params.get('theme') === 'dark' ? 'dark' : 'light'
    document.documentElement.classList.remove('light', 'dark')
    document.documentElement.classList.add(theme)
    document.documentElement.style.colorScheme = theme
  }, [])

  return (
    <div className="mx-auto min-h-screen max-w-270 bg-background px-4 pt-6 pb-32 text-foreground">
      <h1 className="type-display text-4xl">Design system</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {window.innerWidth}px wide · {params.get('theme')} ·{' '}
        <span id="summary" />
      </p>

      <Section id="colour" title="Colour tokens">
        <div className="grid grid-cols-3 gap-2">
          {COLOURS.map((c) => (
            <div key={c} className="flex flex-col gap-1">
              <div
                className="h-10 rounded-(--radius) border border-border"
                style={{ background: `var(--${c})` }}
              />
              <span className="type-catalogue text-[10px]">{c}</span>
            </div>
          ))}
        </div>
        <Row label="Copper lacquer: stops, sweep, satin">
          {LACQUER.map((v) => (
            <div
              key={v}
              className="size-10 rounded-(--radius)"
              style={{ background: `var(${v})` }}
            />
          ))}
          <div className="h-10 w-24 rounded-(--radius) bg-(image:--lacquer)" />
          <div className="h-10 w-24 rounded-(--radius) bg-(image:--lacquer-satin)" />
        </Row>
      </Section>

      <Section id="type" title="Type roles">
        <p className="type-display text-4xl">Type display</p>
        <p className="type-title text-xl">Type title, record titles</p>
        <p className="type-caps text-xs">Type caps, artist names</p>
        <p className="type-catalogue text-xs">
          TYPE CATALOGUE · 1984 · LP · 1,200
        </p>
        <p className="text-base">Body 16px, Familjen Grotesk</p>
        <p className="text-sm">Body 14px</p>
        <p className="text-xs text-muted-foreground">Muted 12px</p>
      </Section>

      <Section
        id="shapes"
        title="Shapes"
        note="Square like a sleeve, round like a record"
      >
        <Row>
          <div className="flex size-16 items-center justify-center rounded-(--radius) border border-border bg-card text-xs">
            2px
          </div>
          <div className="flex size-16 items-center justify-center rounded-full border border-border bg-card text-xs">
            full
          </div>
          <div className="flex h-16 w-24 items-start justify-center rounded-t-sheet border border-border bg-card pt-2 text-xs">
            14px top
          </div>
        </Row>
      </Section>

      <Section
        id="button"
        title="Button"
        note="Variant × size. Icon sizes carry a 16px or smaller icon."
      >
        {VARIANTS.map((variant) => (
          <Row key={variant} label={variant}>
            {TEXT_SIZES.map((size) => (
              <Button key={size} variant={variant} size={size}>
                {size}
              </Button>
            ))}
            {ICON_SIZES.map((size) => (
              <Button
                key={size}
                variant={variant}
                size={size}
                aria-label={size}
              >
                <Plus />
              </Button>
            ))}
          </Row>
        ))}
        <Row label="With icon, disabled">
          <Button>
            <Plus data-icon="inline-start" />
            Add
          </Button>
          <Button disabled>Disabled</Button>
          <Button variant="lacquer" disabled>
            Disabled
          </Button>
        </Row>
      </Section>

      <Section id="chip" title="Chip, SortChips">
        <Row>
          <Chip active={chip} onClick={() => setChip(!chip)}>
            Active
          </Chip>
          <Chip>Idle</Chip>
        </Row>
        <ChipRow>
          <Chip>One</Chip>
          <Chip>Two</Chip>
          <Chip>Three</Chip>
          <Chip>Four</Chip>
          <Chip>Five</Chip>
        </ChipRow>
        {/* Search's filters: mono count and label share a baseline */}
        <ChipRow>
          <Chip active className="items-baseline">
            Studio albums
            <span className="type-catalogue text-[11px] opacity-60">8</span>
          </Chip>
          <Chip className="items-baseline">
            EPs
            <span className="type-catalogue text-[11px] opacity-60">1</span>
          </Chip>
          <Chip className="items-baseline">
            Compilations
            <span className="type-catalogue text-[11px] opacity-60">10</span>
          </Chip>
        </ChipRow>
        <SortChips
          value={sort}
          onSelect={(key) =>
            setSort((s) => ({
              sort: key,
              order: s.sort === key && s.order === 'desc' ? 'asc' : 'desc',
            }))
          }
        />
      </Section>

      <Section id="master-card" title="MasterCard (Search badges)">
        <RecordList>
          {[
            { id: 1, inCollection: true, inWantlist: false },
            { id: 2, inCollection: false, inWantlist: true },
            { id: 3, inCollection: true, inWantlist: true },
            { id: 4, inCollection: false, inWantlist: false },
          ].map((m) => (
            <MasterCard
              key={m.id}
              master={{
                ...m,
                title: 'Alive 2007',
                artist: 'Daft Punk',
                credits: ['Daft Punk'],
                year: 2007,
                formats: ['CD'],
              }}
              onClick={() => {}}
            />
          ))}
        </RecordList>
      </Section>

      <Section id="input" title="Input">
        <Input placeholder="Search your collection" />
        <Input aria-invalid defaultValue="Invalid" />
        <Input disabled placeholder="Disabled" />
      </Section>

      <Section
        id="icons"
        title="Icons"
        note="Custom at 16px (as in the nav) and 24px; lucide at 16px."
      >
        <Row label="Custom, 16 / 24px">
          {CUSTOM_ICONS.map(([name, Icon]) => (
            <div key={name} className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-2">
                <Icon className="size-4" />
                <Icon className="size-6" />
              </div>
              <span className="type-catalogue text-[9px] text-muted-foreground">
                {name}
              </span>
            </div>
          ))}
        </Row>
        <Row label="lucide, 16px">
          {LUCIDE_ICONS.map(([name, Icon]) => (
            <div key={name} className="flex flex-col items-center gap-1">
              <Icon className="size-4" />
              <span className="type-catalogue text-[9px] text-muted-foreground">
                {name}
              </span>
            </div>
          ))}
        </Row>
      </Section>

      <Section id="brand" title="Brand">
        <Row label="GrooveMark, current: 24 / 48 / 96">
          <GrooveMark size={24} />
          <GrooveMark size={48} />
          <GrooveMark size={96} />
        </Row>
        <Row label="GrooveMark, lacquer (on vinyl black)">
          <div className="rounded-(--radius) bg-(--vinyl-black) p-3">
            <GrooveMark size={72} tone="lacquer" />
          </div>
        </Row>
        <Row label="Wordmark">
          <Wordmark className="text-3xl" />
        </Row>
        <Row label="GrooveLoader">
          <GrooveLoader size={64} />
        </Row>
        <Row label="Disc: black, red, clear (see-through)">
          {[
            { surface: undefined, seeThrough: false },
            {
              surface: 'linear-gradient(#b3261e, #b3261e)',
              seeThrough: false,
            },
            {
              surface:
                'linear-gradient(color-mix(in oklab, #7fb2d9 40%, transparent), color-mix(in oklab, #7fb2d9 40%, transparent))',
              seeThrough: true,
            },
          ].map((d, i) => (
            <div key={i} className="relative size-20">
              <div className="disc-slot absolute inset-0 [&>.disc]:inset-0">
                <Disc surface={d.surface} seeThrough={d.seeThrough} />
              </div>
            </div>
          ))}
        </Row>
        <Row label="House sleeve">
          {[
            ['Low Tide', 'Glass Harbour'],
            ['Mono Field', 'Night Shift'],
            ['The Rules', 'Stack'],
            ['Orbit', 'Circle Line'],
          ].map(([artist, title]) => (
            <HouseSleeve
              key={title}
              artist={artist}
              title={title}
              className="size-24"
            />
          ))}
        </Row>
        <Row label="Monogram">
          <div className="type-display flex size-12 items-center justify-center rounded-full bg-muted text-lg">
            SB
          </div>
        </Row>
      </Section>

      <Section id="shared" title="Shared pieces">
        <Row label="CountBadge">
          <CountBadge count={7} animated={false} />
          <CountBadge count={1200} animated={false} />
        </Row>
        <Row label="ThemeToggle">
          <ThemeToggle />
        </Row>
        <Row label="RecordHeading">
          <RecordHeading
            artist="Low Tide"
            title="Glass Harbour"
            catalogue={['1984 · LP · Album', 'Harbour Records · HR-001']}
          />
        </Row>
        <Row label="ReadingState, small / large">
          <ReadingState
            list="collection"
            read={1200}
            total={4000}
            requestsLeft={28}
            size="small"
          />
        </Row>
        <ReadingState list="wantlist" read={300} total={400} requestsLeft={1} />
      </Section>

      <Section
        id="overlays"
        title="Overlays"
        note="Real components, opened in this frame's theme."
      >
        <Row>
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>
              Dialog
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dialog</DialogTitle>
                <DialogDescription>Square, 2px corners.</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="outline">Drawer</Button>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Drawer</DrawerTitle>
                <DrawerDescription>Bottom sheet, 14px top.</DrawerDescription>
              </DrawerHeader>
            </DrawerContent>
          </Drawer>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>
              Sheet
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Sheet</SheetTitle>
                <SheetDescription>Side sheet.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </Row>
      </Section>

      <Section
        id="chrome"
        title="App chrome"
        note="Header and BottomNav as the app renders them (BottomNav shows below 640px)."
      >
        <div className="-mx-4">
          <Header />
        </div>
      </Section>

      <BottomNav />
    </div>
  )
}

// Hit areas: every control outlined; red under 44px (the touch minimum)
const measure = () => {
  document.getElementById('measure-layer')?.remove()
  const layer = document.createElement('div')
  layer.id = 'measure-layer'
  layer.style.cssText =
    'position:absolute;inset:0;pointer-events:none;z-index:99999'
  let small = 0
  let total = 0
  const els = document.querySelectorAll<HTMLElement>(
    'a[href],button,input,[role=button]',
  )
  els.forEach((el) => {
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) return
    total++
    const under = Math.min(r.width, r.height) < MIN_TARGET
    if (under) small++
    const box = document.createElement('div')
    box.style.cssText = `position:absolute;left:${r.left + scrollX}px;top:${r.top + scrollY}px;width:${r.width}px;height:${r.height}px;outline:1px solid ${under ? '#e5484d' : '#30a46c'};background:${under ? 'rgb(229 72 77 / .12)' : 'transparent'}`
    const tag = document.createElement('span')
    tag.textContent = `${Math.round(r.width)}×${Math.round(r.height)}`
    tag.style.cssText = `position:absolute;left:100%;top:0;font:8px monospace;color:${under ? '#e5484d' : '#30a46c'};white-space:nowrap`
    box.append(tag)
    layer.append(box)
  })
  document.body.append(layer)
  const summary = document.getElementById('summary')
  if (summary)
    summary.textContent = `${small} of ${total} controls under ${MIN_TARGET}px`
}

const Measure = () => {
  useEffect(() => {
    if (!MEASURE) return
    const id = setInterval(measure, 600)
    return () => clearInterval(id)
  }, [])
  return null
}

const queryClient = new QueryClient()
// Server fn types don't expose the shape; the real one is { currency, counts }
queryClient.setQueryData(profileQueryOptions('demo').queryKey, {
  currency: 'EUR',
  recordCount: 214,
  wantlistCount: 12,
} as never)

const rootRoute = createRootRouteWithContext<{ user: { username: string } }>()({
  component: () => (
    <>
      <Specimen />
      <Measure />
    </>
  ),
})

const router = createRouter({
  routeTree: rootRoute,
  history: createMemoryHistory({ initialEntries: ['/'] }),
  context: { user: { username: 'demo' } },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
