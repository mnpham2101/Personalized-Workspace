# SyncLife — Implementation Plan: Android Application

## Shared Milestones

All three platforms (Web, Windows, Android) share the same milestone schedule so that each milestone delivers a demoable, cross-platform feature set.

| Milestone | Theme | Key Deliverables |
|-----------|-------|-----------------|
| **M01** | Foundation & Hello World | Project setup, auth, basic UI shell, theme system, read markdown from local storage, display a note |
| **M02** | Core Data & Editing | Task/note CRUD, markdown editor, database read/write, local file management |
| **M03** | Sync & Notifications | GitHub sync, notification parsing, Android system notifications |
| **M04** | Advanced UI & Views | Carousel, 3D stack, flippable cards, calendar view, animations |
| **M05** | Polish & Platform Integration | Freehand drawing, drag-and-drop, image handling, background services |
| **M06** | Integration & Release | Third-party integrations, Play Store release, final testing |

---

## M01 — Foundation & Hello World

### M01-P01: Project Scaffolding
- Initialize Android project with Kotlin, Jetpack Compose, Material Design 3.
- Configure Gradle (Kotlin DSL), version catalog, module structure.
- Set up project structure:
  - `:app` — main application module.
  - `:core:data` — data models, repositories.
  - `:core:markdown` — markdown parsing.
  - `:core:sync` — git/sync operations.
  - `:core:notification` — notification engine.
  - `:feature:tasks`, `:feature:notes`, `:feature:calendar`, `:feature:settings`.
- CI: GitHub Actions for build + lint + unit tests.

### M01-P02: Authentication
- GitHub OAuth using AppAuth library (open Chrome Custom Tab for auth flow).
- Token storage in Android EncryptedSharedPreferences.
- Session persistence across app restarts.
- Login/logout UI with Jetpack Compose.

### M01-P03: Theme System & Base UI
- Implement shared `theme.json` parser in Kotlin.
- Map `theme.json` values to Compose `MaterialTheme` (color scheme, typography).
- Dynamic theming: load theme at startup, apply across all screens.
- Light/dark mode (follow system setting or user override).
- App shell: bottom navigation bar (Tasks, Notes, Calendar, Settings) + top app bar.
- Compose Navigation setup for screen routing.

### M01-P04: Local Storage — Read Markdown
- Define local data directory (app-private storage or user-selected via SAF).
- Read markdown files from local directory.
- Markdown parser: `commonmark-java` for body, custom YAML frontmatter parser (or `snakeyaml`).
- Display a sample note as a Material 3 card ("Hello World" demo).
- Handle permissions: `MANAGE_EXTERNAL_STORAGE` or scoped storage with SAF.

---

## M02 — Core Data & Editing

### M02-P01: Data Models & Repository Layer
- Kotlin data classes for Task, Note, Notification (mirroring shared schema).
- Repository pattern: `TaskRepository`, `NoteRepository`, `NotificationRepository`.
- Room database as local cache/index (file metadata, search index) alongside raw markdown files.
- File ↔ data class serialization (parse markdown → data class, serialize data class → markdown).

### M02-P02: Markdown Editor
- Compose-based text editor with basic formatting toolbar (bold, italic, headers, lists).
- Markdown preview mode (render markdown to annotated string using Markwon library).
- YAML frontmatter editor: structured form fields above the markdown body.
- Auto-save with debounce (write to local file after 2s of no changes).
- Alternative: embedded WebView with TipTap for feature parity (at cost of native feel).

### M02-P03: Task Management Screens
- Task list screen: `LazyColumn` with sortable/filterable items.
- Task detail screen: all fields (title, timeline, milestones, goals, phases, status).
- Task create/edit screen: Compose forms mapped to YAML frontmatter.
- Task status chip with dropdown for transitions.
- Swipe actions on list items (swipe to complete, swipe to delete with undo).

### M02-P04: Memory Notes Screens
- Notes list screen with type filter chips (vocabulary, concept, diary, all).
- Note detail screen with rendered markdown.
- Note create/edit screen.
- Vocabulary card view: word on front, meaning on back (foundation for flip animation later).
- Diary entries: date picker + free-form editor.

---

## M03 — Sync & Notifications

### M03-P01: Git Engine (JGit)
- Integrate JGit library for local git operations.
- Operations: clone, pull, add, commit, push, status, diff.
- Configure remote with user's GitHub repo URL and OAuth token.
- Run git operations on background thread (Kotlin Coroutines + Dispatchers.IO).
- Progress reporting for clone/push/pull (percentage callback).

### M03-P02: Sync Flow & UI
- **Sync on open**: On app launch + login, automatically `git pull` → update local files → reparse → update Room cache → refresh UI.
- **User-initiated sync**: User taps "Sync" or pull-to-refresh → `git add` → `git commit` (auto message, e.g., "Sync: updated 3 tasks, 2 notes") → `git push`.
- Sync screen / pull-to-refresh trigger on main screens.
- Conflict detection: show list of conflicting files with diff.
- Manual conflict resolution (pick local/remote/merge).
- Sync status indicator in top app bar.
- Shallow clone (`--depth 1`) for initial setup to minimize download.
- Image sync options: text-only by default (lazy-load images on-demand), full sync toggle in settings.

### M03-P03: Notification Parsing Engine
- Port notification parser to Kotlin (parse `Notify by [frequency]` tags).
- Extract notification content from task deadlines and status changes.
- Extract notification content from note learning schedules.
- Build notification schedule (list of pending notifications with timestamps).

### M03-P04: Android System Notifications
- Notification channels: create channels per category (tasks, learning, calendar, general).
- Build notifications using `NotificationCompat.Builder`.
- Notification content: title, text, large icon, tap action (deep link to source screen).
- Schedule notifications using **WorkManager** (periodic) and **AlarmManager** (exact time).
- Morning/noon/evening scheduling: calculate next trigger time, enqueue.
- Lock screen and home screen notification display (standard Android behavior).
- Notification actions: "Mark Done", "Snooze", "Open".
- Respect Do Not Disturb settings.

### M03-P05: Background Sync Service
- WorkManager periodic task: sync data every N hours (user-configurable).
- WorkManager constraint: require network for sync, allow notification scheduling offline.
- Battery optimization: use `setExpedited` only for user-initiated sync.
- Boot receiver: re-schedule notifications after device restart.

---

## M04 — Advanced UI & Views

### M04-P01: Carousel & Card Views
- Horizontal pager (`HorizontalPager` from Compose Foundation).
- Card component: `Card` with elevation, theming, content slots.
- Snap-to-card scrolling, page indicators (dots).
- Swipe gestures for navigation.

### M04-P02: 3D & Animation Views
- Tilted 3D stack: `graphicsLayer { rotationX, rotationY, translationZ }` on stacked cards.
  - Compose supports 3D rotation but not full CSS-style `perspective()` — approximate with `cameraDistance` and manual offset math.
  - Fallback: stacked cards with shadow + offset for perceived depth.
- Flippable card: `AnimatedContent` or manual `graphicsLayer { rotationY }` animation.
  - Animate from 0° to 180° on Y-axis; swap content at 90° midpoint.
- Page-turn animation: custom `Modifier` with `drawBehind` and path clipping.
- Slide-in: `AnimatedVisibility` with `slideInHorizontally` / `slideOutHorizontally`.
- Fade-out: `AnimatedVisibility` with `fadeIn` / `fadeOut`.

### M04-P03: Calendar View
- Custom Compose calendar grid (month view).
- `LazyVerticalGrid` for days, task/event indicators as colored dots.
- Week and day views with time slots.
- Tap on date → filter tasks/notes.
- Long-press on empty slot → create new task/event.

### M04-P04: Kanban Board
- Horizontal `LazyRow` of columns, each column a vertical `LazyColumn`.
- Drag-and-drop: Compose `detectDragGestures` + `Modifier.offset` for card movement.
- Drop zones with visual feedback (highlight target column).
- Reorder within column via long-press drag.

---

## M05 — Polish & Platform Integration

### M05-P01: Drag-and-Drop & Component Management
- Long-press drag to reorder items in any list/grid.
- Swipe-to-delete with undo snackbar.
- Floating action button for adding new items (context-sensitive: task on tasks screen, note on notes screen).
- Multi-select mode: long-press to enter, tap to toggle, batch delete/move.

### M05-P02: Image Handling
- Image picker: system media picker or camera capture.
- Image stored in app's local data directory alongside markdown.
- Image display: `AsyncImage` (Coil) in note/task detail views.
- Image compression before storage (resize to max 1920px, JPEG quality 85%).
- Image embed in markdown as `![alt](relative-path.jpg)`.

### M05-P03: Freehand Drawing
- Custom Compose `Canvas` drawing surface.
- Touch/stylus input: collect `Path` data from pointer events.
- Stroke properties: color, width, opacity.
- Undo/redo stack.
- Export drawing as PNG, save alongside markdown.
- Load and re-edit existing drawings.

### M05-P04: Widget & Quick Actions
- Android home screen widget: show today's tasks or next notification.
- App shortcut (long-press app icon): "New Task", "New Note", "Sync Now".
- Share intent receiver: share text/images from other apps → create new note.

### M05-P05: Battery & Performance Optimization
- Profile startup time — target < 2 seconds to interactive.
- Lazy loading: parse markdown files on-demand, not all at startup.
- Image memory management: Coil disk cache, placeholder while loading.
- WorkManager constraints: avoid unnecessary background work on low battery.
- ProGuard/R8 minification for release builds.

---

## M06 — Integration & Release

### M06-P01: Third-Party Calendar Sync (Future)
- Google Calendar: use Google Sign-In + Calendar API.
- Microsoft 365: use MSAL (Microsoft Auth Library for Android) + Graph API.
- Two-way sync with configurable calendars.

### M06-P02: Third-Party Notes Sync (Future)
- Notion: REST API + OAuth.
- OneNote: Microsoft Graph API.
- Import/export between markdown format and external formats.

### M06-P03: Testing
- Unit tests: JUnit 5 + MockK for repositories, parsers, viewmodels.
- UI tests: Compose UI testing framework (`createComposeRule`).
- Integration tests: JGit operations against test repo.
- End-to-end: Maestro or UIAutomator for critical flows.
- Performance: Android Benchmark library for startup and scroll metrics.

### M06-P04: Release & Distribution
- Signed release build (keystore).
- Google Play Store listing: screenshots, description, privacy policy.
- App Bundle (.aab) for Play Store, APK for sideload.
- In-app update (Play Core library) for seamless updates.
- Crashlytics (Firebase) for crash reporting.
- Beta track distribution via Play Store internal testing.
