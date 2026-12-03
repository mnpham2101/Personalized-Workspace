# SyncLife — Implementation Plan: Web Application

Milestone roadmap for the web platform, revised 2026-12-04 against the current [requirements](requirements.md), [shared tool requirements](requirements-tools-shared.md) and what is already built.

Detailed plans that this roadmap builds on (both **done**, and final where they differ from older text):

| Plan | Scope | Status |
|------|-------|--------|
| [main-app-web-frontend-plan.md](main-app-web-frontend-plan.md) | Desk scene, zoom interactions, tool views, tokens, tests (MA-FE-01 … 06) | done |
| [tool-launch-plan.md](tool-launch-plan.md) | Tool host (manifest, start on demand, same-port proxy), tablet Study Plans pane (TL-*, ST-04/05, MA-FE-07) | done |

Every tool gets **in-main-app views** (tablet, monitor, notebook) and a **standalone page**; the calendar has an in-main-app view only (FR-00.8, [TL-VW](requirements-tools-shared.md#tl-vw-tool-views)).

Legend: `[x]` done · `[ ]` to do · **[P]** can run in parallel with other [P] tasks of the same phase · `→` depends on.

---

## Architecture as built

```
Browser ── localhost:5173 ── main-app/web (Vite dev/preview server, React 18 + TS strict, CSS Modules)
              │   desk scene → zoom views (calendar, monitor, notebook, tablet)
              │   tool-host plugin (Node): GET /api/tools, GET /api/shared/assets,
              │                            POST /api/tools/<id>/actions/<action>
              └── proxy /tools/<id>/*  ──►  tool server 127.0.0.1:<port>  (python, stdlib)
                                              reads/writes tools/shared-markdowns/*.md
```

- Data = markdown files in `tools/shared-markdowns/`, inside this git repository. No separate data directory.
- Each tool = own folder, own `tool.json`, own Python server and React bundle; runs standalone or hosted (TL-TR.1/2).

### Checked against the running app (2026-12-04, Edge, `localhost:5173`)

| Area | What the app does today | Plan task |
|------|-------------------------|-----------|
| Tool host | `GET /api/tools` lists study-tracking-tools with `parse-one`/`parse-all`; `GET /api/shared/assets` lists `AI-study-roadmap.svg`; `/tools/study-tracking-tools/` serves both study plans | done |
| Shared-markdown API | not built; `/api/shared/markdowns` falls through to the page HTML | M02 1.8 |
| Tablet | rail: Study Plans, Notes, Calendar, Tasks, Sketch, Settings. Study Plans pane works; Notes "Today" checklist is local state (no file I/O); Calendar/Tasks/Settings show "Coming soon"; no Notifications icon | M02 5.5, M03 3.1 |
| Monitor | greeting + date centred; dock shows **Task Board**; every tile only shows "*X* will open here soon"; no vocabulary card | M02 1.9, 5.3, 5.4 |
| Notebook | two read-only pages from hardcoded `notebookData.ts` (6 pages); no Edit button | M02 5.6 |
| Calendar | month grid, prev/next/today; day area is a "Pick a day to jot a note…" placeholder; no task/event data | M04 P01 |
| Data files | `AI-study-roadmap.md`, `secure-boot-study-roadmap.md` (hyphen, not `_roadmap`); no `task-management.md`, `event-management.md`, `vocabulary.md` yet | M02 1.5 |

### What changed from the original plan

| Original plan | Replaced by | Reason |
|---------------|-------------|--------|
| Flask/FastAPI main server, `/server` + `/client` | Vite server + tool-host plugin in `main-app/web`; stdlib Python server per tool | built; one port, no CORS |
| Tailwind | CSS Modules + design tokens | MA-FE-06 |
| Sidebar/tab shell embedding tools | Desk scene; hotspots zoom into views; tools open at `/tools/<id>/` | MA-FE-01 … 07 |
| Local data dir cloned from `database` branch | `tools/shared-markdowns/` in the working tree; synced on the `database` branch from M03-P01 | TL-SM, DB-05.3 |
| One file per task with YAML frontmatter, `GET /api/tasks` | One file per domain with line templates (`task-management.md`, …) | DB-03, FR-04.7 |
| Zustand stores | Local React state + shared models package | no cross-view global state needed |
| TipTap rich editor | Plain-text markdown editor with highlighting + preview | FR-05M.4 |
| APScheduler + SSE on a server | Scheduler in the main-app page + Notification API | BE-03.5 needs the tab open anyway |
| Carousel / 3D stack / Kanban as core views | Deferred to M05; flip card arrives in M02 (MA-FE-08) | no current tool needs them |

---

## Milestones

| Milestone | Theme | Status |
|-----------|-------|--------|
| **M00** | Standalone tools | done (study-tracking-tools) |
| **M01** | Foundation | done (authentication moved to M06) |
| **M02** | Shared data model & core tools | next: refactor, then task-management, markdown, vocabulary, memory-notes tools, main-app views |
| **M03** | Sync & notifications | database-branch sync, notification engine, notification UIs |
| **M04** | Calendar & statistics | built-in calendar view, task progress charts |
| **M05** | Polish | drag-and-drop, images, drawing, offline indicator, light/dark themes, extra display modes |
| **M06** | Integration & release | GitHub OAuth, third-party sync, packaging, cross-browser testing |

Windows and Android plans still use the original milestone themes; align them when those platforms start.

---

## Decisions (settled 2026-12-04)

| Topic | Decision | Requirement |
|-------|----------|-------------|
| Main-app views reading markdown | Tool host serves a shared-markdown API for views without a tool server | TL-TR.11, MA-FE-04.2 |
| Copying roadmap topics into tasks | The user picks topics to copy; copies are independent tasks. Duplication means a second `task-management.md`, which no surface or client may create. Grouping by source → FI-01 | FR-02.9, FR-02.10, FR-04.6, FR-04.11 |
| Completion dates for the burn-up chart | End date of each checked item (roadmap `**Timeline:**` end, task `End Date`) | FR-04.12 |
| Authentication on web | Not needed: `git push` uses the user's git credentials. GitHub OAuth moves to M06 | FR-01.3 |
| Sync branch | Markdowns sit on `master` today (one commit). Sync implements checkout / commit / push / pull of the markdowns on the `database` branch | DB-05.3 |
| Re-enabling a notification | User types the frequency; it is validated and written as `Notify by [frequency]`. Picker / hints → FI-02 | FR-03.7 |
| Views per tool | Every tool: in-main-app views + standalone page. Calendar: in-main-app only. Monitor dock tiles open monitor views | FR-00.8, TL-VW, MA-FE-09 |
| Memory notes | Separate `memory-notes-tools` (concepts, diary); the dock's Memory Notes tile opens it, not the vocabulary tool | FR-05.5 |
| Notebook vs markdown tool | Notebook shows markdown read-only; an **Edit** button per page opens the markdown tool in a new tab | MA-FE-03.3, FR-05M.2 |
| Calendar | Built-in main-app view, opened only from the desk calendar; no tool server, no standalone page | FR-06.4 |

---

## M00 — Standalone tools ✅

- [x] study-tracking-tools: SVG → markdown parser (Python), TS markdown parser, tabbed React UI, checkboxes saved to markdown, timeline, lane splits.

## M01 — Foundation

| # | Phase | Status | Notes |
|---|-------|--------|-------|
| M01-P01 | Main app orchestrator | [x] | Desk scene + tool host + tablet launcher (both detailed plans) |
| M01-P02 | Project scaffolding | [x] | Vite, React 18, TS strict, ESLint, Vitest, Playwright (Edge) |
| M01-P03 | Local data & git setup | [x] superseded | Data = `tools/shared-markdowns/`; git operations move to M03-P01 |
| M01-P04 | Authentication | moved | Not needed on web; GitHub OAuth is M06-P05 |
| M01-P05 | Theme system | [x] | Design tokens (MA-FE-06.1). Shared tokens for tools → M02-P01; light/dark + `theme.json` → M05 |
| M01-P06 | Data layer (read markdown) | [x] | Study tracker `api/list`, `api/markdown`, `api/save`; generalised in M02-P01 |

---

## M02 — Shared data model & core tools

### M02-P01: Refactor — consolidate shared data models

Today the only data model (`Roadmap`, `StudyBox`, …) and its parser live inside `tools/study-tracking-tools/src/backend`, and the server code lives in its `demo/server.py`. Every new tool needs the same pieces, so move them into one shared package first.

| # | Task | Output |
|---|------|--------|
| 1.1 | [ ] Root `package.json` with npm workspaces (`main-app/web`, `tools/*`); shared package `@synclife/shared` in `tools/shared/` (TS source, imported by esbuild and Vite alike) | `package.json`, `tools/shared/` |
| 1.2 | [ ] Move `Roadmap` models + parser to `@synclife/shared/roadmap`; study tracker imports from there, behaviour unchanged (→ 1.1) | `tools/shared/src/roadmap/*` |
| 1.3 [P] | [ ] Shared types: `Task`, `CalendarEvent`, `VocabularyWord`, `LearningItem` (view of a roadmap topic), `NotifyBy`, `SourceRef { file, line }` (→ 1.1) | `tools/shared/src/models.ts` |
| 1.4 [P] | [ ] Parsers + serializers for `task-management.md`, `event-management.md`, `vocabulary.md` and the `Notify by` line. Round-trip safe: unknown lines are kept. Roadmap parser reads `Notify by` (ST-02.3). Unit tests incl. round-trip (→ 1.3) | `tools/shared/src/markdown/*` + tests |
| 1.5 [P] | [ ] Define the `vocabulary.md` line template (DB-04.2 lists fields but no format); seed `task-management.md`, `event-management.md`, `vocabulary.md` with `# Title` (TL-SM.3) | `tools/shared-markdowns/*.md`, `tools/shared/README.md` |
| 1.6 [P] | [ ] Shared Python file server (stdlib): list / read / save, base-name validation (TL-SM.5), atomic write via temp + rename (NF-02.2), `127.0.0.1`, `--port`, `--no-open`. Study tracker's `demo/server.py` becomes a thin wrapper | `tools/shared/py/markdown_server.py` |
| 1.7 [P] | [ ] Move design tokens (`tokens.css`/`tokens.ts`) to the shared package so tools match the desk palette (FE-05.3) | `tools/shared/src/theme/*` |
| 1.8 [P] | [ ] Shared-markdown API on the tool host (TL-TR.11) + typed client + tests. Unknown `/api/*` paths answer 404 JSON (today they fall through to the page's HTML) | `tool-host/plugin.ts`, `toolHostClient.ts` |
| 1.9 [P] | [ ] Rename `task-board` → `task-management` in the main app (`monitor/apps.tsx`: the dock still shows "Task Board"; labels, tests, README). Change the study tracker's `dev` port from 8766, which collides with task-management | main-app, study tracker `package.json` |
| 1.10 | [ ] Regression: main-app typecheck / lint / test / e2e green; study tracker builds and saves checkboxes as before | — |

### M02-P02: Task Management tool (FR-04, DB-03) — `tools/task-management-tools/`, port 8766

| # | Task | Output |
|---|------|--------|
| 2.1 | [ ] Write the layout spec: task list, detail/edit panel, add-task form, "copy from roadmap" picker, sync bar (wired in M03), statistics tab (filled in M04) | `docs/requirements-task-management-tool.md` |
| 2.2 | [ ] Build the standalone page on the shared package and server: CRUD on `task-management.md`, copy user-picked roadmap topics into it (FR-04.6, FR-04.11), `tool.json`, standalone + hosted (FR-04.10), tests | tool folder |

### M02-P03: Markdown Editing tool (FR-05M) — `tools/markdown-tools/`, port 8769

| # | Task | Output |
|---|------|--------|
| 3.1 | [ ] Write the layout spec: file sidebar, edit/preview split, new/delete file, deep link `?file=<name>` | `docs/requirements-markdown-tool.md` |
| 3.2 | [ ] Build the tool: CodeMirror 6 markdown mode + rendered preview, list / create / edit / delete in `shared-markdowns/`, autosave, `?file=` preload (FR-05M.6), standalone + hosted, tests | tool folder |

### M02-P04: Vocabulary tool (FR-05V) — `tools/vocabulary-tools/`, port 8768

| # | Task | Output |
|---|------|--------|
| 4.1 | [ ] Write the layout spec: flip-card grid, search, `Notify by` filter, add/edit form | `docs/requirements-vocabulary-tool.md` |
| 4.2 | [ ] Build the standalone page: card list on the shared `FlipCard`, search, filter, add / edit / delete → `vocabulary.md`, standalone + hosted, tests | tool folder |

### M02-P05: In-main-app views (MA-FE-01.5, 03.2, 03.3, 07, 08, 09)

| # | Task | Output |
|---|------|--------|
| 5.1 | [ ] `FlipCard` (shared) + `VocabularyCard`: random word via the shared-markdown API (TL-TR.11), flip on click, refresh affordance, cross-fade under reduced motion (MA-FE-08) | `tools/shared/src/ui/FlipCard`, main-app component + tests |
| 5.2 [P] | [ ] Desk scene: card in the monitor screen rect (image px in `hotspots.ts`). Clicking the card flips it; clicking elsewhere on the monitor still zooms (MA-FE-01.5) (→ 5.1) | `DeskScene`, `hotspots.ts` |
| 5.3 [P] | [ ] Monitor desktop: greeting/date moved up, vocabulary card in the centre (MA-FE-03.2) (→ 5.1) | `MonitorContent` |
| 5.4 [P] | [ ] Monitor views (MA-FE-09): window shell with title, close, **Open in new tab**, replacing today's "will open here soon" toast; Study Tracker view (plans, % done, parse actions) and Task Management view (today/overdue, add task). Notifications view → M03-P03, Memory Notes view → M02-P06 | `MonitorContent`, `components/tools/monitor/views/*` |
| 5.5 [P] | [ ] Tablet (MA-FE-07): Notes "Today" checklist backed by `task-management.md` (today it is local state); Tasks pane (today "Coming soon") lists all tasks; Study Plans pane gains the Vocabulary section; Notifications icon added to the rail (pane in M03-P03) | `TabletContent`, `AppsPane` |
| 5.6 [P] | [ ] Notebook: replace the hardcoded `notebookData.ts` with markdown files rendered read-only as handwritten pages (e.g. `diary.md`, `vocabulary.md`); **Edit** button per page opens `/tools/markdown-tools/?file=<name>` in a new tab (MA-FE-03.3, FR-05M.2) | `NotebookContent` |
| 5.7 | [ ] Component tests + e2e for the new flows; README updates | tests, READMEs |

### M02-P06: Memory Notes tool (FR-05.5, DB-04.3/04.4) — `tools/memory-notes-tools/`, port 8770

| # | Task | Output |
|---|------|--------|
| 6.1 | [ ] Write the layout spec for the standalone page (concepts, diary) and the monitor view | `docs/requirements-memory-notes-tool.md` |
| 6.2 | [ ] Build the standalone page (CRUD on `concepts.md`, `diary.md`) and the Memory Notes monitor view, tests | tool folder, `MonitorContent` |

```
M02:  1.1 → 1.2 ║ [1.3 → 1.4] ║ 1.5 ║ 1.6 ║ 1.7 ║ 1.8 ║ 1.9  → 1.10
      then  [P02 ║ P03 ║ P04 ║ P06]  ║  [5.1 → 5.2 ║ 5.3 ║ 5.4 ║ 5.5 ║ 5.6]  → 5.7
```

---

## M03 — Sync & notifications

### M03-P01: Git sync (FR-02, FR-04.8, BE-04)

| # | Task | Output |
|---|------|--------|
| 1.1 | [ ] Database sync on the `database` branch (DB-05.3): create the branch from the current markdowns if missing; pull = fetch + merge `origin/database` into `tools/shared-markdowns/`; push = commit the markdowns on `database` (auto message, BE-04.4) and push. Code branches stay untouched. git via argument lists, no shell; authentication via the user's git credentials | `tools/shared/py/git_sync.py` + tests on a temp repo with a bare remote |
| 1.2 | [ ] Endpoints: tool-host `POST /api/sync/{pull,push}`, `GET /api/sync/status`; sync on open (FR-02.3); sync bar in the Task Management tool (FR-04.8) | host plugin, tool UI |
| 1.3 | [ ] Conflicts: detect, list files, keep mine / keep theirs (FR-02.5, BE-04.3) | UI + tests |

### M03-P02: Notification engine (FR-03.2 … 03.5, DB-02, BE-03)

| # | Task | Output |
|---|------|--------|
| 2.1 | [ ] `collectNotifications()` over events, tasks, vocabulary and roadmap topics; only items tagged `Notify by` (FR-03.3). Schedule computation for daily / morning / noon / evening / datetime / offset; morning, noon and evening times are configurable (default 08:00 / 12:00 / 18:00). Pure, unit-tested | `tools/shared/src/notifications/*` |
| 2.2 | [ ] Delivery in the main-app page: permission prompt, in-tab scheduler, `showNotification` via a service worker, de-duplication (BE-03.4), re-read sources when they change | main-app `src/notifications/*` |

### M03-P03: Notification UIs (FR-03.6 … 03.9) — `tools/notification-tools/`, port 8767

| # | Task | Output |
|---|------|--------|
| 3.1 [P] | [ ] In-main-app views: tablet Notifications pane (Events + Tasks, tap navigates to source, MA-FE-07.6) and the Notifications monitor view (all types, read only, MA-FE-09) | `TabletContent`, `MonitorContent` |
| 3.2 [P] | [ ] Notification tool: list of all four types; edit frequency; disable removes the tag, enable asks the user to type a frequency (validated); rename → writes the source file (FR-03.7/03.8); monitor dock tile opens it | tool folder |

---

## M04 — Calendar & statistics

### M04-P01: Calendar (FR-06) — built-in main-app view, no tool server

| # | Task | Output |
|---|------|--------|
| 1.1 | [ ] Calendar flyout reads `task-management.md` + `event-management.md` via the shared-markdown API (TL-TR.11); month grid marks days with tasks or events | `CalendarContent` |
| 1.2 | [ ] Day area: `## Tasks` and `## Events` templates, day brief (titles only, FR-06.7), check / rename / add task and event, writes back (FR-06.5/06.6/06.8) | `CalendarContent` + tests |

### M04-P02: Task statistics (FR-04.12)

| # | Task | Output |
|---|------|--------|
| 2.1 | [ ] Statistics tab in the Task Management tool: % done per roadmap, per phase and lane; `task-management.md` % with a date filter; burn-up chart dated by each checked item's end date (hand-drawn SVG, no chart library needed) | tool UI + tests |

---

## M05 — Polish

| # | Phase | Notes |
|---|-------|-------|
| M05-P01 | [ ] Drag-and-drop reorder, inline add/delete (FE-01, FR-07.6/07.7) | task list, vocabulary grid |
| M05-P02 | [ ] Image upload & display (FE-02.2, DB-01.3) | markdown tool; images saved next to the markdown |
| M05-P03 | [ ] Freehand drawing (FE-02.3) | tablet already has a `SketchPad`; decide whether to persist it as SVG |
| M05-P04 | [ ] Offline indicator; sync only on demand (NF-02.1) | data is already local |
| M05-P05 | [ ] Light/dark and custom themes, shared `theme.json` (FE-05) | builds on M02-P01 task 1.7 |
| M05-P06 | [ ] Extra display modes if still wanted: carousel, 3D stack, Kanban (FE-03, FR-07) | reuse `FlipCard` |

## M06 — Integration & release

| # | Phase | Notes |
|---|-------|-------|
| M06-P01 | [ ] Third-party calendar sync (FR-08.1/08.2) | OAuth needed here even on web |
| M06-P02 | [ ] Third-party notes sync (FR-08.3 … 08.5) | — |
| M06-P03 | [ ] Packaging: one command starts the main app and the tool host; requires Node 18+, Python 3.10+, git CLI | `README.md` |
| M06-P04 | [ ] Testing: CI runs every workspace's tests, pytest for the Python servers, Playwright e2e; cross-browser (Chrome, Firefox, Safari, Edge) | CI config |
| M06-P05 | [ ] GitHub OAuth (FR-01, moved from M01-P04): login/logout, token in OS keychain | needed for Windows/Android and M06-P01/P02; web uses git credentials |
