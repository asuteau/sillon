# Mock mode

Run the app with no Discogs login and no network: `pnpm dev:mock`. Why this shape: ADR 0006.

Sets `SILLON_MOCK=1`. Refused when `NODE_ENV=production`. Discogs and Deezer are replaced by an in-memory implementation (Deezer covers are local generated images). The app starts **logged out**; the landing Login button works and skips OAuth.

## Seam

All Discogs calls go through `discogsRequest` (`services/discogs.server.ts`). In mock mode it dispatches to the in-memory Discogs instead of `fetch`. Never call `fetch` on Discogs directly.

An endpoint without a mock throws "not mocked"; it never reaches the real Discogs. Mock endpoints are added as features need them. Mocked so far: profile, Collection (list with sort and paging, Copies of a Release, add and remove a Copy, value), Release detail, marketplace stats and price suggestions, Wantlist (list with sort and paging, add, remove), Master and artist search (`/database/search` with `type=master|artist`), Master detail and pressings, artist detail. Profile counts follow the store. Owned/Wanted Master badges follow the live store; Masters nobody owns (compilation, live, EP, unofficial, a homonym, a collaboration) exercise the Discography rules. Barcode lookup for Scan a Stack (`/database/search?barcode=`; the default scenario has an owned, an unowned and an unmatched barcode).

Deezer: `getDeezerCover` returns a deterministic local SVG cover in mock mode (`services/mock-deezer.server.ts`), or null for a Release seeded without cover. The real matching code is untouched.

Scenarios live in `services/mock-scenarios.server.ts` (registry) and `mock-scenario-default.server.ts` (hand-written data). A scenario is `{ releases, copies, wants }`; add one by registering a builder.

## Control routes

HTTP only, present only in mock mode. Every driver uses these; none has a private hook.

| Route                                                  | Effect                                                                                                                                        |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /__mock/reset?scenario=<name>&seed=<n>&size=<n>` | Reset the caller's state and load a scenario; returns `{ scenario, sessionId, collection, wantlist }` (400 on unknown scenario or bad number) |
| `GET /__mock/state`                                    | Dump the caller's store (assert without going via the UI)                                                                                     |
| `POST /__mock/login`                                   | Set the fake session cookies (Set-Cookie), return `{ sessionId }`                                                                             |

Outside mock mode the routes answer 404. One splat route file (`routes/[_][_]mock.$.ts`) delegates to `services/mock-control.server.ts`.

State is keyed by a mock session id cookie, so parallel browser contexts are isolated. No cookie: the `default` session.

Login rule: with a `sillon-mock-session` cookie, `POST /__mock/login` reuses that id and keeps its state. Without one it mints a new id and adopts the `default` session's state (the `default` session is then pristine again). So a cookie-less driver orders: `POST /__mock/reset?scenario=...`, then `POST /__mock/login` (or the UI Login button); the login sees the reset. With a cookie jar, any order works, reset after login included. Two fresh contexts that never reset stay isolated; run cookie-less reset+login pairs one context at a time.

## Scenarios

| Name              | Contents                                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| `default`         | ~30 hand-written Releases: duplicate Copies, a Release with no Master, a Fulfilled want, a CJK title, no cover |
| `empty`           | New user: empty Collection and Wantlist                                                                        |
| `large`           | Generated 2,000+ Copies from the seed, for virtualization and pagination                                       |
| `fulfilled-wants` | Wantlist entries whose exact Release is in the Collection                                                      |

Generated data is deterministic for a given `seed` (default 1). `size` sets the number of Copies of `large` (default 2,100, about 21 pages of 100; the Wantlist is a quarter of that). Hand-written scenarios ignore `seed` and `size`. Mutations (add/remove Copy, Wantlist) change the store until the next reset or server restart.

## Not yet

- Failure injection (`POST /__mock/fault`: Discogs 429/500, slow). The dispatcher must allow a fault per route.
- Playwright fixture: a thin client of the routes above.
