# SyncLife — Requirements Specification

## 1. Functional Requirements (Features)

### FR-00: Main App & Tools Architecture
- **FR-00.1**: The main application acts as an **orchestrator** — a shell that hosts and switches between focused tools (study tracker, calendar, task board, etc.) per user request.
- **FR-00.2**: Each tool is a self-contained module with its own UI, parser, and data model. Tools read and write markdown files from `tools/shared-markdowns/`.
- **FR-00.3**: **Standalone web mode** — on the web platform, each tool can run independently without the main app (own Python server, own React bundle) for fastest development, testing, and usage.
- **FR-00.4**: On Windows and Android, tools are embedded within the main app and do not run standalone.
- **FR-00.5**: The main app provides shared services to tools: navigation, theming, sync, and notifications.
- **FR-00.6**: Tools implemented: **study-tracking-tools** (interactive study roadmap tracker with tabbed UI, checkboxes, timeline, lane splits). Tools planned: **task-management-tools**, **notification-tools**, **vocabulary-tools**, **memory-notes-tools**, **markdown-tools**. The calendar is a built-in main-app view, not a separate tool (FR-06.4).
- **FR-00.8**: **Two kinds of view per tool** — every tool has (a) one or more **in-main-app views** shown inside a desk object's zoom view (tablet, monitor, notebook) and (b) a **standalone React page** opened in a new browser tab. The calendar is the only exception: it has an in-main-app view only. The view matrix is in [TL-VW](requirements-tools-shared.md#tl-vw-tool-views).
- **FR-00.7**: Shared rules for all tools (shared assets, shared markdowns, tool manifest, trigger mechanism) are in [requirements-tools-shared.md](requirements-tools-shared.md). Per-tool requirements: [study-tracking-tools](requirements-study-tracking-tools.md).

### FR-01: User Authentication & Session
- **FR-01.1**: User login/logout on all platforms (Web, Windows, Android).
- **FR-01.2**: Session persistence — stay logged in across app restarts.
- **FR-01.3**: OAuth integration (GitHub account) for data sync authorization.

### FR-02: Data Sync (Core)

Two editing paths, both producing the same result (updated markdown in GitHub):

- **FR-02.1**: **Path A — Direct markdown edit (technical users)**: User edits `.md` files in any editor, then runs `git commit` and `git push` manually. GitHub receives the update.
- **FR-02.2**: **Path B — In-app edit (preferred, non-technical users)**: User edits content through the app UI → app saves changes to local `.md` files → user clicks "Sync" → app automatically commits and pushes to GitHub.
- **FR-02.3**: **Sync on open**: Client application automatically pulls the latest data from GitHub on open/login, downloading updated markdown (and optionally images) to local storage.
- **FR-02.4**: **Local-first**: All data lives on the user's machine as markdown files. GitHub serves only as online backup and cross-device sync. No intermediate server required for the core data flow.
- **FR-02.5**: Conflict detection when local and remote data diverge (git-level merge or SHA comparison).
- **FR-02.6**: Incremental sync — only changed files are transferred.
- **FR-02.7**: Image sync options — full download, text-only with on-demand image fetch, or thumbnail + lazy-load.
- **FR-02.8**: Shallow clone support (`--depth 1`) to minimize initial download size.
- **FR-02.9**: **Shared data across clients** — each data domain has exactly one markdown file in `tools/shared-markdowns/` (e.g. `task-management.md`, `event-management.md`, `vocabulary.md`), and every surface and client uses that same file: the tablet, the monitor, the calendar, the Windows app and the Android app all read and write the one `task-management.md`. No surface or client creates its own copy or its own variant of a domain file; sync carries the single file to every client.
- **FR-02.10**: Copying items between domains is not duplication. When the Task Management tool copies a roadmap topic into `task-management.md` (FR-04.6), the copy becomes an independent task with its own scope and audience: the roadmap item stays with the study-tracking tool, the task belongs to task management, and later changes to one do not change the other.

### FR-03: Notification System (Core)
- **FR-03.1**: Native notifications on each platform — Android (system notifications on home/lock screen), Windows (toast notifications, welcome/login screen), Web (browser Notification API, while local server is running).
- **FR-03.2**: Notification content types:
  - **Events** — from `event-management.md`
  - **Tasks** — near-due or past-due, from `task-management.md`
  - **Vocabulary** — a word from `vocabulary.md` scheduled for review today
  - **Learning items** — a study topic (e.g. `### [ ] Topic: Python for AI`) from a roadmap markdown file (e.g. `AI-study-roadmap.md`, parsed from `*-roadmap.svg` or written by hand), scheduled per its `Timeline` dates or an explicit `Notify by` tag
  - Custom note excerpts are **not** notified.
- **FR-03.3**: An item is added to the notification list only when it carries a `Notify by [time frequency]` tag in its source markdown file. Items without this tag are never notified. See DB-03 (tasks), DB-04 (vocabulary), ST-02 (roadmap template), and FR-06 (events) for where the tag lives in each file's template.
- **FR-03.4**: Notification frequency values: `daily`, `morning`, `noon`, `evening`, a specific datetime, or a relative offset (e.g. `1 day before`). The notification engine parses the tag and schedules delivery accordingly.
- **FR-03.5**: **Alarm triggers** — the engine raises an alarm when: (a) an event in `event-management.md` is upcoming (per its `Notify by` tag); (b) a task in `task-management.md` is near-due or past-due (per its `Notify by` tag and `End Date`); (c) a vocabulary word in `vocabulary.md` is due today (per its `Notify by` tag); (d) a learning topic in a roadmap markdown is near-due, past-due, or carries a `Notify by` tag.
- **FR-03.6**: **Entry points** (see trigger table in [TL-TR](requirements-tools-shared.md#tl-tr-trigger-mechanism-orchestrator--tool)):
  - **Tablet** — clicking the tablet triggers the zoom-in interaction MA-FE-03.4. The tablet's left rail shows a **Notifications** icon. Tapping it opens the Notifications pane inline (no separate tool server needed), listing current notifications of types **Events** and **Tasks** only (vocabulary and learning-item notifications are delivered natively but not listed in the tablet pane).
  - **Monitor** — the monitor dock's **Notifications** tile (MA-FE-03.2, already in the UI) opens the notifications monitor view (MA-FE-09): upcoming notifications of all types. Its **Open in new tab** link opens the notification tool's standalone page at `/tools/notification-tools/` (TL-TR.6), started on demand (TL-TR.3).
- **FR-03.7**: **Notification tool (standalone page)** shows all notification types (Events, Tasks, Vocabulary, Learning items) and allows:
  - Edit `[time frequency]` — updates the `Notify by` tag in the source markdown file.
  - Disable a notification — removes the `Notify by` tag from the source file.
  - Enable a notification — the user types the frequency (validated against the FR-03.4 values); the tool writes `Notify by [frequency]` into the source file. Items without a tag can be enabled the same way. Easier frequency entry: FI-02.
  - Edit notification name:
    - Event notification → changes the event name in `event-management.md`.
    - Task notification → changes the task title in `task-management.md`.
    - Vocabulary notification → changes the word in `vocabulary.md`.
    - Learning item notification → changes the topic title in the roadmap markdown file (e.g. `AI-study-roadmap.md`).
- **FR-03.8**: All edits made in the notification tool write directly to the relevant source markdown file. There is no separate `notification-management.md`; the source files are the single source of truth for notification state.
- **FR-03.9**: Notification templates are brief and parseable: vocabulary word + meaning, event name + start datetime, task title + end date, learning topic title + timeline end date.

### FR-04: Task Management (Core)
- **FR-04.1**: Create, read, update, delete tasks.
- **FR-04.2**: Task fields — title, task details, timeline (start/end dates), milestones, goals, phases, status.
- **FR-04.3**: Task status tracking (e.g., not started, in progress, blocked, completed).
- **FR-04.4**: Milestone and goal association per task.
- **FR-04.5**: Task editing via app UI or directly in markdown files.
- **FR-04.6**: **Shared markdown** — the one task store is `tools/shared-markdowns/task-management.md`, used by every surface and client (FR-02.9). The tool reads other markdown files in `shared-markdowns/` (e.g. study roadmaps) and copies their items into `task-management.md`. After the copy, the task and the source item are independent (FR-02.10); the source file is never modified by the Task Management tool.
- **FR-04.7**: **Markdown template** — each task entry in `task-management.md` follows:
  ```
  [ ]  Task title
       Task details
       Start Date - End Date
  ```
  Completed tasks use `[x]`. Example copied from a study-roadmap topic:
  ```
  [ ]  Topic: Python for AI
       · Virtual envs (venv, pip, uv)
       · NumPy, Pandas basics
       · API client patterns (requests)
       · Async programming
       12/12/2026 - 12/17/2026
  ```
- **FR-04.8**: **Sync** — the tool exposes git commit, git push, and git fetch/pull operations so the user can sync `task-management.md` with GitHub from within the tool.
- **FR-04.9**: **Entry points** (see trigger table in [TL-TR](requirements-tools-shared.md#tl-tr-trigger-mechanism-orchestrator--tool)): (a) the tablet's Notes pane ("Today" checklist) and Tasks pane (MA-FE-07.5) — "Add a task" writes a new entry to `task-management.md` through the shared-markdown API (TL-TR.11); (b) the monitor dock's **Task Management** tile (MA-FE-03.2) — opens the task-management monitor view (MA-FE-09), whose **Open in new tab** link opens the standalone page at `/tools/task-management-tools/` (TL-TR.6), started on demand (TL-TR.3).
- **FR-04.10**: **Standalone tool** — the Task Management tool is a standalone React website (served at its own port, `http://localhost:8766`) that works without the main app — identical to how `study-tracking-tools` runs standalone (ST-04.1). When hosted by the main app it is served at `/tools/task-management-tools/` per TL-TR.2, using relative URLs so the same build works in both modes (TL-TR.9). Detailed UI and layout requirements are in `docs/requirements-task-management-tool.md` (to be written).
- **FR-04.11**: **Task gathering from other markdowns** — the tool scans the markdown files in `tools/shared-markdowns/` and copies their items into `task-management.md` (FR-04.6). Supported sources:
  - `*-roadmap.md` files (e.g. `AI-study-roadmap.md`): each `### [ ] Topic:` or `### [x] Topic:` entry becomes a task, with its `**Timeline:**` as the date range and its `**Topics breakdown**` as the task details (example in FR-04.7).
  - Future sources (e.g. `event-management.md` deadlines) can be added without changing the tool's core.
  - The user picks which items to copy; nothing is copied automatically. Grouping copies by source and preventing repeat copies are future improvements (FI-01).
- **FR-04.12**: **Progress statistics** — the tool displays an overview of task completion across all sources:
  - **Per-roadmap completion** — for each `*-roadmap.md`, shows `% done` overall and broken down by phase (LEVEL 1, LEVEL 2, …) and lane (main / CLOUD-ENTERPRISE / EMBEDDED-EDGE where applicable).
  - **Burn-up chart** — a cumulative chart of tasks completed over time (x-axis: date, y-axis: total tasks done). Plots one line per roadmap and an aggregate line across all sources.
  - **Task-management.md progress** — `% done` of all entries in `task-management.md` (hand-written and copied), optionally filtered by date range.
  - Charts are rendered client-side (no server). The completion date of a checked (`[x]`) item is its end date: the end of `**Timeline:**` in a roadmap, the `End Date` in `task-management.md`.

### FR-05: Memory Notes & Vocabulary (Core)
- **FR-05.1**: Create, read, update, delete notes.
- **FR-05.2**: Note types — vocabulary (word + meaning), concepts (title + explanation), diary entries, general notes.
- **FR-05.3**: Note editing via app UI or directly in markdown files.
- **FR-05.4**: Image attachment support within notes.
- **FR-05.5**: **Memory Notes tool** (`memory-notes-tools`, standalone port 8770) — manages concept notes and diary entries (`concepts.md`, `diary.md`, DB-04.3/04.4). In-main-app view: the monitor dock's **Memory Notes** tile opens the memory-notes monitor view (MA-FE-09), with an **Open in new tab** link to the standalone page. Layout of both views will be defined in `docs/requirements-memory-notes-tool.md` (to be written).

### FR-05V: Vocabulary Tool
- **FR-05V.1**: A dedicated Vocabulary tool reads and writes `tools/shared-markdowns/vocabulary.md`. It is the primary UI for managing vocabulary words: add, edit, delete words and their meanings, usage examples, and optional `Notify by` tags.
- **FR-05V.2**: **Entry points** (see trigger table in [TL-TR](requirements-tools-shared.md#tl-tr-trigger-mechanism-orchestrator--tool)):
  - **Tablet** — the tablet's Study Plans pane (MA-FE-07.7) shows a **Vocabulary** section. Actions: open Vocabulary tool, add a new word.
  - **Monitor** — the vocabulary flip card on the monitor view (MA-FE-03.2, MA-FE-08) is the vocabulary tool's in-main-app view on the monitor. (The dock's **Memory Notes** tile opens the Memory Notes tool, FR-05.5, not the Vocabulary tool.)
  - **Notebook** — the notebook view (MA-FE-03.3) shows `vocabulary.md` as a read-only page. Its **Edit** button opens `vocabulary.md` in the Markdown Editing tool (FR-05M.2), not in the Vocabulary tool.
- **FR-05V.3**: The tool displays vocabulary as a list of flip cards (word on front, meaning + usage on back, per MA-FE-08). The user can browse all words, search, and filter by `Notify by` status.
- **FR-05V.4**: Adding or editing a word writes the full updated `vocabulary.md` back to disk (whole-file write, per TL-SM.5).
- **FR-05V.5**: The Vocabulary tool is a standalone React website served at its own port (see trigger table). Detailed UI requirements will be in `docs/requirements-vocabulary-tool.md` (to be written).

### FR-05M: Markdown Editing Tool
- **FR-05M.1**: A general-purpose markdown editor for viewing, creating, and editing any markdown file in `tools/shared-markdowns/`. It is the editing surface for hand-written or reviewed content.
- **FR-05M.2**: **Entry point** (see trigger table in [TL-TR](requirements-tools-shared.md#tl-tr-trigger-mechanism-orchestrator--tool)) — the notebook view (MA-FE-03.3) only displays markdown; it does not edit. Each notebook page has an **Edit** button that opens the Markdown Editing tool in a new browser tab at `/tools/markdown-tools/?file=<name>` (TL-TR.6), with the page's file pre-loaded. The tool server is started on demand (TL-TR.3). The tool can also be opened standalone (FR-05M.8).
- **FR-05M.3**: **File browser** — a sidebar lists all markdown files currently in `tools/shared-markdowns/`. The user can select any file to open it, or create a new file (enters a filename, creates the file with a `# Title` heading).
- **FR-05M.4**: **Editor pane** — a split or toggleable view with:
  - **Edit mode**: plain-text markdown input area with syntax highlighting.
  - **Preview mode**: rendered markdown output side-by-side or toggled.
- **FR-05M.5**: Saves write the full file back to `tools/shared-markdowns/<filename>.md` (whole-file write, per TL-SM.5). Auto-save on pause or explicit save button; no data is lost on close.
- **FR-05M.6**: The editor can be pre-loaded with a specific file by another tool or surface through the `?file=<name>` query parameter (e.g. the notebook's **Edit** button opens the file shown on that page; the Task Management tool links to `task-management.md`).
- **FR-05M.7**: Deleting a file from the sidebar removes it from `shared-markdowns/` after confirmation. The editor never modifies files outside `shared-markdowns/`.
- **FR-05M.8**: The Markdown Editing tool is a standalone React website (served at its own port, `http://localhost:8769`) that works without the main app — identical to how `study-tracking-tools` runs standalone (ST-04.1). Detailed UI and layout requirements are in `docs/requirements-markdown-tool.md` (to be written).
- **FR-05M.9**: When hosted by the main app, the tool is served at `/tools/markdown-tools/` per TL-TR.2, using relative URLs so the same build works in both modes (TL-TR.9).

### FR-06: Calendar & Scheduling
- **FR-06.1**: Calendar view displaying tasks, events, and deadlines.
- **FR-06.2**: Calendar-like display for browsing content by date.
- **FR-06.3**: **Data sources** — the calendar reads `tools/shared-markdowns/task-management.md` for tasks and `tools/shared-markdowns/event-management.md` for events. It does not duplicate data; it only reads from these shared files and writes back to them.
- **FR-06.4**: **Entry point** — the calendar is a built-in view of the main app, opened only by clicking the desk calendar (MA-FE-03.1). It has no tool server, no `tool.json` and no standalone page for now. It reads and writes `task-management.md` and `event-management.md` through the main app's shared-markdown API ([TL-TR.11](requirements-tools-shared.md#tl-tr-trigger-mechanism-orchestrator--tool)).
- **FR-06.5**: **Task editing area** — the lined area at the bottom of the calendar (highlighted in the UI) shows the selected day's tasks. Tasks follow the template:
  ```
  ## Tasks
  [ ]  Task title
       Start Date - End Date
  [ ]  Task title
       Start Date - End Date
  ```
  Edits in this area write back to `task-management.md`.
- **FR-06.6**: **Event display and editing** — events from `event-management.md` are shown in the same day area below tasks:
  ```
  ## Events
  Event Name
  Start DateTime - End DateTime
  Notify by [time frequency]   ← optional; omit to suppress notifications
  ```
  The user can add or rename events; writes go back to `event-management.md`. The `Notify by` tag is optional; events without it are never notified (FR-03.3).
- **FR-06.7**: **Day brief** — clicking a date shows only the task titles (no details) and event names for that day, keeping the view compact. Full details are accessible by opening the Task Management tool.
- **FR-06.8**: **Inline edits** — the user can check/uncheck tasks and edit task titles or event names directly in the calendar's day area.

### FR-07: Content Display & Interaction (Core)
- **FR-07.1**: Carousel view — horizontally scrollable card layout.
- **FR-07.2**: Tilted 3D stack view — perspective-transformed stacked cards.
- **FR-07.3**: Flippable rectangles — cards with front/back content, flip animation on interaction.
- **FR-07.4**: Calendar-like grid view.
- **FR-07.5**: Animations — flip tiles, turning paper, slide-in, fade-out transitions.
- **FR-07.6**: Drag-and-drop reordering of components.
- **FR-07.7**: Delete and add components interactively.
- **FR-07.8**: Text typing and editing with rich formatting.
- **FR-07.9**: Image uploading and inline display.
- **FR-07.10**: Hand/drawing feature — freehand annotation or sketch input.

### FR-08: Future Integrations (Planned)
- **FR-08.1**: Google Calendar sync.
- **FR-08.2**: Microsoft 365 Calendar sync.
- **FR-08.3**: Microsoft OneNote sync.
- **FR-08.4**: Notion sync.
- **FR-08.5**: Microsoft 365 Documents sync.

---

## 2. Database Requirements

### DB-01: Markdown-Based Storage
- **DB-01.1**: All data stored as markdown files — human-readable, editable in any text editor.
- **DB-01.2**: Primary shared-markdown files: `task-management.md` (tasks), `event-management.md` (events), `vocabulary.md` (vocabulary words), `*-roadmap.md` (learning items, owned by study-tracking-tools), `concepts.md` (concept notes), `diary.md` (diary entries). Notification state is embedded via `Notify by` tags in the relevant source files — there is no separate notifications file.
- **DB-01.3**: Images stored alongside markdown, referenced via relative paths.

### DB-02: Notification Database
- **DB-02.1**: There is no separate notification database file. Notification state lives entirely in the source markdown files: `event-management.md` (events), `task-management.md` (tasks), and `vocabulary.md` (vocabulary items). These are the single source of truth.
- **DB-02.2**: An item becomes a notification candidate by carrying a `Notify by [time frequency]` inline tag in its source file. The notification engine reads all source files at startup and re-reads them on change to build its schedule: `event-management.md`, `task-management.md`, `vocabulary.md`, and all roadmap markdown files in `shared-markdowns/` (identified by the `### [ ] Topic:` pattern from ST-02).
- **DB-02.3**: Supported frequency values: `daily`, `morning`, `noon`, `evening`, a specific datetime, or a relative offset (e.g. `1 day before`). The engine parses the tag and schedules the platform notification accordingly.
- **DB-02.4**: Edits made in the notification tool (enable/disable, reschedule, rename) write directly back to the source file — no intermediate file is updated. This keeps the source files the authoritative record and makes hand edits in any editor immediately effective on the next engine read.

### DB-03: Task Database
- **DB-03.1**: Stored in `tools/shared-markdowns/task-management.md`. This file is the single source of truth for all tasks. Tools read it at runtime and write user changes back to the same file (whole-file write, per TL-SM.5).
- **DB-03.2**: Each task entry follows the template defined in FR-04.7:
  ```
  [ ]  Task title
       Task details
       Start Date - End Date
       Notify by [time frequency]   ← optional; omit to suppress notifications
  ```
  Completed tasks use `[x]`. The `Notify by` tag is optional; tasks without it are never notified. The Task Management tool copies items from other shared-markdowns (e.g. study roadmaps) into this file (FR-04.11); copies are independent of their source (FR-02.10).
- **DB-03.3**: Nested tasks (subtasks) are represented as indented entries under a parent task title within the same file section, not as separate linked files.
- **DB-03.4**: Git sync (commit / push / fetch) on `task-management.md` is initiated from the Task Management tool (FR-04.8), keeping the file consistent across devices via the `database` branch.

### DB-04: Memory Notes Database
- **DB-04.1**: Stored in one or more files under `tools/shared-markdowns/` (e.g. `vocabulary.md`, `concepts.md`, `diary.md`). Each file is the single source of truth for its note type. `vocabulary.md` is managed by the Vocabulary tool (FR-05V); `concepts.md` and `diary.md` by the Memory Notes tool (FR-05.5); any of them can be edited in the Markdown Editing tool (FR-05M).
- **DB-04.2**: Vocabulary notes — `word`, `meaning`, usage examples, and an optional `Notify by [frequency]` tag for spaced-repetition scheduling, all in plain markdown.
- **DB-04.3**: Concept notes — title, explanation, and related-concept cross-links as markdown links within the same file.
- **DB-04.4**: Diary entries — date-stamped (`## YYYY-MM-DD`) free-form markdown sections appended chronologically to `diary.md`.

### DB-05: Sync & Storage
- **DB-05.1**: Local-first storage on user's machine.
- **DB-05.2**: GitHub as pure remote storage and version control (no server, no API).
- **DB-05.3**: Sync via merged commits on a `database` branch in the user's GitHub repo.
- **DB-05.4**: Data schema versioning for forward compatibility.

---

## 3. Frontend Requirements

### FE-01: Component Interaction
- **FE-01.1**: Drag-and-drop for all movable components.
- **FE-01.2**: Inline deletion with confirmation.
- **FE-01.3**: Inline addition of new components (tasks, notes, notifications).
- **FE-01.4**: Click-to-edit on any displayed content.

### FE-02: Content Editing
- **FE-02.1**: Rich text editing with markdown preview.
- **FE-02.2**: Image upload via drag-and-drop or file picker.
- **FE-02.3**: Freehand drawing/annotation canvas.

### FE-03: Display Modes
- **FE-03.1**: Carousel — horizontal card slider with swipe/arrow navigation.
- **FE-03.2**: Tilted 3D stack — CSS 3D transform perspective cards.
- **FE-03.3**: Flippable cards — front/back with flip animation.
- **FE-03.4**: Calendar grid — month/week/day layouts.
- **FE-03.5**: List and board (Kanban) views for tasks.

### FE-04: Animations
- **FE-04.1**: Flip tile animation (Y-axis rotation).
- **FE-04.2**: Turning paper animation (page-turn effect).
- **FE-04.3**: Slide-in transitions (directional entry).
- **FE-04.4**: Fade-out transitions.
- **FE-04.5**: Smooth drag-and-drop reorder animation.

### FE-05: Theming & Styling (Core)
- **FE-05.1**: Multiple color templates (light, dark, custom palettes).
- **FE-05.2**: Multiple font families and size presets.
- **FE-05.3**: Style templates synced across all platforms — same theme on Web, Windows, and Android.
- **FE-05.4**: User-customizable styling saved in a shareable config file (e.g., `theme.json`).

---

## 3a. Front-End Requirements for the Main App

The main app (web, `main-app/web`) is the orchestrator's entry point: a single React page that shows an illustrated, warm-toned desk scene (reference: `tmp/Designer.png`). Objects on the desk are the doors to the tools. This section covers the front end only. Calling or embedding the real tools is out of scope for now: each object opens a placeholder tool view.

### MA-FE-01: Desk Scene
- **MA-FE-01.1**: The page renders the desk scene full-viewport, visually identical to the reference image (monitor with Tuscan landscape, desk calendar "Dec 2026", tablet with "Today" checklist, spiral notebook, keyboard, books, lamp, plant).
- **MA-FE-01.2**: The scene covers the viewport at any size and aspect ratio (cover behaviour, centred), with no scrollbars.
- **MA-FE-01.3**: Four objects are interactive hotspots: **calendar**, **notebook**, **tablet**, **monitor**. Hovering a hotspot shows a soft glow and a label; other objects are decorative.
- **MA-FE-01.4**: Hotspot positions are defined once, in image pixel coordinates, and scale with the scene.
- **MA-FE-01.5**: **Vocabulary card on the desk scene** — a vocabulary flip card is displayed inside the monitor screen area (the upper-centre region of the monitor, matching the red rectangle in the reference screenshot). The card shows a randomly selected word from `vocabulary.md` on its front face. Clicking the card flips it (Y-axis rotation, MA-FE-04.1 animation) to reveal the word's meaning on the back. The card sits on top of the monitor's wallpaper image and scales with the scene. It is refreshed with a new random word each time the desk scene is loaded or the user manually refreshes it.

### MA-FE-02: Cursor
- **MA-FE-02.1**: The mouse cursor is a small hand everywhere in the app: an open hand over the scene, a pointing hand over interactive hotspots and buttons.
- **MA-FE-02.2**: Cursors are SVG assets with a system fallback (`grab` / `pointer`).

### MA-FE-03: Zoom-In Interactions
- **MA-FE-03.1 Calendar — flyout**: clicking the calendar lifts it off the desk and flies it to the centre of the screen while growing and tilting; it then turns into a full, interactive month calendar (month navigation, today highlighted). The desk behind dims and blurs.
- **MA-FE-03.2 Monitor — camera dolly**: clicking the monitor moves the camera towards the monitor until its screen fills the viewport, then shows the monitor tool view (a desktop-like launcher on the landscape wallpaper). Layout of the monitor view:
  - The **greeting** ("Good morning / afternoon / evening") and **date** ("Thursday, December 3, 2026") are displayed in the upper portion of the screen (shifted upward from centre).
  - Below the greeting, in the centre of the screen (matching the red rectangle in the reference screenshot), a **vocabulary flip card** is shown: a randomly selected word from `vocabulary.md` on the front face. Clicking the card flips it to reveal the meaning (MA-FE-08). The card has no time association; it is chosen at random on each open.
  - The **dock** (Study Tracker, Task Management, Memory Notes, Notifications, Settings) remains anchored at the bottom of the screen. Clicking a tool tile opens that tool's monitor view (MA-FE-09).
- **MA-FE-03.3 Notebook — open then dolly**: clicking the notebook first opens it on the desk (cover swings open around the spiral binding), then the camera moves closer until the open notebook fills the screen. The notebook view **displays** markdown files from `tools/shared-markdowns/` as handwritten pages on the lined paper (e.g. a `diary.md` entry on the left page, `vocabulary.md` words on the right), read through the shared-markdown API (TL-TR.11). Previous/next buttons turn the pages. The view never edits markdown: each page has an **Edit** button that opens the page's file in the Markdown Editing tool in a new browser tab (FR-05M.2).
- **MA-FE-03.4 Tablet — camera dolly**: clicking the tablet moves the camera towards it until the tablet screen fills the viewport, then shows the tablet tool view (the "Today" checklist, toggleable).
- **MA-FE-03.5**: Every open view has a visible close control; **Esc** also closes. Closing plays the animation in reverse and returns to the desk.
- **MA-FE-03.6**: Only one object can be zoomed at a time; clicks during an animation are ignored.
- **MA-FE-03.7**: Animations run at 60 fps using GPU-friendly properties (transform, opacity) only. With `prefers-reduced-motion`, transitions are replaced by short fades.

### MA-FE-04: Tool Views (placeholders)
- **MA-FE-04.1**: Each zoom target maps to a tool id (`calendar`, `notebook`, `tablet`, `monitor`) through a typed registry, so real tools can be plugged in later without changing the scene.
- **MA-FE-04.2**: Tool views do no file I/O of their own. They read and write shared markdowns only through the main app's shared-markdown API (TL-TR.11): the tablet Today checklist and Notifications pane, the vocabulary card, the notebook pages (read only) and the calendar. The tablet's Study Plans pane (MA-FE-07) calls the tool host's action API (TL-TR.4).

### MA-FE-05: Accessibility
- **MA-FE-05.1**: Hotspots are buttons reachable with Tab, with descriptive `aria-label`s and a visible focus ring; Enter/Space opens.
- **MA-FE-05.2**: An open tool view is a labelled dialog; focus moves into it on open and back to the hotspot on close.

### MA-FE-06: Theme & Engineering
- **MA-FE-06.1**: Colours, fonts, radii, shadows and animation timings are design tokens (CSS custom properties mirrored by a typed TS object) taken from the scene's palette: walnut, leather, parchment, brass, sunset orange.
- **MA-FE-06.2**: Stack: Vite + React 18 + TypeScript (strict), CSS Modules, Vitest + Testing Library for unit/component tests, Playwright for end-to-end tests.
- **MA-FE-06.3**: Geometry (scene layout, camera transforms) and the zoom state machine are pure, unit-tested TypeScript functions, separate from React components.

### MA-FE-07: Tablet App Launcher
- **MA-FE-07.1**: The tablet view's left rail has, from top to bottom: **Study Plans**, **Notes** (the "Today" checklist), **Calendar**, **Tasks**, **Sketch**, **Settings** (built; Calendar, Tasks and Settings panes currently show "Coming soon"), plus a **Notifications** icon (to add). The Notifications icon is always visible in the rail regardless of which pane is active.
- **MA-FE-07.2**: The Study Plans pane lists study tools as sections. Each section offers clickable text actions in the pane's top-left area (where the "Today" checklist sits in the Notes pane).
- **MA-FE-07.3**: Study Tracker actions: parse one SVG study plan, parse all SVG study plans, open the tool in a new browser tab. Details: [ST-05](requirements-study-tracking-tools.md#st-05-launch-from-the-main-app).
- **MA-FE-07.4**: Launching follows the shared trigger mechanism ([TL-TR](requirements-tools-shared.md#tl-tr-trigger-mechanism-orchestrator--tool)): the main app's dev/preview server hosts each tool on the same port at `/tools/<id>/` and starts it on demand.
- **MA-FE-07.5**: Task management on the tablet: the **Notes** pane's "Today" checklist shows today's tasks from `task-management.md`, and its "Add a task" appends an FR-04.7 entry to that file. The **Tasks** pane lists all tasks and offers **Open in new tab** to the Task Management tool's standalone page.
- **MA-FE-07.6**: Tapping the **Notifications** icon in the rail opens the Notifications pane. The pane shows the current notification list for **Events** and **Tasks** only (vocabulary notifications are delivered natively but are not listed here). Each item shows its name, type badge, and scheduled time. Tapping an item navigates to its source (calendar for events, Task Management tool for tasks).
- **MA-FE-07.7**: The Study Plans pane also shows a **Vocabulary** section. Actions: open Vocabulary tool (opens `/tools/vocabulary-tools/` in a new tab via TL-TR.6), and "Add a word" which appends a new entry to `vocabulary.md` using the template from DB-04.2.

### MA-FE-08: Vocabulary Flip Card
- **MA-FE-08.1**: A vocabulary flip card widget is used in two surfaces: (a) overlaid on the monitor screen in the desk scene (MA-FE-01.5); (b) in the centre of the monitor zoom-in view (MA-FE-03.2).
- **MA-FE-08.2**: The card reads `tools/shared-markdowns/vocabulary.md` and selects one word at random. It has no time-of-day or schedule association; any word in the file may appear.
- **MA-FE-08.3**: **Front face** — displays the word only, styled to match the monitor's warm Tuscan palette.
- **MA-FE-08.4**: **Back face** — displays the word's meaning (and usage example if present in `vocabulary.md`).
- **MA-FE-08.5**: Clicking or tapping the card triggers a flip animation (Y-axis rotation, 60 fps, GPU-only transform per MA-FE-03.7). Clicking again flips back to the front.
- **MA-FE-08.6**: With `prefers-reduced-motion`, the flip is replaced by a cross-fade.
- **MA-FE-08.7**: A subtle "refresh" affordance (e.g. a small arrow icon on hover) lets the user pick a new random word without reloading the scene or closing the monitor view.
- **MA-FE-08.8**: The card is read-only in both surfaces; editing vocabulary goes through the Vocabulary tool (FR-05V) or the Markdown Editing tool (FR-05M).

### MA-FE-09: Monitor Tool Views
- **MA-FE-09.1**: Clicking a tool tile in the monitor dock opens that tool's **monitor view**: a window on the monitor desktop, in the same warm style as the tablet panes, with a title, the tool's in-main-app content, a close control that returns to the desktop, and an **Open in new tab** link to the tool's standalone page (TL-TR.6).
- **MA-FE-09.2**: Monitor view content:
  - **Study Tracker** — the study plans in `shared-markdowns/` with % done each, plus the same actions as the tablet Study Plans pane (parse one, parse all; ST-05.2).
  - **Task Management** — today's and overdue tasks from `task-management.md` with checkboxes and "Add a task", like the tablet Today pane (FR-04.9).
  - **Notifications** — upcoming notifications of all four types (FR-03.2), read only; editing happens in the standalone page (FR-03.7).
  - **Memory Notes** — to be defined with the tool (FR-05.5).
- **MA-FE-09.3**: Monitor views read and write markdown through the shared-markdown API (TL-TR.11) and run actions through TL-TR.4, like the tablet panes.

---

## 4. Backend Logic Requirements

### BE-01: No Server
- **BE-01.1**: No server is used. All applications run locally and sync directly with GitHub.
- **BE-01.2**: Web application runs via a local Python server on the user's machine.
- **BE-01.3**: All parsing, database manipulation, and notification scheduling happens locally on each platform.

### BE-02: Client-Side Markdown Parser
- **BE-02.1**: Parse YAML frontmatter from markdown files.
- **BE-02.2**: Parse `Notify by [frequency]` tags from markdown body.
- **BE-02.3**: Parse task metadata (title, timeline, milestone, status, phases, goals).
- **BE-02.4**: Parse note metadata (type, content, learning tags).
- **BE-02.5**: Extract image references and resolve paths.
- **BE-02.6**: All parsing runs client-side — no server-side parsing needed.

### BE-03: Notification Engine (Client-Side)
- **BE-03.1**: Schedule notifications locally on each platform (WorkManager on Android, Tauri scheduler on Windows, Service Worker on Web).
- **BE-03.2**: Generate notification payloads from parsed markdown templates.
- **BE-03.3**: Platform-native delivery — Android NotificationManager, Windows Toast, Web Notification API.
- **BE-03.4**: Notification queue management and deduplication (local).
- **BE-03.5**: Web notifications fire when the local Python server is running and the browser tab is open/active.

### BE-04: Sync Engine (Client-Side)
- **BE-04.1**: All platforms: local git operations (clone, pull, add, commit, push) on the `database` branch.
- **BE-04.2**: Windows: git2 (Rust/libgit2). Android: JGit. Web: GitPython or subprocess calling git CLI.
- **BE-04.3**: Conflict resolution strategy: git merge with manual override for conflicts.
- **BE-04.4**: Automated commit message generation (e.g., "Sync: updated 3 tasks, 2 notes").

---

## 5. Non-Functional Requirements

### NF-01: Performance
- **NF-01.1**: App launch to usable state within 3 seconds.
- **NF-01.2**: Sync completes within 10 seconds for typical data sets (< 500 files).
- **NF-01.3**: Animations run at 60fps on target devices.

### NF-02: Reliability
- **NF-02.1**: Offline-capable — full functionality without internet, sync on reconnect.
- **NF-02.2**: No data loss on crash — writes are atomic or journaled.

### NF-03: Security
- **NF-03.1**: OAuth tokens stored securely (OS keychain / encrypted storage).
- **NF-03.2**: HTTPS for all network communication.
- **NF-03.3**: User data never transmitted to third parties without consent.

### NF-04: Usability
- **NF-04.1**: Consistent UX across platforms — same mental model, adapted to platform conventions.
- **NF-04.2**: Responsive layouts on all screen sizes.
- **NF-04.3**: Accessible (WCAG 2.1 AA baseline).

### NF-05: Maintainability
- **NF-05.1**: Shared data format and theme schema across platforms.
- **NF-05.2**: Modular architecture — features as independent modules.
- **NF-05.3**: Automated tests for markdown parsing, sync, and notification scheduling.

---

## 6. Platform Requirements

### PL-01: Web Application
- **PL-01.1**: Runs in modern browsers (Chrome, Firefox, Safari, Edge).
- **PL-01.2**: User runs a local Python server that serves the React SPA and handles git/file operations.
- **PL-01.3**: Recommended for technical users. Database cloned from GitHub to local machine.
- **PL-01.4**: Browser Notification API for local notifications (while server is running).
- **PL-01.5**: Each tool can run standalone on the web (own server, own bundle) without the main app, for independent development and testing.
- **PL-01.6**: The main app orchestrator on web embeds tools within a shared shell with navigation tabs.

### PL-02: Windows Application
- **PL-02.1**: Runs on Windows 10 and 11.
- **PL-02.2**: System tray integration for background notifications.
- **PL-02.3**: Windows Toast Notifications and lock screen notifications.
- **PL-02.4**: Local file system access for markdown/image storage.
- **PL-02.5**: Auto-start option on Windows login.
- **PL-02.6**: Tools embedded within the Tauri main app (not standalone). Future development needed to port web-first tools to Tauri.

### PL-03: Android Application
- **PL-03.1**: Runs on Android 10+ (API 29+).
- **PL-03.2**: System notification integration (home screen, lock screen).
- **PL-03.3**: Background service for notification scheduling.
- **PL-03.4**: Local file system access for markdown/image storage.
- **PL-03.5**: Material Design 3 compliance.
- **PL-03.6**: Tools embedded within the main app (not standalone). Future development needed to port web-first tools to Android native.

---

## 7. Future Improvements

Ideas kept out of the current scope because they could make the tools harder to use, or need more design first.

- **FI-01**: Group tasks copied into `task-management.md` by source (e.g. a `## AI-study-roadmap` heading) and stop the same item being copied twice. Open question: whether extra headings make the file harder to read and edit by hand.
- **FI-02**: Help the user enter a valid notification frequency (FR-03.4, FR-03.7): show the allowed values, or offer a picker instead of free typing.
