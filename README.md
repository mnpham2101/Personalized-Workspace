# SyncLife — Cross-Platform Task & Knowledge Manager

SyncLife is a cross-platform personal productivity application that unifies task management, goal tracking, study plans, memory notes, diary entries, calendars, and notifications into a single system. A **main app** acts as the orchestrator — displaying and switching between focused tools (study plans, calendars, etc.) that the user selects. Data is stored as **markdown files and images** that users own and edit directly on their local machine. GitHub is used purely as remote storage — syncing changes across devices via merged commits on a `database` branch. All parsing, notifications, and database manipulation happen locally on each platform.

## Core Principles

- **Markdown-first**: All data (tasks, notes, study plans, notifications) lives in human-readable markdown files that can be edited in any text editor or within the application. Markdown is the single source of truth — every tool reads from and writes back to `.md` files.
- **Main app as orchestrator**: The main application is a shell that hosts and switches between focused tools. Each tool is a self-contained module (study tracker, calendar, task management, etc.) that the main app displays per user request.
- **Tools run independently**: For fastest development and testing on the web platform, each tool can be built, served, and used standalone — without the main app. This lets individual tools ship and iterate before the orchestrator is complete.
- **User-owned storage**: Files reside on the user's machine. GitHub serves purely as remote storage and cross-device sync. No server.
- **Cross-platform**: Native experiences on Android, Windows, and Web — sharing the same data format, styling templates, and feature set.
- **Smart notifications**: Users annotate markdown with `Notify by [frequency]` tags; the app parses and delivers notifications natively on each platform.

## How to Use

### Prerequisites

- Node.js 18+
- Python 3.10+
- npm

![SyncLife Demo](tools/shared-assets/SyncLife-demo_v1.gif)

### Run the main web app

```bash
cd main-app/web
npm install       # first time only
npm run dev       # starts at http://localhost:5173
```

The desk scene opens in the browser. Click any object to open its tool view:

- **Tablet** → opens the Today checklist. Switch to the **Study Plans** rail button to parse and launch the Study Tracker.
- **Calendar** → Calendar view with tasks and events (future tool).
- **Monitor** → opens the Task Management tool (future tool).
- **Notebook** → placeholder view (future tool).

Closing a tool view returns to the desk. Press **Esc** or the ✕ button at any time.

### Run individual tools standalone

Each tool can be built and served independently — no main app needed. See the tool's README for exact commands.

| Tool | README |
|------|--------|
| study-tracking-tools | [tools/study-tracking-tools/README.md](tools/study-tracking-tools/README.md) |

## Tools

Each tool lives in `tools/<tool-name>/` and reads/writes markdown from `tools/shared-markdowns/`.

| Tool | Status | Markdown | Description |
|------|--------|----------|-------------|
| [study-tracking-tools](tools/study-tracking-tools/) | **Implemented** | `shared-markdowns/*.md` (study roadmaps) | Interactive study roadmap tracker with tabbed UI, checkboxes, timeline, lane splits |
| calendar (main-app view) | Planned | `task-management.md`, `event-management.md` | Month calendar with tasks and events; opened only from the desk calendar, no standalone page |
| task-management-tools | Planned | `task-management.md` | Task list, editing, sync and progress statistics — opened from the Monitor dock or the Tablet Notes/Tasks panes |
| notification-tools | Planned | `Notify by` tags in the source files | Notification list: edit frequency, enable/disable, rename |
| vocabulary-tools | Planned | `vocabulary.md` | Vocabulary flip cards: add, edit, search |
| memory-notes-tools | Planned | `concepts.md`, `diary.md` | Concept notes and diary entries — opened from the Monitor dock's Memory Notes tile |
| markdown-tools | Planned | any `shared-markdowns/*.md` | Markdown editor; opened from the notebook's Edit button |

Tools share assets (SVGs, images) via `tools/shared-assets/` and markdown data via `tools/shared-markdowns/`.

## Project Documents

| Document | Description |
|----------|-------------|
| [Requirements](docs/requirements.md) | Full requirements list organized by category |
| [Shared Tool Requirements](docs/requirements-tools-shared.md) | Shared assets, shared markdowns, tool manifest, trigger mechanism (orchestrator → tool) |
| [Study Tracking Tools Requirements](docs/requirements-study-tracking-tools.md) | Parsing, web page, running standalone or hosted, launch from the tablet |
| [Main App Front-End Plan](docs/main-app-web-frontend-plan.md) | Desk scene, zoom interactions, tool views (done) |
| [Tool Launch Plan](docs/tool-launch-plan.md) | Plan and tasks for launching tools from the main app (done) |
| [Architecture Analysis](docs/architecture-analysis.md) | Fully-local architecture, storage estimates, trade-offs |
| [Technical Feasibility Study](docs/technical-feasibility.md) | Tech stacks, feasibility analysis, and cross-platform gap matrix |
| [Implementation Plan — Web](docs/implementation-plan-web.md) | Milestones and phases for the Web application |
| [Implementation Plan — Windows](docs/implementation-plan-windows.md) | Milestones and phases for the Windows application |
| [Implementation Plan — Android](docs/implementation-plan-android.md) | Milestones and phases for the Android application |

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Main App (Orchestrator)               │
│  Hosts and switches between tools per user request       │
│                                                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐    │
│  │ Study Tracker │ │  Calendar    │ │Task Management│ …  │
│  │  (React SPA) │ │  (React SPA) │ │  (React SPA) │    │
│  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘    │
│         └────────────────┼────────────────┘             │
│                          │  reads/writes                 │
│                 tools/shared-markdowns/*.md              │
└─────────────────────────┬───────────────────────────────┘
                          │
  ┌───────────┐  ┌───────────┐  ┌───────────┐
  │ Android   │  │ Windows   │  │ Web       │
  │ (Kotlin)  │  │ (Tauri)   │  │ (Python + │
  │ JGit      │  │ git2      │  │  React)   │
  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘
        └───────────────┼──────────────┘
                        │  git push / pull
               ┌────────▼────────┐
               │  GitHub Repo     │  (Markdown + Images)
               │  Pure storage    │
               └─────────────────┘
```

**Everything runs locally.** GitHub is purely remote storage. On the web platform, each tool can also run standalone for fast testing — no main app required.

## Data Format

All data is markdown files. Shared resources live under `tools/`:

- **`tools/shared-markdowns/`** — All markdown data files. Key files:
  - `task-management.md` — tasks with title, details, timeline, optional `Notify by` tag
  - `event-management.md` — calendar events with name, datetime, optional `Notify by` tag
  - `vocabulary.md` — vocabulary words with optional `Notify by` tag for spaced repetition
  - `concepts.md` — concept notes with cross-links
  - `diary.md` — date-stamped diary entries
  - Study roadmaps (e.g. `AI-study-roadmap.md`) — parsed from SVGs in `shared-assets/`
- **`tools/shared-assets/`** — SVGs, images, and diagrams shared across tools
- Notification state is embedded as `Notify by [time frequency]` tags directly in the source files above — there is no separate notifications file.

## License

TBD
