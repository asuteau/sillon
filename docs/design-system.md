# Sillon — Design System

What shipped, and why. The source of truth is the code; this doc points at it.

- Tokens, type roles, motion CSS: `src/styles.css`
- Brand components: `src/shared/components/brand/` (mark, wordmark, loader)
- Icons: `src/shared/components/icons/`
- shadcn primitives: `src/shared/components/ui/`
- Specimens the decisions were made from (open in a browser): `docs/brand/specimens/`
- Overview of every primitive, light and dark, mobile and desktop frames, with a hit-area overlay (flags controls under 44px): `pnpm design-system` (`scripts/design-system/`). Renders the real components, so it can't drift

---

## 1. Concept

**The groove.** _Sillon_ is French for the groove in a record. The visual signature is a single continuous spiral line: the mark, the loader, the Home icon and the launch screen are all that one line.

Typography is editorial and modernist, in the record-sleeve tradition (Blue Note, ECM): black, white and grey, hierarchy from weight and case, colour only where a record brings it.

---

## 2. Fonts

Two variable fonts, self-hosted as `.woff2` in `public/fonts/` (OFL, licences alongside), declared with `@font-face` in `src/styles.css`, split into latin and latin-ext by `unicode-range`.

No Google Fonts request: the PWA works offline and no third party sees who opens the app.

| Token            | Font                                    | Role                                                  |
| ---------------- | --------------------------------------- | ----------------------------------------------------- |
| `--font-sans`    | Familjen Grotesk (400–700)              | Display and UI                                        |
| `--font-display` | `var(--font-sans)`                      | Display role only — swap here to bring in a paid face |
| `--font-mono`    | Martian Mono (100–800, `wdth` 75–112.5) | Catalogue data: cat no., year, format, counts         |

### Type roles

Tailwind utilities in `src/styles.css`. They set family, weight, tracking and leading, never size: callers pick the size.

| Utility          | Setting                                       | Used for                       |
| ---------------- | --------------------------------------------- | ------------------------------ |
| `type-display`   | display, 700, tracking −0.045em, leading 0.95 | Page and sheet titles          |
| `type-title`     | display, 700, tracking −0.02em, leading 1.2   | Record titles in lists         |
| `type-caps`      | 500, uppercase, tracking 0.08em               | Artist names, section labels   |
| `type-catalogue` | mono, `font-stretch: 87.5%`, tabular numbers  | Catalogue lines, about 10–12px |

Leading goes through `--tw-leading` so a `text-*` size utility doesn't reset it.

**No italics.** Hierarchy comes from weight, case and tracking only. Familjen's italic is not shipped, and a sleeve-style system reads cleaner without a second voice; one less font file too.

---

## 3. Colour and tokens

The interface is warm paper and espresso, with copper-tinted lines: no pure black or white in the chrome (vinyl black stays the brand ground). Theme follows the OS (`prefers-color-scheme`); the theme toggle stores `light` / `dark` / `auto` in `localStorage` and sets `.light` or `.dark` on `<html>` (an inline script in `__root.tsx` does it before paint). Light and dark get equal care; the signature is strongest in dark.

### Copper is a material, not an accent

Records are the colour. A fixed accent would fight every cover on screen, and a stock brand-hue accent is what makes an app look like every other SaaS template. So:

- Colour on record screens comes from the current Cover (`--cover-tint`).
- **Copper lacquer** is the one brand material, from the copper master a record is pressed from.
- It's used only on brand moments, never for hover, selection, focus, links or any general interactive state.
- It has two renderings of the same three stops: **sweep** for marks (icon, favicon, launch screen, the groove mark in lacquer tone — the closing mark above "Bring your crates." — House sleeve shapes) and **satin** for buttons. A mark too thin to carry the gradient (a Portrait Leader's bar or column) is **solid** stop 2, `--lacquer-2`: a sweep on a 3px bar just reads as an uneven colour, and stop 1 all but vanishes on light grounds.
- **No text on the sweep.** Text on lacquer always goes on a satin button.

How copper was chosen, in order (specimens in `docs/brand/specimens/`, open in a browser):

| Specimen                            | What it compares                                                                                                                                       | Outcome                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `sillon-lacquer-studies.html`       | 8 directions: silver (before), groove iridescence (Sheen, Prism, Oil slick), warm metal (Gold disc, Copper master), single-hue tints (Oxblood, Cobalt) | Shortlist Sheen, Gold disc, Copper master |
| `sillon-lacquer-finalists.html`     | The finalists plus Warm sheen, on every lacquer surface, with contrast figures and a cover-hue picker                                                  | Gold disc or Copper master                |
| `sillon-lacquer-buttons.html`       | 9 button paints in gold and copper: Sweep, Satin, Brushed, Grooved, Specular, Plate, Rim, Label on black, Solid                                        | Satin; Copper master                      |
| `sillon-lacquer-copper-middle.html` | Copper's middle stop, `#b06d4a` vs a lightened `#ba7a55`, on marks, sleeves and satin buttons                                                          | `#b06d4a`: stays ≥ 3:1 on light grounds   |

### Token contract

The contract is **shadcn's variables**, defined for light (`:root`) and dark (`.dark`, and `@media (prefers-color-scheme: dark) { :root:not(.light) }` — keep the two dark blocks in sync). Components use the Tailwind colours they map to (`bg-background`, `text-muted-foreground`, `border-border`…), never raw values.

| Variable                          | Light                 | Dark                  | Notes                                          |
| --------------------------------- | --------------------- | --------------------- | ---------------------------------------------- |
| `--background`                    | `#f3ede2`             | `#1f1a17`             | Mirrored by the `theme-color` metas            |
| `--foreground`                    | `#2a221d`             | `#efe6da`             |                                                |
| `--card` / `--popover`            | `#faf6ee`             | `#26201c` / `#2a231f` |                                                |
| `--primary`                       | `#2a221d`             | `#efe6da`             | The text colour: solid warm brown / warm white |
| `--secondary` / `--accent`        | `#ecdfd2`             | `#3a2d26`             | Copper-tinted fills, not a hue accent          |
| `--muted` / `--muted-foreground`  | `#eee2d5` / `#6e6256` | `#30251f` / `#a09282` |                                                |
| `--border` / `--input` / `--ring` | warm, copper-tinted   | warm, copper-tinted   | Focus outline itself uses `--foreground`       |
| `--destructive`                   | oklch red             | oklch red             | The one hue in the UI chrome, for errors only  |
| `--radius`                        | `2px`                 |                       | See the shape rule                             |

### Sillon additions

| Variable                                        | What                                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `--lacquer`                                     | Sweep: copper master gradient, `120deg` over `--lacquer-1..3` (`#f2d3bf`, `#b06d4a` at 60%, `#e6b394`). Marks only, never text.      |
| `--lacquer-satin` / `--lacquer-satin-hover`     | Satin: `180deg` from `--lacquer-1` to `--lacquer-3`, lit from above, no dark band. Hover moves the bottom ~20% toward `--lacquer-2`. |
| `--lacquer-satin-shadow`                        | Satin's box-shadow: white top highlight (60%), 1px bottom line and `0 4px 14px` shadow at 35% of `--lacquer-2`.                      |
| `--lacquer-foreground`                          | `#0d0d0e`, the label on satin. It never sits on stop 2: ≈ 13.7:1 on stop 1, 10.4:1 on stop 3, ≈ 9:1 on the hover end.                |
| `--vinyl-black`                                 | `#0a0a0b` — the brand ground (icon, launch screen, vinyl house sleeve).                                                              |
| `--cover-tint`                                  | Set at runtime from the current Cover; neutral `oklch(0.62 0 0)` until then.                                                         |
| `--cover-glow-lightness` / `--cover-glow-alpha` | Per-theme relighting of the tint for the glow, so text over it stays AA.                                                             |

**Copper lacquer is for brand moments only**: app icon, launch screen, and the lacquer buttons (Random pick, Pick again, Scan, the landing CTA) — plus two non-interactive uses: the shapes on House sleeves, and each Portrait chart's Leader (solid `bg-(--lacquer-2)` on its bar or column; its count goes full-strength `text-foreground`, same size as the rest — never copper text, which is under 4.5:1 on light grounds). Never for hover, selection, focus or any general interactive state — that's what `--primary` and the neutrals are for. Buttons use `<Button variant="lacquer">` (satin); marks use `bg-(image:--lacquer)` (sweep). Satin and sweep are the same in light and dark: lacquer is a material, not a theme colour, so the dark blocks don't redefine it. Satin is derived from the stop tokens, so changing the stops updates both. SVG can't use a CSS gradient: `GrooveMark` builds a `<linearGradient>` from `var(--lacquer-1..3)`, and `pwa-assets.ts` repeats the stops as `LACQUER_STOPS` for resvg (`pwa-assets.test.ts` keeps them equal to `styles.css`).

### Cover tint

On record screens (`RecordScreen`, wherever a record opens from — Home, Random pick, Collection, Wantlist, Search) the container sets `style={{ '--cover-tint': tint }}` and renders `<CoverGlow tint={tint} />` first; the `cover-glow` utility draws a faint radial glow plus a 2px tinted top edge.

- `useCoverTint` samples the **Deezer** Cover only: Discogs images send no CORS headers, so a canvas can't read them. No Deezer match → neutral.
- `dominantTint` (`src/shared/utils/cover-tint.ts`) picks the dominant hue and fixes lightness at 0.62 and chroma at ≤ 0.09: the cover sets the hue, never how loud it is. Grey when the cover has no clear colour.
- House sleeves get no tint.
- `--cover-tint` is a registered `<color>` (`@property`), so a new tint cross-fades from the last one (160ms) instead of jumping.
- A Random pick and a Release opened from Search are prepared whole (`prepareRecordCover`): Cover decoded and tint sampled before the record shows, so cover, text and glow arrive in one fade. Search shows the groove loader in the record screen meanwhile; Marketplace prices may follow.
- `cover-tint.test.ts` checks text contrast over the glow in both themes.

---

## 4. Shapes: square like a sleeve, round like a record

| Shape     | Radius                     | Applies to                                                                       |
| --------- | -------------------------- | -------------------------------------------------------------------------------- |
| Square    | `2px` (`--radius`)         | Covers, cards, surfaces, inputs, dialogs                                         |
| Round     | `rounded-full`             | Anything pressable or record-like: buttons, chips, scan button, avatars, loaders |
| Exception | `14px` (`rounded-t-sheet`) | Top corners of bottom sheets only                                                |

Why: a sleeve is a square of card, a record is a disc. Surfaces that hold things (covers, cards, sheets) read as sleeves; things you press or that spin read as records. Two shapes, each with a meaning, so a glance tells you what's tappable.

No in-between radius: the 8–12px "SaaS card" is exactly the look we're leaving. `src/feature-screens.test.ts` fails on `rounded-md` through `rounded-4xl` in feature screens.

shadcn derives every radius from one `--radius`, which can't express "square surfaces, round controls". So `--radius` is 2px and `rounded-full` is written into the definitions of `Button` and `Chip` (the scan button is a `Button`; add it to any future avatar). Don't round a surface at a call site; `rounded-lg` there just resolves to 2px.

---

## 5. Motion

Fast and quiet: fades by default, three signatures, nothing else.

**The landing exemption.** The signed-out landing's films, the hero and its five feature loops (Collection, Wantlist, Scan, Random pick, Portrait), are motion design, not UI, and are exempt from "fast and quiet": longer holds, a camera with weight, staggered reveals, easings of their own (`out` `(.16,1,.3,1)`, `in-out`, a dolly and a toss, below). The exemption stops at the films' edges:

- Only inside a film's stage. The landing's headline, header, sections and closing groove follow the app's rules; the headline gets no entrance.
- Never in the app. Nothing a signed-in screen shows borrows from the films: Random pick is still a plain fade, no stagger, no camera.
- Still no springs (ADR 0005): a camera's weight is written as score keys, so every curve can be sampled, tested and held as a still.
- Each film is a pure score (`.score.ts`) played with the Web Animations API, transform and opacity only, no animation library. Out of focus is a **soft twin**, in every film: a copy of the part under a static blur, faded in over it by opacity, the sharp part giving way (`SoftTwin`); never an animated `filter: blur()`. It plays only on screen and in a visible tab, and under reduced motion shows its own still.

| Motion                      | Duration                                         | Easing                                                          |
| --------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Default (state, enter/exit) | 160ms opacity fade                               | `--ease-fade` = `cubic-bezier(.2,0,0,1)` (`ease-fade`)          |
| Cover → detail              | 320ms open, 280ms close                          | `--ease-platter` = `cubic-bezier(.65,0,.15,1)`                  |
| Groove loader               | ~800ms draw-in, short hold, loops (1100ms cycle) | platter                                                         |
| Groove draw-in (landing)    | ~800ms draw-in, once, closing mark               | platter                                                         |
| Groove draw-in (Portrait)   | ~800ms draw-in, once, on reveal                  | platter                                                         |
| Reading state, groove fill  | 600ms glide per request; count rolls ~300ms      | platter                                                         |
| Count badge (nav, Scan)     | changed digits slide 300ms; 0↔1 fades 160ms      | platter; `ease-fade`                                            |
| Sleeve pull                 | scroll-driven; timed moves 320ms                 | platter                                                         |
| Hero film (landing)         | 16s, once; then a 10.8s ambient hold, looped     | platter, fade; its own: out, in-out, dolly, toss `(.3,.1,.1,1)` |
| Collection loop (landing)   | 10s pass, looped; plays only on screen           | platter, fade, out, in-out; dolly `(.55,0,.12,1)`               |
| Wantlist loop (landing)     | 10s loop, in view only                           | platter, fade, out, in-out; its own: dolly `(.55,0,.12,1)`      |
| Random pick loop (landing)  | 11.2s loop, in view only                         | platter, fade, out, in-out                                      |
| Scan loop (landing)         | 12.8s loop (two 6.4s passes), in view only       | platter, fade, out, in-out; its own: dolly `(.55,0,.12,1)`      |
| Portrait loop (landing)     | 9.6s loop, in view only                          | platter, fade, in-out; its own: dolly `(.55,0,.12,1)`           |

**The count badge** (`CountBadge`, `useCountRoll`). Nav and Scan counts roll like an odometer: only the changed digits slide, up on add, down on remove (transform and opacity, WAAPI, 300ms platter); 0↔1 fades 160ms. Nothing plays on first show or when the profile first loads; reduced motion swaps instantly. The landing's Scan loop opts out (`animated={false}`): its score drives the count. Screen readers get the plain number.

**Signature 1 — cover → detail** (`src/shared/utils/cover-transition.ts`). The tapped Cover grows into the record screen's Cover and shrinks back on close. `setCoverOrigin` on tap, then `flyCover` animates a copy of the Cover above the sheet with the Web Animations API (transform only, no layout work) while the sheet just fades (`.sheet-fade`). The landing's Collection loop plays the same move as one of its own tracks.

**Signature 2 — groove loader** (`GrooveLoader`, `.groove-loader`). The spiral draws in from the outer edge like a needle, via `stroke-dashoffset` on a `pathLength="1"` path. Only on real waits — cold start (`AppShellPending`), long fetches — never as an added delay.

The same draw-in plays **once** on the landing, on the closing mark above "Bring your crates." (`.groove-draw-in`, 96px, lacquer tone). The closing mark stays undrawn (`.groove-undrawn`) until its section scrolls into view, then draws in and stops observing; it never replays during the page view.

**The reading state** (`ReadingState`, `.reading-state`, `.reading-groove`, `src/shared/utils/reading-state.ts`) is the groove loader holding a measure: a paced full read of a list (the Portrait's Collection read, later the Filters). The same spiral, outer edge in from 12 o'clock, over a faint full track of itself (14% `currentColor`); the drawn part is the share of records read (`stroke-dashoffset` on a `pathLength="1"` path), gliding 600ms platter at each request and closing exactly when the list is whole. `currentColor`, never lacquer. Undrawn, the path is hidden (a round cap would leave a dot). The readout: "Reading your collection" / "Reading your wantlist" (`type-caps`), the count in `type-catalogue` ("1,200 of 4,000", rolling to each new value over ~300ms) and "about N s left" (minutes from a minute on), from the Discogs requests left at the read's pace (`READ_PACE_MS`, `src/shared/utils/paced-read.ts`). Never a percentage. Two sizes: large (168px), centred in a page, readout stacked under it; small (30px), the readout beside it, the count and time left on one line (picker sheet, Portrait). It fades in after 1s, the router's default `pendingMs`, so a list read in one request (under 100 records) never flashes it. Exposed as a `progressbar` (value and "1,200 of 4,000" as its text); the readout itself is `aria-hidden`.

On the Portrait, the scan-based sections hold their place while the Collection is read (`PortraitHeldSections`): Top artists and Top styles as ten flat ranking rows, Pressing decade and Additions by year as flat columns on their baseline, all `--muted`, no pulse, like `SleevePullSkeleton`; the small reading state sits in the first section's top margin. Wholeness is unchanged — no figure before every Copy is read; the sections then fade in whole over the same space and their draw-ins play. A failed page keeps the retry line in its place.

The Portrait's ranking bars are the same draw-in, straightened: once, on reveal, from the start of the line (`.portrait-bar`), as their section fades in (`.portrait-reveal`). The time charts' columns (Pressing decade, Additions by year) draw up from the baseline the same way (`.portrait-column`). Every Portrait bar and column is neutral but the Leaders' (see §3): copper, nothing else changes — no larger type, which made the leading row a separate block. Entries tied for the most all lead; when every entry ties, none does.

**Signature 3 — Sleeve pull** (`SleevePull`, `.sleeve-pull-*`, `src/features/collection/sleeve-pull.ts`). Recent additions on Home: a strip of sleeves, 320px on desktop (edges faded with a mask), ≈60vw on a phone, capped at 28svh (never under 160px) below 640px wide, so short phones keep the Random pick prompt above the fold. The centred sleeve and its disc part around a shared centre — sleeve −20%, disc +20% of the sleeve width — so the pair stays centred; neighbours scale to 0.82 and dim. Scroll-driven, not timed: every frame, each slide's distance to the centre (`--pull-distance`, from the native scroll position) drives the pull, scale, dimming and the disc's turn, and native `scroll-snap` gives the momentum and settling. Timed moves (arrows, ←/→, a tapped neighbour, removal) glide over 320ms platter. Touch, trackpad, keys and the arrow buttons beside the caption (≥640px) move it; no mouse drag. Tapping the centred record opens its record screen with Signature 1: the disc tucks back during the flight and slides out again as the Cover lands from its flight back, while the screen finishes fading. Removing the centred record slides the next older one into the centre (the previous one if it was the last). The strip opens with the centred disc already out; it never plays an entrance. Until a slide's Cover is ready its disc stays the skeleton's flat disc, and the vinyl fades in with the Cover (300ms), so the vinyl never shows beside an empty sleeve. While Recent additions loads, the strip's own geometry stands in (`SleevePullSkeleton`): flat `--muted` sleeves, no shadow, no pulse, the centred one with a flat disc pulled out, a step off `--muted` (6% `--foreground`, no grooves or sheen; none under reduced motion, as the strip), with the caption's, attribution's and Random pick prompt's space held so nothing moves when the strip fades in over it in the same pose.

**Hero film** (`HeroFilm`, `HeroSet`, `src/features/landing/hero/`). The landing's hero: one continuous camera over a CSS 3D set built from Sillon's own objects, 16 seconds, then an ambient hold. Full width (to the screen's edges, at most 1440px), framed for the screen, not scaled: 16:9 from 768px up, about 4:5 on phones (`useHeroFraming`), each framing with its own layout and camera keys (`hero-cues.score.ts`). The h1, its subline and "Connect with Discogs" sit **above** the film at every width, on the page ground, on the first paint; no scrim, no entrance. From 768px up the whole hero fits above the fold: from 1024px the headline sits in two columns (the h1 left; subline, name line and CTA right, on its baseline), and the film takes the height left under the header and the headline, at most 16:9 of the page (never under 320px). On a band wider than 16:9 the 16:9 frame keeps its composition, centred, and more of the set shows either side: never cropped top or bottom. The band's edges are the page's, not the viewport's (`cqw` of the landing), so a desktop scrollbar never pushes it off-centre. Made-up records only, each with its generated Cover; the disc in its Vinyl colour (`pressingSurface()`).

| Beat         | Time (s) | Inside it                                                                                                                                                                                                                                                                                       |
| ------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Challenge    | 0–2      | Fades up from the page ground (0–0.7, out); Discogs-like text rows, small thumbnails, cold (colour drained), sharp, frontal; 18 rows (15 at 4:5)                                                                                                                                                |
| Cover first  | 2–5      | The rows flip into Covers in a wave (2.05 + 0.07 per row, 0.8s each), the colour comes back (2.1–3.6), a light sweeps the wall (3.35–4.85): unlit Covers sit in shade until it passes, darker (not paler) in light; depth opens (3.4–5.0): the Covers lift off the wall, the lens opens         |
| Scan a Stack | 5–10.5   | The camera finds three loose sleeves, back up (4.75–5.9); each scanned (5.95 / 6.95 / 7.95): finder, scan line, flash, the Stack's count rolls +0.4 later; onto the pile; one confirm (8.85–9.25); the wall makes room (8.8–9.55); the Stack flies into the collection, top first (9.25 + 0.18) |
| Hero record  | 10.5–14  | The newest Cover leaves the wall (10.55–11.85), the wall falls off into the dark; the camera pushes in, a touch past (12.35), settles (13.1); the disc slides out in its Vinyl colour (11.75–13.15), turning                                                                                    |
| Pull back    | 14–16    | The record comes round, −26° to +30° (13.7–16.3), the camera pulls back and orbits                                                                                                                                                                                                              |
| Hold         | 16.5 → ∞ | 10.8s loop: the disc turns (six turns), the camera drifts handheld; every drift is periodic over the loop, so it never shows a seam and never goes back to the Challenge                                                                                                                        |

- **The flight** is calm on purpose: each sleeve turns over in the first half of its flight, then glides in face up, square, one after the other, so the eye follows it home. **Added**: a light crosses each Cover as it seats, and the app's own line rises in a pill where the Stack's bar was, "3 records added to your Collection." (10.0–11.7).
- **The Stack's bar** is the app's (`Stack 1 → 3`, "Point at barcode", then "Add 3 to Collection", pressed once), over the film's bottom edge.
- **Sleeve backs** are printed paper in both themes (dimmed a touch on dark): never dark on dark. The finder is vinyl black, the scan line lacquer.
- **Light**: a key light (azimuth, elevation, strength over time) shades every face of the Stack's jackets and glints along their edges and bevels; a strip softbox's sheen crosses the Covers where its reflection lands; the disc's sheen turns with the light, not the record. Soft contact shadows on the wall and floor (static blur, only moved).
- **Lens**: rack focus follows the story (wall, each sleeve, the pile, the record). At the push-in it sits between the Cover and its disc, shallow, so the Cover stays readable as the disc comes out. Out of focus is a **soft twin**: a copy of the face under a static blur, faded in over it by the score. The film never animates `filter: blur()`: a blur moves pixels, so the browser would run it on the main thread every frame. Twins only on the large faces (wall Covers, a sleeve's front and back); edges fade instead, rows and the disc stay sharp.
- **Faces swap by the score** at a quarter turn (a row and its Cover, a sleeve's front and back, and their soft twins), not by `backface-visibility`: Firefox ignores it on a face without a transform of its own (the rows showed mirrored), and every browser once an ancestor flattens the 3D.
- A score on the film engine (ADR 0005, `src/features/landing/film/`): `HERO_SCORES[framing]` samples every tracked element (`data-track`) at any moment; in stage units (`cqw`), so it never re-bakes. The player bakes a part in spans (the intro's first 2s, then each span twice the last), in slices between frames, drops the samples the browser would draw anyway (holds, straight runs) and hands each span to the Web Animations API as it's ready: transform and opacity only, all on the compositor. The film starts once its opening is baked; the rest bakes while it plays. React never re-renders while it plays.
- The server and hydration render only the first frame, the page ground; the set is built once, on the client, for the screen's framing.
- Pauses off-screen and in a hidden tab (nothing is baked or played unseen), and resumes where it stopped.
- **Replay**: once the film reaches its hold, a "Replay" button (outline, small, bottom right, fading in) restarts it from 0. The only control in the film; the film itself is `aria-hidden` and inert. None with reduced motion.
- Reduced motion: one still, `score.still` (13.6s): the hero record held up, its disc out in its Vinyl colour, the wall soft behind it; no Replay.

**Collection loop** (`CollectionLoop`, `.collection-loop-*`, `src/features/landing/collection.score.ts`). The Collection section's film: Recent additions as the Sleeve pull (Signature 3) under a CSS 3D camera, then a Cover growing into its Record screen (Signature 1). One 10s pass, looped from 0 (`COLLECTION_SCORE`), four generated Covers taking turns. Beats (ms): the centred disc out, the camera drifting (0–1800); the disc tucks in (1800–2600) and the strip advances one slide (2400–3500, platter) as the camera swings with it, a touch past and back; the next disc pulls out (3300–4300) and its caption rises; the camera squares up and steps back to 0.78 (4800–5500, platter); the Cover grows from its sleeve into the Record screen's (5600–6500, platter) as the screen fades in, its disc tucking back; a glint crosses the Cover (6500–7600); heading and disc row rise; the strip turns over to the next record behind the screen (7400); the Cover shrinks back onto the centred sleeve (8400–9200), then its disc slides out as the camera swings back to its start (9200–10000, dolly `(.55,0,.12,1)`). Neighbours sit back (z −10), dimmed and out of focus: each slide's soft twin (a static 0.5cqw blur) fades in over it as it leaves the centre, by opacity. Discs turn once per 2s, five turns a pass. Frameless: the strip's edges fade into the page (mask, 10%), the Record screen's glow fades before the stage's edges. Plays only on screen; reduced motion holds the still at 1000ms: the Sleeve pull pose, disc out, captioned.

**Wantlist loop** (`WantlistFilm`, `src/features/landing/wantlist.score.ts`). The Wantlist section's film: a want becomes a Fulfilled want. A CSS 3D set under one lens (`perspective: 120cqw`), the Wantlist 36 units behind the Record screen, the camera the world's inverse. Built from the app's own pieces: `RecordRow`s on a `RecordList`, `RecordHeading`, `ReleaseListButtons`, `FulfilledWantPromptView`, with a generated Cover. Beats (ms into the 10s loop): pushed in on the Wantlist, the want lifts toward the lens and the others dim (500–1300, out); the camera dollies back through the Record screen, which comes out of its soft twin (a static 3cqw blur) as it passes (1500–3300, dolly, a touch past then settling), while the Wantlist racks out of focus behind (its soft twin, a static 1.5cqw blur, and 0.3 opacity); the Collection toggle is pressed and turns Owned (4100, fade), the key's sheen crossing the Cover (3800–5600); the prompt rises (4600–5200); Remove is pressed (6000); the camera pushes back through the screen to the Wantlist (6300–7900), where the want folds away (8400–9100, platter) and the count drops to 2. The set fades to the page ground (9350–10000) and the loop comes round in the dark, the want back in its place: the camera comes round exactly; the rest jumps only unseen.

- Plays only in view (and the tab visible); a score on the film engine with no beats, so React never re-renders while it plays.
- Frameless: the stage's edges fade (mask, 7%); the Record screen stands on the page ground lit by its Cover tint, fading out before the Wantlist behind.
- Reduced motion: one still, `WANTLIST_SCORE.still` (5400ms): the Record screen sharp, Owned, the prompt up, the Wantlist soft behind.

**Scan loop** (`ScanLoop`, `src/features/landing/scan.score.ts`). The Scan section's loop, 12.8s: two 6.4s passes, one sleeve each, seamless (the end is the start). In a shop crate (made-up records, generated Covers, CSS 3D through a 900px lens), the camera pushes in (200–1500, its own dolly `(.55,0,.12,1)`, a touch past, settling by 2100) as the front sleeve lifts and turns over to its back (`SleeveBack`, 200–1400, platter; light catches it mid-turn); the viewfinder's corners lock on the barcode (1400–1800, out), the scan line crosses it (1900–2350, in-out), the flash (2400, fade); the focus pulls off the sleeve (the crate's soft twin, a static 0.5cqw blur, faded in 2600–3200, platter) as the Stack of one rises with the match (`StackRow`, `StackBar`, 2700–3300, out). The first pass adds it to the Collection; the second switches "To Wantlist instead" first (3700–3900, fade). Added (4700), the panel and the sleeve leave and "1 record added to your …" rises, the app's own line (5000–5400); the camera eases back to the crate, one sleeve lighter (5400–6400). The sleeve put back fades in behind while the focus is on the panel. Faces swap by the score at a quarter turn, not by `backface-visibility` (the sleeve's fade flattens its 3D). The finder and scan line are vinyl black: they sit on the paper sleeve in both themes. Plays only in view; reduced motion: one still at 4200, the first sleeve matched, its Stack ready to add to the Collection, the sleeve behind out of focus.

**Random pick loop** (`RandomPickFilm`, `src/features/landing/random-pick.score.ts`). The Random pick section's loop, 11.2s, seamless (its last frame is its first). A crate of seven records (generated Covers) under a crane camera, CSS 3D under one perspective. "Pick for me" dips (500ms); the sleeves in front flick forward one after the other (700ms on, 120ms apart, out); the drawn record rises out of the crate with weight, a touch past and settling (1100–2700ms, platter then in-out), turning to face the camera as the camera cranes down and dollies in, while the crate falls back into the page's haze (95% `--background`) and a light crosses its Cover; its disc slides out in its Vinyl colour to the Sleeve pull's pose (2600–3400ms, platter), turning; its heading (`RecordHeading`) and "Pick again" rise in (out). "Pick again" (4500ms): the disc tucks in, the record drops home, the dig goes two sleeves deeper and the next record is drawn the same way (5950–8550ms). Then the pick closes: the record drops home, the sleeves settle back, back to front (10150ms on, 90ms apart, in-out), "Pick for me" returns and the camera cranes back up to where it started. Discs turn 6 times a loop (~33⅓ rpm). Frameless, on the page ground. Plays only on screen; reduced motion: one still, `RANDOM_PICK_SCORE.still` (the first record drawn, its disc out, heading and "Pick again" shown). Landing only: the app's own Random pick stays a plain fade.

**Portrait loop** (`PortraitFilm`, `.portrait-film*`, `src/features/landing/portrait.score.ts`). The landing's Portrait section: the Portrait's own figures and charts (`PortraitFigures`, `RankedList`, `TimeChart`) on a sheet, seen at an angle (rotateX 24°, rotateY −18°), the camera easing round to face it. Loop beats (ms): the Top artists bars draw in one after another, top first (700–1940, 800ms each, 110ms apart, platter); the leader's copper is drawn along its bar, a pale lacquer glint at its front (1900–2700, platter); the focus racks down to Pressing decade (2600–3400); its columns draw up (3100–4440, 90ms apart), each count fading in as its column tops out, and the 1970s column's copper is drawn up it (4300–5100); the camera settles almost square (6400) and holds the whole sheet in focus; the bars fade (8000–8500), the camera swings back to its angle (8000–9600, dolly), and the bars are undrawn while hidden, so the wrap is never seen.

- Rack focus: Pressing decade and the figures dim while out of focus, their soft twins (a static 0.3cqw blur) faded in over them; Top artists only dims, since its bars move while it's soft and a blur would repaint them every frame.
- The bars sit inside the charts, so each track names its bar (`data-track-target`); React can't rest them, so `src/styles.css` rests them at the loop's first frame (undrawn, not yet copper) unless motion is reduced. The leaders' copper is the score's `draw` (`--film-undrawn`) read as a gradient over the leader's own copper bar, so a neutral bar until drawn. It runs on the main thread and can lag the bars, so it clears the moment the bars are hidden.
- Light: a soft shade on the sheet's far corner, as strong as the tilt; a contact shadow under it.
- Plays only on screen. Reduced motion: one still, `PORTRAIT_SCORE.still` (7000ms, the hold): every bar whole, the leaders copper, the sheet in focus and almost square.

Home is laid out on the Sleeve pull's centre axis (`text-center` on Home's `Page`): the page title, the caption, the Discogs attribution and the Random pick prompt (`RandomPickPrompt`: question, subline, any error, button stacked, frameless — no card chrome) are all centred, at every width, including the loading and empty states. Home only; every other page title stays left-aligned.

**The disc** (`Disc`, `.disc-*`) is a brand object, like the mark: vinyl in the Release's Vinyl colour with fine grooves and a sheen, a label in the Cover tint (§3; grey for House sleeves, cross-fading from grey as the tint arrives), a printed line on the label so the turn shows, and a centre hole in `--background`. Square sleeve, round record (§4).

The disc's colour (`discSurface()`, `src/features/collection/disc-surface.utils.ts`) is drawn from the parsed Vinyl colour (CONTEXT.md) as static CSS gradients in `--disc-surface`; grooves and sheen stay on top, label and hole are unchanged, and nothing repaints per frame beyond the existing transforms. Unknown or unnamed → black. Same Release, same disc: splatter, marbling and blade angles are seeded by the Release id.

| Effect                 | Drawn as                                                                                                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Solid                  | The colour                                                                                                                                                                                                          |
| Translucent, clear     | The colour mixed with `transparent` (clear 35%, coloured 60%): the page shows through. A 1px rim and faint inner shade in `--foreground` keep the edge on either ground, whenever any of the colours is see-through |
| Splatter               | 12 drops with satellites in the named colours over the base (none named: black on light, white on dark)                                                                                                             |
| Marbled                | A soft conic swirl of base and veins plus elliptic smears; one colour → veins in black or white                                                                                                                     |
| Split                  | Hard-stop halves (thirds for three colours)                                                                                                                                                                         |
| Corona                 | The base at the centre, bleeding into a ring of the second colour out to the rim                                                                                                                                    |
| Ink spot               | Soft lobes of the second colour spreading from the centre                                                                                                                                                           |
| Propeller              | Hard-stop conic blades: each colour, or two colours twice                                                                                                                                                           |
| Twister                | Soft conic arms alternating two colours                                                                                                                                                                             |
| Yolk                   | A hard-edged centre disc of the second colour, the base as the rim                                                                                                                                                  |
| Etched                 | Fine radiating lines over the colour                                                                                                                                                                                |
| Hybrids (`*-splatter`) | The effect takes its first colours (split, yolk: two; marbled: one), the splatter the rest (none left: black or white drops)                                                                                        |
| Sparkle, pearl, glow   | Approximated overlays: glints of white, a faint iridescent conic, a pale green halo                                                                                                                                 |
| Picture disc           | The Cover on the disc, faint grooves over it                                                                                                                                                                        |

**The disc row** (`DiscRow`, `.disc-row*`) shows a Release's discs on the record screen, under the catalogue lines and above Marketplace: one Disc per disc (Disc count, CONTEXT.md), each in its own Vinyl colour, left to right in disc order, overlapping by 40%, disc 1 on top. 48px below 640px wide, 64px above; every disc the same size (7" and 10" are not told apart). At most four are drawn; beyond that, a `×N` count in the catalogue face follows them. Disc 1 is seeded by the Release id like the Sleeve pull's, so the two match; each next disc by the id plus its index, so a splatter set doesn't repeat itself. Static, no entrance of its own, and `aria-hidden`: the catalogue line already gives the format in words. No vinyl, no row.

Rules:

- No springs, anywhere, the landing's films included.
- In the app: no staggered list entrances, no camera, no crate-dig animation (Random pick is a plain fade; the landing's Random pick loop is a film, not the app).
- `prefers-reduced-motion`: every animation becomes a fade. Sheets fade instead of sliding, the loader shows the full groove and fades, the cover flight is skipped, the landing's films each show one still and play nothing (the hero: the hero record, its disc out; each loop: its own `still`, above), with no Replay, the landing's closing groove fades in whole (`.groove-fade-in`), Portrait bars and columns show whole as their section fades in. The reading state draws the same share in steps, without the glide, and its count jumps. Home's Sleeve pull keeps the disc in its sleeve and never shows it; neighbours still scale and dim (they follow the finger), removal cross-fades and the arrows jump. The landing's stills are stills, not motion: a disc pulled out in one stays out.

---

## 6. Icons

### Custom (`src/shared/components/icons/`)

Eight icons in the groove's line language, built on `Icon`: 24px grid, 1.5 stroke, round caps and joins, `currentColor`. Same props as lucide, so the two swap freely. Decorative unless given `aria-label`. Paths come from `docs/brand/specimens/sillon-icons.html`.

| Icon                | Drawing                                        |
| ------------------- | ---------------------------------------------- |
| `HomeIcon`          | The groove mark itself                         |
| `CollectionIcon`    | A record half out of its sleeve                |
| `WantlistIcon`      | A dashed empty sleeve                          |
| `FulfilledWantIcon` | A closed sleeve holding a record               |
| `ScanIcon`          | A barcode spaced like grooves, in a viewfinder |
| `RandomPickIcon`    | Two lines crossing: draw one at random         |
| `SearchIcon`        | A lens with one groove                         |
| `PortraitIcon`      | A portrait frame holding one groove            |

These are the domain's own actions and places; they carry the brand.

### lucide

For generic actions only: back, close, more, add, sort, external link, theme, errors. A base rule in `styles.css` sets `.lucide { stroke-width: 1.5 }` to match the custom set. CSS beats the attribute, so to change a stroke use an inline style, not the `strokeWidth` prop.

Prefer a text label over an icon wherever there is room.

---

## 7. House sleeves

See `CONTEXT.md` → **House sleeve**. A generated Cover, shown when Deezer has no artwork for a record.

- `houseSleeve()` (`src/shared/utils/house-sleeve.ts`) is deterministic per Master: seeded (FNV-1a) by the cover key, or artist + title when there is none. Never by Release details, so every Release of a Master gets the same sleeve, and it never shows the catalogue number.
- Design space: 5 layouts (`band`, `block`, `rules`, `circle`, `stack`) × 4 greyscale compositions (`paper`, `vinyl`, `graphite`, `ash`) × 4 placements. Copper lacquer is the only brand material.
- Colours are fixed values, not theme tokens: a sleeve is an object and looks the same in light and dark.
- Typeset with the artist (small uppercase, letter-spaced) and title (display weight and tracking). Below ~88px it shows the title's initial instead (container query).
- **Loading state**: `coverState()` returns `loading` / `image` / `house`. While artwork may still arrive, show a flat `bg-muted` square; a House sleeve only once we know there is no artwork, so it never flashes.
- **Covers are Deezer only**, in lists and on record screens alike: Discogs images are community-uploaded, uneven and per-Release, so `CoverArt` never shows them. A record with no Deezer match gets the same House sleeve everywhere.
- Lookups are remembered in `localStorage` (`src/shared/utils/cover-cache.ts`): matches for good, "no match" for 30 days. Deezer failures are never remembered, so they don't pin a House sleeve.
- **Monogram**: artists without a Discogs Artist picture get their initials (`monogram()`, `src/shared/utils/monogram.ts`) in `type-display` on `bg-muted`. Records get House sleeves, artists get Monograms.
- The landing page uses the same generator with made-up artists and titles, so no third-party cover art appears on public pages.

---

## 8. The mark

**The groove**: one Archimedean spiral drawn from the outer edge inwards (starting at 12 o'clock, clockwise), round caps. No disc body, no label. `grooveSpiralPath()` in `src/shared/utils/groove-spiral.ts`; `<GrooveMark size tone label?>` renders it.

Turns and stroke depend on rendered size, so the groove stays legible:

| Size   | Turns         |
| ------ | ------------- |
| ≥ 90px | 9             |
| ≥ 48px | 6             |
| ≥ 30px | 4             |
| < 30px | 2.5 (favicon) |

Stroke is ~38% of the gap between grooves, with a floor (thicker below 24px).

Tones:

- `lacquer` — copper lacquer gradient on vinyl black. Brand surfaces only: app icon, launch screen.
- `current` (default) — `currentColor`. Header, loader, anywhere in the UI.

**Wordmark**: "sillon", lowercase, Familjen 700, tracking −0.055em (`<Wordmark>`).

---

## 9. PWA assets

All generated from the mark by `scripts/generate-pwa-assets.ts` (resvg). Specs live in `src/shared/utils/pwa-assets.ts` and `startup-images.ts`.

```bash
pnpm generate:pwa-assets   # re-run after changing the mark, lacquer stops or vinyl black
```

| File                                        | Size                                     | Notes                          |
| ------------------------------------------- | ---------------------------------------- | ------------------------------ |
| `public/favicon.svg` + `favicon.ico`        | 32 (ico: 16, 32, 48)                     |                                |
| `public/icons/icon-192.png`, `icon-512.png` | 192, 512                                 | `purpose: any`                 |
| `public/icons/icon-512-maskable.png`        | 512                                      | Mark inside the 80% safe zone  |
| `public/icons/apple-touch-icon.png`         | 180                                      | Opaque; iOS rounds the corners |
| `public/splash/apple-splash-*.png`          | one per current iPhone portrait viewport | Linked from `__root.tsx`       |
| `docs/brand/readme-banner-{light,dark}.png` | 1280×400                                 | README `<picture>`, see below  |

**README banner**: groove left, wordmark and tagline ("Your Discogs collection, cover first.") right; dark on vinyl black, light on `--background`. resvg can't read WOFF2 or pick a variable font's weight, so the text renders from static Familjen 400/700 TTFs in `scripts/fonts/`.

**The system launch screen is always dark** — vinyl black with the lacquer groove, whatever the theme. It is a static image the OS shows before any of our code runs, so it can't follow the in-app toggle, and an iOS startup image can't switch with the OS theme either. Dark is where the signature is strongest, and a dark flash before a light app is gentler than a white flash before a dark one. Android uses the manifest's `background_color` (`#0a0a0b`) + icon; iOS uses the `apple-touch-startup-image` PNGs.

Sillon's own loading screen (app shell, cold start) does follow the theme and uses the groove loader.

`theme-color` has light (`#f3ede2`) and dark (`#1f1a17`) variants via `media="(prefers-color-scheme: …)"`, mirroring `--background`.

---

## 10. Components

- shadcn (style `base-nova`) + Base UI + vaul for behaviour and accessibility; all styling rewritten. Primitives live in `src/shared/components/ui/`.
- `Button` variants: `default` (solid `--primary`), `outline`, `secondary`, `ghost`, `destructive`, `link`, `lacquer` (satin, brand moments only — see §3), `lacquer-tint` (18% copper fill and edge, foreground label: the secondary brand action beside a lacquer button, e.g. Pick again).
- `Chip`: round, active chip is solid foreground.
- Bottom sheets: `Drawer` (vaul); 14px top corners.
- Screens: `Page` wraps every screen's content (the landing page excepted): `max-w-270`, 16px gutters, `24px` below the Header on mobile, `40px` from `sm`. Set it there, never per route.
- Focus: a 2px `--foreground` outline on every control, both themes.
- **Touch targets**: on `pointer: coarse` (the `coarse:` variant in `styles.css`, never viewport width) every pressable grows to 44px: Button `default` and `icon` 44, `lg` 48, `sm` and `icon-sm` 40 (dense rows only), Chip `py-[11px]` (padding, not min-height, so baseline-aligned counts stay centred), Input 44, BottomNav tabs 44×44 with 24px icons. Icons inside a Button go 16 → 20px: leave the icon unsized so Button's rule applies. Desktop pointers keep the compact sizes. **Floor**: every named size is at least shadcn base-nova's on desktop and touch (Button default 32, sm 28, lg 36; Toggle the same; Input 32), never below; `button.test.tsx` pins it. 28px or less (`sm`, `xs`, `icon-sm`, `icon-xs`) is for controls inside a dense row only (an allowlist in that test); header and standalone actions use `default`. Chip is a shadcn `Toggle`. Check with `pnpm design-system` under touch emulation: the overlay flags anything under 44px.
- **Footer and BottomNav** (below 640px): the Discogs notice is 10px with Legal trailing it inline, and the footer ends 80px below it to clear the BottomNav. The pill floats over a 96px fade from `--background` (non-interactive), so page text scrolling under it fades instead of running through it. The notice stays verbatim and visible (Discogs API terms).
- **Loading states**: content that will fill a space (page, list, section, record screen) loads as a `Skeleton` (`ui/skeleton.tsx`): flat `--muted`, no pulse, the loaded content's geometry so nothing shifts when it fades in. Size it against the real UI: reuse the real component's size classes or shared constants, never retyped values. Never a text-only loader ("Loading…"). `GrooveLoader` is for a control's own action in progress (Random pick, sort chips, Load more, scan rows) and for the cold-start shell (`AppShellPending`). Bespoke skeletons (`SleevePullSkeleton`, `PortraitHeldSections`) keep their own geometry.

---

## 11. Voice

- English UI. The French name is the only French touch; the landing says it once: "_Sillon_ — French for the groove in a record." Manifest and `<html>`: `lang="en"`.
- Short, plain and knowledgeable, like a good record-shop clerk.
- No exclamation marks, no "Oops", no cute errors.
- Use the glossary terms exactly as in `CONTEXT.md` (Cover, Master, Release, Wantlist, Fulfilled want, House sleeve…).
