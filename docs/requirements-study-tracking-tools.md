# SyncLife — Study Tracking Tools Requirements

Tool: `tools/study-tracking-tools/` — an interactive study roadmap tracker.
It follows the shared tool requirements in [requirements-tools-shared.md](requirements-tools-shared.md) (shared assets, shared markdowns, manifest, trigger mechanism).

---

## ST-01: SVG → Markdown Parsing

- **ST-01.1**: A Python parser (`scripts/svg_parser.py`) reads a study-roadmap SVG from `tools/shared-assets/` and writes a markdown study plan to `tools/shared-markdowns/`.
- **ST-01.2**: It detects phases (levels), study boxes (title, subtopics, checkbox state, lane), feature panels, foundations (prerequisites) and the capstone goal.
- **ST-01.3**: Parse one SVG: `python scripts/svg_parser.py <svg> <md>`. With no arguments it uses the editable defaults at the bottom of the script.
- **ST-01.4**: Parse all SVGs: `python scripts/svg_parser.py --all` writes `X.md` for every `X.svg` in `shared-assets/`. A failure on one SVG is reported and does not stop the others.
- **ST-01.5**: Parsing is a one-time extraction. After that the markdown is the source of truth; re-parsing an SVG overwrites its markdown.

## ST-02: Markdown Template

- **ST-02.1**: `# Title`, `## Prerequisites`, `## LEVEL N — Name` + date range, `### [ ] Topic: Name` with `**Topics breakdown**`, `·` subtopics, `**Timeline:**`, and an optional `Notify by [time frequency]` line, `### FEATURES YOU CAN BUILD` with `[ ]` items, `## Capstone: Name`.
- **ST-02.2**: `#### CLOUD / ENTERPRISE` and `#### EMBEDDED / EDGE` subsections inside a level mark a lane split.
- **ST-02.3**: The `Notify by [time frequency]` line in a topic entry is optional. When present, the notification engine schedules an alarm for that topic (FR-03.5d). Topics without this tag are never notified, regardless of their `Timeline` dates.

## ST-03: Web Page

- **ST-03.1**: A TypeScript parser turns markdown into a typed `Roadmap` model; React renders it to look like the source SVG.
- **ST-03.2**: Each markdown file in `shared-markdowns/` is one study plan, shown as a folder-style tab.
- **ST-03.3**: Each level has a timeline segment (start/end dates) that highlights together with the level on hover or touch.
- **ST-03.4**: Lane splits render as two side-by-side columns.
- **ST-03.5**: Clicking a box or checkbox toggles it and writes the change back to that plan's markdown file.

## ST-04: Running

- **ST-04.1 Standalone**: `npm start` (or `npm run build` + `python demo/server.py`) serves the tool at `http://localhost:8765` (default port; `--port` to change).
- **ST-04.2 Hosted by the main app**: the tool has a `tool.json` manifest and uses relative URLs, so the main app can serve it at `/tools/study-tracking-tools/` on the main app's port and start it on demand (per [TL-TR.2–TL-TR.3](requirements-tools-shared.md#tl-tr-trigger-mechanism-orchestrator--tool)). Entry point and actions are listed in the trigger table in [TL-TR](requirements-tools-shared.md#trigger-table).
- **ST-04.3**: The server listens on `127.0.0.1` only.

## ST-05: Launch from the Main App

- **ST-05.1**: The Study Tracker can be launched from two surfaces (see trigger table in [TL-TR](requirements-tools-shared.md#trigger-table)):
  - **Tablet** — the tablet view's left rail has a **Study Plans** button at the top leading to the Study Tracker section.
  - **Monitor** — the monitor dock's **Study Tracker** tile opens the study-tracker monitor view (MA-FE-09): study plans with % done, the parse actions, and **Open in new tab** (TL-TR.6).
- **ST-05.2**: The Study Plans pane shows a **Study Tracker** section with clickable text actions:
  - **Parse one study plan (SVG)** — lists the SVGs in `shared-assets/`; clicking a file name parses it and builds/starts the tracker.
  - **Parse all study plans** — parses every SVG and builds/starts the tracker with all study plans.
  - **Open Study Tracker in a new tab** — opens `/tools/study-tracking-tools/` in a new browser tab.
- **ST-05.3**: The pane shows progress and results (e.g. "AI-study-roadmap.svg → AI-study-roadmap.md") in a polite live region, and a clear message if the tool host is not available (e.g. the page was opened from a static file server).
- **ST-05.4**: While an action runs, the other actions are disabled; a finished action offers the "open in new tab" link.
