# SyncLife — Main App (Web)

The orchestrator's front end: one React page showing the illustrated desk. Four objects open tools:

| Object | Animation | Opens |
|---|---|---|
| Calendar | lifts off the desk and flies to the centre, desk dims | month calendar |
| Monitor | camera dollies in until the screen fills the viewport | desktop with tool dock |
| Notebook | cover swings open, then camera dollies in | notebook spreads with page turns |
| Tablet | camera dollies in until the screen fills the viewport | "Today" checklist + sketch pad |

Close with the brass ✕ button or **Esc**. Tool views are front-end placeholders, except the tablet's **Apps** pane, which launches real tools (see below).
Requirements: `docs/requirements.md` §3a (MA-FE-01…07), `docs/requirements-tools-shared.md`. Plans: `docs/main-app-web-frontend-plan.md`, `docs/tool-launch-plan.md`.

## Launching tools (tool host)

Tablet → **Apps** (top of the rail) → **Study Tracker**:

- *Parse one study plan (SVG)…* — pick an SVG from `tools/shared-assets/`; it is parsed to `tools/shared-markdowns/<name>.md`.
- *Parse all study plans* — parses every SVG in `tools/shared-assets/`.
- *Open Study Tracker in a new tab* — opens `http://localhost:5173/tools/study-tracking-tools/`.

The Vite plugin in `tool-host/` serves each tool on this app's port, during `npm run dev` and `npm run preview`:

| Route | What it does |
|---|---|
| `GET /api/tools` | tools found in `tools/*/tool.json` |
| `GET /api/shared/assets` | SVG files in `tools/shared-assets/` |
| `POST /api/tools/<id>/actions/<action>` | runs a manifest action (no shell), then starts the tool |
| `/tools/<id>/…` | proxied to the tool's own server on `127.0.0.1:<port>`, started on first use |

Tool servers started by the host stop when the dev/preview server stops. A tool already running standalone (e.g. on 8765) is reused.
A static file server (no Vite) has no tool host; the Apps pane says so.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tsc, strict
npm run lint       # eslint (typescript-eslint strict, type-checked)
npm test           # vitest unit + component tests
npm run build      # production build to dist/
npm run test:e2e   # playwright in the installed Microsoft Edge; screenshots in test-results/screens
```

## Structure

```
src/
  assets/            desk-scene.png, hand cursors (SVG)
  theme/             tokens.css (design tokens), tokens.ts, global.css
  scene/             hotspots.ts (rects in image px, ZoomTargetId), geometry.ts (cover fit, camera, FLIP)
  state/             zoomMachine.ts (pure reducer + timelines), useZoomController, viewport / motion hooks
  components/common/ SceneCrop, Hotspot, ToolView (dialog shell), CloseButton
  components/desk/   DeskScene (camera), NotebookOpening, CalendarFlyout
  components/tools/  calendar, monitor, notebook, tablet  (tool content views)
  components/tools/tablet/AppsPane.tsx   tablet "Apps" launcher
  tools/registry.tsx target → tool view (swap in real tools here)
  tools/host/        toolHostClient.ts (browser client for the tool host API)
  App.tsx
tool-host/           Vite plugin: manifests, process manager, routes, proxy (Node)
e2e/                 desk.spec.ts
```

## How the zoom works

- The scene is the reference image drawn with *cover* fit; hotspots are defined once in image pixels (`scene/hotspots.ts`).
- `zoomMachine.ts` runs each target through `prepare → approach → open` and `leave → retreat → restore → idle`.
  Phase durations live in `TIMELINES` and drive both the timers and the CSS transition durations, so they can't drift apart.
- Camera = `translate() scale()` on the scene element (`computeCameraTransform`), clamped so the image edge never shows.
- The calendar uses FLIP (`flipTransform`); the notebook cover and the calendar card are crops of the same image (`SceneCrop`), so they match the desk exactly.
- `prefers-reduced-motion` shortens every phase to a 120 ms fade.

To plug in a real tool, change its entry in `src/tools/registry.tsx`.
