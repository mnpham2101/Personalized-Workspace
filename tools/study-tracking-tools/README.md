# Study Tracking Tools

An interactive study roadmap tracker that turns SVG diagrams into live, clickable React web apps — with Markdown as the single source of truth. Multiple study plans appear as tabs in one app.

## What It Does

This tool takes visual study roadmaps (drawn as SVGs) and produces:

1. **Structured Markdown files** — the canonical data format, human-readable and version-controllable
2. **A tabbed web app** — each Markdown file gets its own tab, matching the SVG layout with clickable checkboxes, hover highlights, and a timeline

Checking a box in the browser writes back to the Markdown file. Markdown can also be edited by hand — the app re-parses it on every load. Add more study plans by dropping Markdown files in `shared-markdowns/` — each one becomes a new tab automatically.

## Data Flow

- **Read:** Markdown → TS parser → Roadmap data model → React renders the page
- **Write:** User clicks a checkbox → `toggleCheckbox()` rewrites the Markdown string → `POST /api/save` persists it back to the `.md` file

**Markdown is the single source of truth.** The SVG-to-Markdown parser (`scripts/svg_parser.py`) is a one-time extraction step. Run it once per SVG to produce a Markdown file, then the React app reads and writes that Markdown at runtime. To create a different study plan, draw a new SVG (or write the Markdown by hand) and drop the resulting `.md` in `shared-markdowns/` — the app discovers it automatically and shows it as a new tab.

### SVG to Markdown (one-time, Python)

The Python parser (`scripts/svg_parser.py`) reads the SVG and extracts:

- **Phases** — level headers (Level 1, 2, 3) with colors and titles
- **Study boxes** — topic name, subtopic breakdown, checkbox state, lane assignment (cloud/edge)
- **Feature panels** — project ideas grouped by category
- **Foundations** — prerequisite boxes (non-interactive)
- **Goal** — the capstone project description

It produces a Markdown file with this structure:

```markdown
# AI Study Roadmap

## Prerequisites — Strong Foundation Assumed
- **OOP & Design Patterns** — C++, SOLID, Gang of Four

## LEVEL 1 — Core AI Fundamentals
12/12/2026 - 01/30/2027

### [x] Topic: Python for AI
**Topics breakdown**
· Virtual envs (venv, pip, uv)
· NumPy, Pandas basics
**Timeline:** 12/12/2026 - 12/17/2026

#### CLOUD / ENTERPRISE        ← subsection triggers lane split in the UI
### [ ] Topic: Cloud LLM Services
...

#### EMBEDDED / EDGE
### [ ] Topic: Model Optimization
...

### FEATURES YOU CAN BUILD
[ ] Simple chatbot with OpenAI API
```

The `#### CLOUD / ENTERPRISE` and `#### EMBEDDED / EDGE` subsections within a phase signal the frontend to render a side-by-side split layout.

### Markdown to Data Model (TypeScript backend)

`src/backend/parser.ts` parses the Markdown into typed data structures:

- `Roadmap` → `Phase[]` → `StudyBox[]` + `cloudBoxes[]` + `edgeBoxes[]` + `FeaturePanel`
- `toggleCheckbox(md, id, checked)` — rewrites `[ ]` ↔ `[x]` and returns the updated Markdown string

### Data Model to UI (React frontend)

`src/frontend/` renders the roadmap using inline styles from a centralized theme:

- **Box** — common component with `role` prop (`study-box` | `project-box`), hover highlight, touch support
- **Phase** — renders study boxes in a grid; detects `cloudBoxes`/`edgeBoxes` and renders them in a two-column split with a dashed divider
- **FeaturePanel** — sticky sidebar listing project ideas with checkboxes
- **Timeline** — vertical line with date markers at phase boundaries
- **Foundation** — dashed prerequisite boxes (non-interactive)
- **GoalBox** — capstone project at the bottom

## Architecture

```
tools/
  shared-assets/
    AI-study-roadmap.svg              # Source SVGs (shared across tools)
  shared-markdowns/
    AI-study-roadmap.md               # Generated/hand-written Markdown files
    secure-boot-study-roadmap.md      # Each .md becomes a tab in the app
  study-tracking-tools/
    scripts/
      svg_parser.py                   # SVG → Markdown converter (one-time + batch)
    src/
      backend/
        models.ts                     # Data interfaces (Roadmap, Phase, StudyBox, etc.)
        parser.ts                     # Markdown → data model, toggleCheckbox()
        index.ts                      # Re-exports
      frontend/
        theme.ts                      # Colors, fonts, spacing, layout constants
        types.ts                      # Component prop types
        TabbedApp.tsx                 # Tab bar + file switching
        App.tsx                       # Single-roadmap renderer
        index.tsx                     # Entry point (fetches file list, mounts TabbedApp)
        components/
          Box.tsx Phase.tsx PhaseRow.tsx FeaturePanel.tsx
          Timeline.tsx Foundation.tsx GoalBox.tsx
          Arrow.tsx Checkbox.tsx
    env/
      paths.ts                        # Centralized path constants
    demo/
      server.py                       # Python HTTP server (multi-file API)
      index.html                      # HTML shell
      dist/                           # Built output (bundle.js)
    package.json
    tsconfig.json
```

## How to Run

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm

### Parse SVGs into Markdown (one-time)

```bash
cd tools/study-tracking-tools

# Parse a single SVG
python scripts/svg_parser.py ../shared-assets/AI-study-roadmap.svg ../shared-markdowns/AI-study-roadmap.md

# Parse all SVGs in shared-assets/ at once
npm run parse-all

# Parse the default SVG (edit DEFAULT_SVG / DEFAULT_MD in svg_parser.py to change)
npm run generate-md
```

The parser reads any SVG that follows the template structure and writes a `.md` file to `shared-markdowns/`. You only run this once per SVG — after that, the Markdown is the source of truth. You can also write Markdown by hand without an SVG.

### Run the app (all study plans as tabs)

```bash
npm install          # first time only
npm start            # build + serve
```

Opens at **http://localhost:8765**. Every `.md` file in `shared-markdowns/` appears as its own tab. Checkboxes persist back to each Markdown file.

```bash
# Or step by step
npm run build                          # build React bundle
python demo/server.py                  # start server (default port 8765)
python demo/server.py --port 9000      # custom port
python demo/server.py --no-open        # don't open browser
```

The server listens on `127.0.0.1` only.

### Run from the main app (same port)

With the main app running (`cd main-app/web && npm run dev`), open the desk tablet → **Apps** → **Study Tracker**. From there you can parse one SVG, parse all SVGs, or open the tracker in a new tab at **http://localhost:5173/tools/study-tracking-tools/**.

The main app reads this tool's [`tool.json`](tool.json) manifest (port, build/serve commands, health check, `parse-one` / `parse-all` actions). It builds and starts this server on demand and proxies it under `/tools/study-tracking-tools/`. That's why the page uses relative URLs (`api/list`, `bundle.js`): the same build works at `/` and under the prefix. Requirements: `docs/requirements-study-tracking-tools.md`, `docs/requirements-tools-shared.md`.

### API endpoints

| Method | Path                       | Description                                     |
|--------|----------------------------|-------------------------------------------------|
| GET    | `/`                        | Serves the React app                            |
| GET    | `/api/list`                | Lists all Markdown files as `{file, title}[]`   |
| GET    | `/api/markdown?file=X.md`  | Returns a specific Markdown as JSON             |
| GET    | `/api/svg?file=X.svg`      | Returns an SVG from shared-assets               |
| POST   | `/api/save`                | Saves Markdown (`{ "markdown": "...", "file": "X.md" }`) |
