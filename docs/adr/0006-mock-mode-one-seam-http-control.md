# Mock mode: one in-process seam at `discogsRequest`, controlled over HTTP only

Features can't be checked end to end locally because every screen needs a Discogs OAuth session. `pnpm dev:mock` (`SILLON_MOCK=1`, refused when `NODE_ENV=production`) swaps Discogs and Deezer for an in-memory implementation behind a single seam: `discogsRequest`, which every Discogs call goes through, mutations included. Everything above the seam (Zod parsing, pagination, mapping) runs for real. Drivers (a human, chrome-devtools MCP, Playwright) control the mock through dev-only `/__mock/*` HTTP routes and nothing else, so no driver gets a special hook and Playwright is just one more client.

## Considered Options

- **Fake Discogs HTTP server** (app pointed at it by env var): rejected. Most faithful, but a second process to start, seed and keep in step with the app.
- **In-memory fakes at the `*.api.ts` level**: rejected. Bypasses Discogs parsing and pagination, which is where most bugs live.
- **Driver-specific hooks** (Playwright fixtures reaching into the store): rejected. Ties the mock to one tool; agents and humans would need a second path.

## Consequences

- The mutations' raw `fetch` calls must move behind `discogsRequest`, or they would hit the real Discogs in mock mode.
- Mock state is keyed by a mock session id (cookie), so parallel browser contexts don't corrupt each other. `reset` and `state` act on the caller's session.
- An endpoint not yet mocked fails with an explicit "not mocked" error and never falls through to the real Discogs.
- The `/__mock/*` contract (routes, scenarios) is the public surface: changing it breaks every driver. It is documented in `docs/mock-mode.md`.
