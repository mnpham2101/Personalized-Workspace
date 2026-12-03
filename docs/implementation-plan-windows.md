# SyncLife — Implementation Plan: Windows Application

## Shared Milestones

All three platforms (Web, Windows, Android) share the same milestone schedule so that each milestone delivers a demoable, cross-platform feature set.

| Milestone | Theme | Key Deliverables |
|-----------|-------|-----------------|
| **M01** | Foundation & Hello World | Project setup, auth, basic UI shell, theme system, read markdown from local FS, display a note |
| **M02** | Core Data & Editing | Task/note CRUD, markdown editor, database read/write, local file management |
| **M03** | Sync & Notifications | GitHub sync (local git), notification parsing, Windows toast notifications |
| **M04** | Advanced UI & Views | Carousel, 3D stack, flippable cards, calendar view, animations |
| **M05** | Polish & Platform Integration | Freehand drawing, drag-and-drop, image management, system tray, auto-start |
| **M06** | Integration & Release | Third-party integrations, installer, final testing |

---

## M01 — Foundation & Hello World

### M01-P01: Project Scaffolding & Tauri Setup
- Initialize Tauri 2.0 project with React + TypeScript frontend.
- Configure Tauri: window settings, permissions, app metadata.
- Set up Tailwind CSS (shared config with Web project).
- Project structure: `/src-tauri` (Rust backend), `/src` (React frontend).
- Build pipeline: `tauri dev` for hot-reload, `tauri build` for production.

### M01-P02: Authentication & GitHub Integration
- GitHub OAuth flow via Tauri's HTTP plugin (open system browser for auth, capture redirect).
- Secure token storage in Windows Credential Manager (via Tauri keyring plugin).
- Session persistence across app restarts.
- User profile display in app header.

### M01-P03: Theme System & Base UI (Shared with Web)
- Import shared `theme.json` schema.
- Tailwind theme tokens driven by CSS custom properties (identical to Web).
- App shell: sidebar nav, header, content area — adapted for desktop (wider layout, resizable sidebar).
- Light/dark mode toggle (synced with Windows system theme preference via Tauri).
- Window chrome: custom title bar or native title bar (Tauri option).

### M01-P04: Local File System — Read Markdown
- Tauri FS plugin: read markdown files from user-configured directory.
- File watcher (notify crate in Rust): detect external edits to markdown files.
- Parse markdown files (unified/remark in JS, running in webview).
- Display a sample note card ("Hello World" demo).
- Directory picker dialog for user to select their data folder.

---

## M02 — Core Data & Editing

### M02-P01: Data Models & Local Storage
- Shared TypeScript types for Task, Note, Notification (identical to Web).
- Zustand stores for in-memory state.
- File-based storage: each task/note is a `.md` file in the local directory.
- Watch for external file changes → auto-reload into state.
- Write-back: state changes → update markdown file on disk.

### M02-P02: Markdown Editor (Shared with Web)
- TipTap editor (identical component to Web, running in Tauri webview).
- YAML frontmatter form editor.
- Save → write markdown file to local disk (Tauri FS commands from Rust backend).
- File rename/move when task title changes.

### M02-P03: Task Management Pages (Shared Components)
- Reuse React task list/detail components from Web.
- Adapt layout for desktop (wider content, denser information display).
- Task CRUD maps to file create/edit/delete on local FS.
- Task status transitions update YAML frontmatter in file.

### M02-P04: Memory Notes Pages (Shared Components)
- Reuse React note list/detail components from Web.
- Note types: vocabulary, concept, diary (filterable).
- Note CRUD maps to file operations.
- Vocabulary-specific flashcard view.

---

## M03 — Sync & Notifications

### M03-P01: Local Git Engine (Rust)
- Integrate `git2` (libgit2 bindings) in Tauri Rust backend.
- Git operations: `init`, `clone`, `add`, `commit`, `push`, `pull`, `status`, `diff`.
- Expose git commands as Tauri IPC commands callable from frontend.
- Configure remote (user's GitHub repo URL + OAuth token for auth).

### M03-P02: Sync Flow & Conflict Resolution
- **Sync on open**: On app launch + login, automatically `git pull` → update local files → reload state.
- **User-initiated sync**: User clicks "Sync" → `git add` changed files → `git commit` (auto-generated message, e.g., "Sync: updated 3 tasks, 2 notes") → `git push`.
- Sync UI: pull button, push button, sync status indicator.
- Conflict detection: show conflicting files, three-way diff viewer.
- Shallow clone (`--depth 1`) for initial setup to minimize download.
- Image sync options: full sync (default on desktop), or text-only with on-demand image fetch.

### M03-P03: Notification Parsing (Shared Engine)
- Shared JS notification parser (identical to Web) running in webview.
- Parse `Notify by [frequency]` tags from local markdown files.
- Auto-generate notifications from task deadlines and note schedules.
- Notification queue stored in local state.

### M03-P04: Windows Toast Notifications
- Tauri notification plugin for Windows toast notifications.
- Schedule notifications using Rust-side timer (tokio cron scheduler or Windows Task Scheduler API).
- Notification content: title, body, icon, click action (open app to source page).
- Frequency scheduling: morning/noon/evening/daily/event-based.
- System tray notification badge (unread count).
- **Lock screen**: investigate MSIX packaging for lock screen notification support; fallback to toast-only if packaging adds too much complexity.

---

## M04 — Advanced UI & Views

### M04-P01: Carousel & Card Views (Shared Components)
- Reuse React carousel component from Web (Framer Motion).
- Desktop optimization: larger cards, keyboard arrow navigation, mouse wheel scroll.
- Card component with consistent theming.

### M04-P02: 3D & Animation Views (Shared Components)
- Reuse 3D stack, flippable cards, page-turn from Web.
- CSS 3D transforms work identically in Tauri's webview (Chromium-based).
- Slide-in / fade-out transitions (Framer Motion).
- Performance should be excellent (desktop GPU + Chromium).

### M04-P03: Calendar View (Shared Component)
- Reuse calendar component from Web.
- Desktop enhancements: hover preview on dates, right-click context menu.
- Keyboard navigation (arrow keys to move between days).

### M04-P04: Kanban Board (Shared Component)
- Reuse Kanban component from Web.
- Desktop drag-and-drop (mouse-based, dnd-kit).
- Multi-select cards for batch operations.

---

## M05 — Polish & Platform Integration

### M05-P01: Drag-and-Drop & Component Management (Shared)
- Reuse drag-and-drop logic from Web.
- Desktop-specific: right-click context menus for delete/move/copy.
- Keyboard shortcuts for common actions (Ctrl+N new, Ctrl+D delete, etc.).

### M05-P02: Image Management (Desktop-Enhanced)
- Image upload: file picker or drag-and-drop from Windows Explorer.
- Images stored in local data directory alongside markdown.
- Image display inline in editor and in card views.
- Clipboard paste support (paste screenshot directly into editor).

### M05-P03: Freehand Drawing (Shared)
- Embed tldraw component (same as Web, runs in webview).
- Drawings saved as SVG/PNG in local data directory.
- Stylus/pen support (Windows Ink compatible via webview).

### M05-P04: System Tray & Auto-Start
- System tray icon with context menu (open app, sync now, quit).
- Minimize to tray (instead of closing).
- Auto-start on Windows login (Tauri autostart plugin).
- Background notification scheduling while minimized to tray.

### M05-P05: Offline Mode
- Fully offline by default (local files are primary storage).
- Sync only when user initiates or on configurable schedule.
- Offline indicator in UI (but app is always functional).

---

## M06 — Integration & Release

### M06-P01: Third-Party Calendar Sync (Future)
- Google Calendar OAuth + API integration (via Tauri HTTP plugin).
- Microsoft 365 Calendar + Graph API.
- Two-way sync with local task calendar.

### M06-P02: Third-Party Notes Sync (Future)
- Notion API integration.
- Microsoft OneNote via Graph API.
- Format conversion between markdown and external formats.

### M06-P03: Installer & Distribution
- Tauri bundler: generate NSIS installer (.exe) and MSI.
- Code signing (optional, requires certificate).
- Auto-update mechanism (Tauri updater plugin, self-hosted or GitHub Releases).
- Windows Store submission (optional, requires MSIX packaging).

### M06-P04: Testing & Release
- Unit tests: Rust backend (cargo test), React frontend (Vitest).
- Integration tests: Tauri E2E with WebDriver.
- Performance profiling (startup time, memory usage, file I/O).
- Beta distribution and feedback collection.
- Final release build and deployment.
