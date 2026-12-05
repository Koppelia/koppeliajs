# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

KoppeliaJS is a SvelteKit library SDK (`@koppelia/koppeliajs`) that game developers install into their SvelteKit projects to build games for the Koppelia console — an asymmetric gaming system for senior care facilities. The SDK is **not a game itself**; it's the framework games are built with.

It is published as a **private** package on **GitHub Packages** (not public npm). Consumers authenticate with `gh` (see `tools/scripts/setup-npm-auth.sh` in the monorepo).

## Commands

```bash
npm run dev          # Start dev server
npm run build        # Build + package for publishing (vite build && svelte-package)
npm run package      # Package only (svelte-kit sync && svelte-package && publint)
npm run check        # Type-check with svelte-check
npm run check:watch  # Type-check in watch mode
npm test             # Run the vitest unit suite once
npm run test:watch   # Vitest in watch mode
npm run lint         # prettier + eslint
npm run format       # Auto-format with prettier
npm run pub          # Manual build + publish to GitHub Packages (normally done by CI)
```

**Releasing:** publishing is automated by CI on a git tag. Bump + tag in one command,
then push:

```bash
npm version patch    # or: minor | major  → bumps package.json, commits, tags vX.Y.Z
git push --follow-tags
```

The `Publish` workflow (`.github/workflows/publish.yml`) builds `dist/` and publishes
`@koppelia/koppeliajs` to GitHub Packages with the repo's `GITHUB_TOKEN` — no manual
`npm publish`, no PAT. Consumers on a `^x.y.z` range pick up minor/patch automatically.

## Tests

Unit tests run on **vitest** (jsdom). `npm test` runs the suite; the `Publish`
workflow gates every release on `npm run check` + `npm test`.

- Config: `vitest.config.ts` aliases the SvelteKit virtual modules `$app/stores`
  and `$app/navigation` to mocks under `src/test/mocks/`.
- `src/test/setup.ts` stubs the browser `WebSocket` and `Audio` globals.
- `src/test/mockConsole.ts` — `makeMockConsole()` is the workhorse: a fake
  {@link Console} that records sent messages and lets a test drive inbound
  network events (`trigger.*`) and answer requests (`respondLast`). Most classes
  (`State`, `Stage`, `Option`, `Device`, `CustomCallbacks`, `Play`) are tested in
  isolation through it; `Console`/`KoppeliaWebsocket`/`Koppelia` are tested against
  the `MockWebSocket` stub directly.
- Tests are co-located as `*.test.ts` next to their source. svelte-package emits
  them into `dist/` but the `files` field (`!dist/**/*.test.*`) keeps them out of
  the published tarball.
- **`state.test.ts` pins the echo-suppression behaviour**, including a
  `KNOWN BUG` characterization test: a state change made by a subscriber reacting
  to an inbound update is swallowed (not broadcast). Flip that expectation when
  the SDK echo suppression is fixed.

## Architecture

### The Network Peer Model

The Koppelia ecosystem has five peer types (defined in `src/lib/scripts/message.ts` as `PeerType`):
- **`monitor`** — the TV screen displayed to players
- **`controller`** — the animator's tablet interface  
- **`master`** — the Filarmonic server orchestrating the session
- **`device`** — physical BLE IoT controllers
- **`maestro`** — handles TTS and audio

All communication flows through a WebSocket at `ws://<hostname>:2225`. Every message is a `Message` object (UUID-tagged, typed, with source/destination peer fields) sent through `KoppeliaWebsocket`, which handles reconnection and request/response correlation.

### Core Class Hierarchy

```
Koppelia (singleton, src/lib/scripts/koppelia.ts)
  ├── Console (src/lib/scripts/console.ts)       — WebSocket event hub, all send/receive
  │     └── KoppeliaWebsocket                    — raw WS with timeout & reconnection
  ├── State (src/lib/scripts/state.ts)           — synchronized Svelte writable store
  ├── Stage (src/lib/scripts/stage.ts)           — server-driven navigation
  ├── Option (src/lib/scripts/option.ts)         — live game settings (slider/switch/choices)
  └── CustomCallbacks (src/lib/scripts/customCallback.ts) — RPC system (on/run/unsub)
```

`Koppelia` is a singleton accessed via `Koppelia.instance`. It is the only class game developers interact with directly.

### Key Patterns

**Isomorphic routing** — Both monitor and controller are served from the same SvelteKit codebase. The URL path (`/game/monitor/...` vs `/game/controller/...`) determines context via the `routeType` store (`src/lib/stores/routeStore.ts`). Call `updateRoute()` once in the root layout.

**State diffing** — `State` subscribes to its own Svelte store and computes a diff before broadcasting. `updateState(partial)` is preferred over `setState(full)` for performance. Receiving a network state update temporarily disables the local subscriber to prevent echo-broadcasting.

**`onReady` pattern** — `Console.onReady()` fires once the WebSocket opens. If already open, it fires immediately. `Koppelia.init()` and all hardware setup should happen inside `onReady`. On `monitor` only: `init()` sets the initial state and registers valid stage names.

**Custom callback lifecycle** — `koppelia.on(name, cb)` registers a local listener. `koppelia.run(name, args)` broadcasts to all peers. Always call `koppelia.unsub(name)` in Svelte's `onDestroy` to prevent memory leaks across stage transitions (stage navigation calls `Console.destroyEvents()` which wipes device/request handlers but not custom callbacks).

**`init()` is monitor-only** — `koppelia.init(defaultState, stages)` is guarded to execute only on the monitor peer. The monitor is the authoritative state initializer.

### What Gets Exported

Public API is declared in `src/lib/index.ts`:
- **Classes**: `Koppelia`, `Device`, `Play`, `Resident`, `Song`, `Console`, `Message`, `AudioManager`
- **Svelte components**: `KBase`, `GrowableElement`, `Button`, `ResizableText`, `RichText`
- **Stores/functions**: `routeType`, `updateRoute`, `audioManager`

Server-side export (`./server` subpath): `KoppeliaServerApi` — an Express server (port 2227) game projects run server-side to serve play content files from `/koppelia/games/<gameId>/plays/`.

### Languages

`koppelia.getLocales()` asks the console (`getSessionLocales`) for the session's languages,
ordered, the first to show; `["fr-FR"]` on an older console. A game translated with Paraglide calls
`koppelia.followSessionLocale({ locales, baseLocale, getLocale, setLocale })` once in its root
layout on the client: it switches catalog (page reload) only when another fits better, never in a
loop (the rule is `localeToSwitchTo` of `@koppelia/i18n-tools/resolve`).

`messages/fr.json` (shipped in the package) holds the words every game shares, keys `koppelia.*`
(Commencer, Pause, Joueur, Bravo…). A game lays them under its own catalogs with
`koppelia-i18n build --with node_modules/@koppelia/koppeliajs/messages` and never redefines them.

`RichText` shows a translated text whose emphasised part is written `<b>…</b>` (rendered as
`<strong>`, never as HTML).

### Media URLs

The Filarmonic media API runs at `http://<hostname>:8000`. Use `koppelia.getMediaLink(path)` to build URLs and `koppelia.fixMediaUrl(url)` to normalize URLs that were cached by one peer (e.g., controller) and need to work on another (e.g., monitor).

### Environment Variables

The SDK reads no public environment variables. Games need no `.env` for the SDK
(server-side game projects using `KoppeliaServerApi` read `GAME_ID` from
`process.env` to locate their plays folder — that is unrelated to the client SDK).

> Removed in 1.1.0: `PUBLIC_GAME_ID` / `getGameId()` / `getPlays()` (dead path —
> plays are fetched via `getCurrentPlays()`, which needs no game id), and the
> never-read `PUBLIC_MOCE_ENV`.
