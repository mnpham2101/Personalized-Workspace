# Tool Launch from the Main App — Plan & Tasks

Scope: [requirements-tools-shared.md](requirements-tools-shared.md) (TL-SA, TL-SM, TL-MF, TL-TR), [requirements-study-tracking-tools.md](requirements-study-tracking-tools.md) (ST-04, ST-05) and [requirements.md](requirements.md) MA-FE-07.

Note: the **Apps** button described below shipped with the label **Study Plans**; current names are in [requirements.md](requirements.md) MA-FE-07.

Goal: from the desk tablet, an **Apps** button opens a pane where the user can parse one or all SVG study plans and open the Study Tracker in a new browser tab — served on the main app's port.

## Design

```
Browser tab A: localhost:5173/                 Browser tab B: localhost:5173/tools/study-tracking-tools/
   Tablet → Apps → "Parse all…"                    Study Tracker (tabbed study plans)
        │ POST /api/tools/study-tracking-tools/actions/parse-all      │ GET api/list, api/markdown, POST api/save
        ▼                                                              ▼
  main-app Vite server (dev / preview) ── tool host plugin ──────────────┐
   • reads tools/*/tool.json            • runs actions (no shell)        │ proxy /tools/<id>/* → 127.0.0.1:<port>/*
   • starts tool servers on demand      • stops them on exit             ▼
                                                     tool server: python demo/server.py --port 8765
```

Why same-port: one URL for the user, no CORS, and the tool stays unchanged apart from relative URLs. The cost is one local proxy hop. Standalone use on port 8765 is unaffected.

---

## Phase 1 — Requirements & docs

| # | Task | Output |
|---|------|--------|
| 1.1 | [x] Shared tool requirements: shared assets, shared markdowns, manifest, trigger mechanism | `docs/requirements-tools-shared.md` |
| 1.2 | [x] Study tracking tool requirements | `docs/requirements-study-tracking-tools.md` |
| 1.3 | [x] MA-FE-07 (tablet app launcher) in main requirements; MA-FE-04.2 amended | `docs/requirements.md` |

## Phase 2 — Tool side (study-tracking-tools)

| # | Task | Output |
|---|------|--------|
| 2.1 [P] | [x] Relative URLs in the page (`api/…`, `bundle.js`); build copies `index.html` into `dist/` | `src/frontend/*.tsx`, `demo/index.html`, `package.json` |
| 2.2 [P] | [x] Server listens on `127.0.0.1` | `demo/server.py` |
| 2.3 [P] | [x] Manifest with port, build, serve, health, `parse-one`, `parse-all` | `tool.json` |

## Phase 3 — Main app tool host (Node, Vite plugin)

| # | Task | Output |
|---|------|--------|
| 3.1 | [x] Manifest loading + validation, placeholder filling, URL routing helpers (pure) + tests | `tool-host/manifest.ts`, `tool-host/routes.ts`, tests |
| 3.2 | [x] Process manager: build, spawn, health wait, reuse running tool, de-duplicate concurrent starts, stop on exit | `tool-host/processes.ts` |
| 3.3 | [x] Plugin: `GET /api/tools`, `GET /api/shared/assets`, `POST /api/tools/<id>/actions/<action>`, proxy `/tools/<id>/*`, dev + preview | `tool-host/plugin.ts`, `vite.config.ts` |

## Phase 4 — Main app front end (tablet)

| # | Task | Output |
|---|------|--------|
| 4.1 [P] | [x] Typed client for the tool host API | `src/tools/host/toolHostClient.ts` + tests |
| 4.2 [P] | [x] **Apps** rail button at the top of the tablet rail | `TabletContent.tsx` |
| 4.3 | [x] Apps pane: Study Tracker section with the three clickable text actions, SVG picker, live status (→ 4.1) | `AppsPane.tsx` + tests |

## Phase 5 — Verification

| # | Task | Output |
|---|------|--------|
| 5.1 | [x] `typecheck`, `lint`, `test`, `build` green | — |
| 5.2 | [x] End to end on the dev server: parse one, parse all, open `/tools/study-tracking-tools/` on port 5173, toggle a checkbox and see it saved | manual + curl |
| 5.3 | [x] READMEs updated (main app, study tracking tools) | `README.md` files |
