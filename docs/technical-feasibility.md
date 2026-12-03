# SyncLife — Technical Feasibility Study

## 1. Tech Stack per Platform

### 1.1 Web Application (Local Python Server + React SPA)

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Server | **Python (Flask or FastAPI)** | Local server for file I/O, git operations, API for the SPA |
| Frontend | **React 18+ (Vite SPA)** | Component model, shared with Windows (Tauri) |
| Language | **TypeScript (frontend) + Python (backend)** | Type safety in UI; Python for local server logic |
| Styling | **Tailwind CSS + CSS Modules** | Utility-first, theme tokens, 3D transforms supported |
| State | **Zustand** | Lightweight client-side state |
| Markdown | **unified / remark / rehype (JS, frontend)** | Full markdown + YAML frontmatter parsing in browser |
| Markdown (server) | **python-markdown + python-frontmatter** | Server-side parsing for API responses |
| Editor | **TipTap (ProseMirror)** | Rich text + markdown, extensible, image embeds |
| Drawing | **Excalidraw or tldraw (embedded)** | Freehand canvas, exportable |
| Animations | **Framer Motion** | Flip, slide, fade, 3D transforms, drag-and-drop |
| Drag & Drop | **dnd-kit** | Accessible, performant, framework-agnostic core |
| Calendar | **Custom + date-fns** | Calendar grid view, lightweight |
| Notifications | **Browser Notification API** | Local notifications while server + browser are running |
| Auth | **GitHub OAuth (via Python server)** | Token stored locally; used for git push auth |
| Git | **GitPython** or **subprocess (git CLI)** | Local git clone, pull, commit, push |
| Hosting | **Local only** | User runs `python server.py` — no cloud hosting |

### 1.2 Windows Application

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | **Tauri 2.0** | Rust backend, web frontend, small binary, native OS access |
| Frontend | **React + TypeScript** (shared with Web) | Code reuse for UI components |
| Styling | **Tailwind CSS** (shared) | Same theme system as Web |
| Backend | **Rust (Tauri core)** | File system, git operations, OS notifications |
| Markdown | **unified / remark** (shared JS) | Same parser as Web |
| Editor | **TipTap** (shared) | Same editor as Web |
| Drawing | **tldraw** (shared) | Same canvas as Web |
| Animations | **Framer Motion** (shared) | Same animation library |
| Notifications | **Windows Toast Notifications (via Tauri plugin)** | Native Windows notifications, lock screen support |
| System Tray | **Tauri system tray API** | Background presence, quick actions |
| Git | **git2 (libgit2 Rust bindings)** | Local git operations without CLI dependency |
| File System | **Tauri FS API** | Sandboxed local file access |
| Auto-start | **Tauri autostart plugin** | Launch on Windows login |
| Installer | **Tauri bundler (NSIS/WiX)** | .msi or .exe installer |

### 1.3 Android Application

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | **Kotlin + Jetpack Compose** | Modern Android-native UI, Material Design 3 |
| Language | **Kotlin** | Official Android language, coroutines for async |
| UI | **Jetpack Compose + Material 3** | Declarative, animation APIs, theming |
| Markdown | **commonmark-java + custom parser** | YAML frontmatter + notification tag parsing |
| Editor | **Custom Compose text editor** or **Markwon** | Markdown rendering + editing in-app |
| Drawing | **Compose Canvas API** | Native freehand drawing |
| Animations | **Compose Animation APIs** | Flip, slide, fade, 3D via `graphicsLayer` |
| Drag & Drop | **Compose DnD + LazyList** | Reorderable lists and grids |
| Calendar | **Custom Compose calendar** | Calendar grid, date selection |
| Notifications | **Android NotificationManager + WorkManager** | System notifications, scheduled delivery |
| Background | **WorkManager** | Periodic sync and notification scheduling |
| Git | **JGit (Eclipse)** | Pure Java git operations on Android |
| File System | **Android Storage Access Framework** | Local markdown/image storage |
| Auth | **AppAuth (OAuth 2.0)** | GitHub OAuth on Android |
| Networking | **Ktor Client** or **Retrofit** | GitHub API calls, image fetching |

### 1.4 Shared / Cross-Platform

No remote server exists. All applications run locally and sync directly with GitHub.

| Concern | Solution |
|---------|---------|
| App architecture | Main app orchestrator hosts focused tools (study tracker, calendar, etc.) |
| Tool data | Each tool reads/writes markdown from `tools/shared-markdowns/` |
| Standalone tools | On web, each tool runs independently (own Python server + React bundle) for fast dev/testing |
| Data storage | GitHub repo (user's own), `database` branch |
| Sync protocol | Git push/pull — all platforms use local git |
| Data format | Shared markdown schema with YAML frontmatter |
| Theme format | Shared `theme.json` (colors, fonts, sizes) |
| Notification tags | Shared `Notify by [frequency]` syntax, parsed locally on each platform |

**Working implementation**: `tools/study-tracking-tools/` — interactive study roadmap tracker (Python + TypeScript + React). Validates the markdown-first, standalone-web-tool architecture. Future tools follow the same pattern.

---

## 2. Feasibility Matrix — Requirements vs. Platforms

Legend: **Y** = Fully feasible, **P** = Partially feasible (workaround needed), **N** = Not feasible

| Req ID | Requirement | Web | Windows | Android | Gaps / Notes |
|--------|-------------|-----|---------|---------|-------------|
| **FR-01.1** | Login/logout | Y | Y | Y | — |
| **FR-01.2** | Session persistence | Y | Y | Y | — |
| **FR-01.3** | GitHub OAuth | Y | Y | Y | — |
| **FR-02.1** | Sync on login | Y | Y | Y | — |
| **FR-02.1** | Path A: direct markdown edit + git push | Y | Y | P | Web: user edits local files; Windows: full git; Android: JGit works but less natural for direct editing |
| **FR-02.2** | Path B: in-app edit → auto commit/push | Y | Y | Y | All platforms: local git commit + push |
| **FR-02.3** | Sync on open (pull from GitHub) | Y | Y | Y | All platforms: local git pull |
| **FR-02.5** | Conflict detection | Y | Y | Y | All platforms: full git merge (all use local git) |
| **FR-02.6** | Incremental sync | Y | Y | Y | — |
| **FR-02.7** | Image sync options (full/text-only/lazy) | Y | Y | Y | — |
| **FR-03.1** | Native notifications | P | Y | Y | **Gap**: Web uses browser Notification API (requires permission, only while server + tab active). Windows and Android have full native support |
| **FR-03.2** | Notification content types | Y | Y | Y | — |
| **FR-03.3** | Frequency control | Y | Y | Y | — |
| **FR-03.4** | Click-to-edit notifications | Y | Y | Y | — |
| **FR-03.5** | Markdown `Notify by` parsing | Y | Y | Y | Shared parser logic |
| **FR-03.6** | Notification templates | Y | Y | Y | — |
| **FR-03.7** | Auto-parse from tasks/notes | Y | Y | Y | — |
| **FR-04.1–4.5** | Task CRUD + fields | Y | Y | Y | — |
| **FR-05.1–5.4** | Notes CRUD + images | Y | Y | Y | — |
| **FR-06.1–6.2** | Calendar view | Y | Y | Y | — |
| **FR-07.1** | Carousel view | Y | Y | Y | — |
| **FR-07.2** | Tilted 3D stack | Y | Y | P | **Gap**: Android Compose `graphicsLayer` supports 3D rotation but performance on low-end devices may degrade; Web/Windows CSS 3D is robust |
| **FR-07.3** | Flippable cards | Y | Y | Y | — |
| **FR-07.4** | Calendar grid | Y | Y | Y | — |
| **FR-07.5** | Animations (flip, slide, fade) | Y | Y | Y | — |
| **FR-07.6** | Drag and drop | Y | Y | Y | — |
| **FR-07.7** | Delete/add components | Y | Y | Y | — |
| **FR-07.8** | Rich text editing | Y | Y | P | **Gap**: Android rich text editors are less mature than Web-based (TipTap); custom Compose editor needed |
| **FR-07.9** | Image upload/display | Y | Y | Y | — |
| **FR-07.10** | Freehand drawing | Y | Y | Y | Web: tldraw/Excalidraw; Windows: shared; Android: Compose Canvas |
| **FE-05.1–5.4** | Theme sync | Y | Y | Y | Shared `theme.json` format |
| **BE-03.3** | Notification delivery (local) | P | Y | Y | **Gap**: Web limited to browser Notification API while local Python server + tab are running. Windows/Android schedule and deliver entirely locally |
| **PL-02.3** | Windows lock screen notif. | N/A | P | N/A | **Gap**: Windows lock screen notifications require UWP/MSIX packaging; Tauri can do toast but lock screen is limited |
| **PL-02.5** | Auto-start on login | N/A | Y | N/A | Tauri autostart plugin |
| **PL-03.3** | Background service | N/A | N/A | Y | WorkManager handles this |
| **FR-08.1–8.5** | Third-party integrations | Y | Y | P | **Gap**: Android OAuth for Google/Microsoft is feasible but more complex; Notion API is REST-based and equal across platforms |

---

## 3. Cross-Platform Limitations (No Blocking Gaps)

There are **no blocking gaps** between platforms. All core features — edit, sync, notify, display — work on all three. The differences below are platform-specific limitations, not missing functionality. During development, design each feature to its platform's strength and degrade gracefully where noted.

### Summary Table

| Area | Web (Python + React) | Windows (Tauri) | Android (Kotlin) |
|------|---------------------|-----------------|-------------------|
| **Notifications** | Browser Notification API — only while server running + tab open | Windows Toast — works with app minimized to tray | Full system — works with app closed, lock/home screen |
| **Rich text editor** | TipTap — excellent | TipTap (shared) — excellent | Custom Compose or WebView TipTap — less mature natively |
| **3D transforms** | CSS 3D — full | CSS 3D (shared) — full | Compose `graphicsLayer` — approximate, may degrade on low-end devices |
| **Lock screen notif.** | N/A | Requires MSIX packaging — extra build step | Built-in |
| **Direct .md editing (Path A)** | Natural — files are local | Natural — files are local | Less natural on mobile — possible but awkward UX |
| **Git operations** | GitPython / git CLI — full, but requires git installed | git2 (bundled) — full, self-contained | JGit — full, but higher memory on large repos |
| **File system** | Full (Python server) | Full (Tauri FS) | Full (scoped storage on Android 11+) |
| **Install prerequisite** | Python 3.10+ and git CLI | None — self-contained installer | None — Play Store install |

### Limitation Details

#### L1: Web Notification Reliability
**What**: Browser Notification API only fires while the Python server is running and the browser tab is open/active. No lock screen, no background delivery.
**Impact**: Low — Web app targets technical users who typically have the browser open. Not the primary notification platform.
**During development**: Implement notification scheduling in the Python server (APScheduler). Push events to browser via SSE/WebSocket. Document the limitation clearly in the UI (e.g., "Notifications active while this tab is open").

#### L2: Android Rich Text Editor Maturity
**What**: Jetpack Compose lacks a mature TipTap-equivalent rich text editor. Native Compose text editing is basic compared to ProseMirror-based editors on Web/Windows.
**Impact**: Low — the core editing experience works; advanced formatting may feel less polished.
**During development**: Start with native Compose editor for simple formatting (bold, italic, headers, lists). If feature parity is needed, embed TipTap in a WebView for the editor component only. This trades some native feel for full functionality.

#### L3: Android 3D Transforms
**What**: Compose `graphicsLayer { rotationY, cameraDistance }` supports 3D rotation but lacks the full flexibility of CSS `perspective()` + `translateZ()` stacking. Performance may degrade on low-end devices.
**Impact**: Low — visual polish difference, not functional.
**During development**: Design the 3D stack view with a graceful fallback. If full 3D is too heavy, use a flat stack with shadow + offset to create perceived depth. Test on low-end devices early (M04 phase).

#### L4: Windows Lock Screen Notifications
**What**: Tauri delivers Windows Toast notifications reliably, but showing notifications on the Windows lock screen requires MSIX/UWP packaging — an extra build and signing step.
**Impact**: Low — toast notifications cover the primary use case. Lock screen is a polish item.
**During development**: Ship with toast-only in early milestones. Add MSIX packaging in M06 if lock screen notifications are desired.

#### L5: Web Requires Technical Setup
**What**: The Web app requires Python 3.10+ and git CLI installed. Users must run `python server.py` to start the application.
**Impact**: By design — the Web app is recommended for technical users. Windows and Android are install-and-go for general users.
**During development**: Provide a clear install guide and a single-command launcher. Consider PyInstaller bundling in M06 to reduce prerequisites.

---

## 4. Shared Components Feasibility

The following can be developed once and reused across Web and Windows (Tauri uses a webview):

| Component | Shared Between | Technology |
|-----------|---------------|------------|
| Markdown parser | Web + Windows | unified/remark (JS) |
| Theme engine | Web + Windows | Tailwind config + CSS variables |
| UI components (cards, carousel, calendar) | Web + Windows | React + Framer Motion |
| Rich text editor | Web + Windows | TipTap |
| Drawing canvas | Web + Windows | tldraw |
| Notification tag parser | All (JS + Kotlin port) | Custom parser (JS → Kotlin translation) |
| `theme.json` schema | All | JSON schema |
| Data models (TypeScript types) | Web + Windows | TypeScript interfaces |

Android requires native re-implementation of UI components in Jetpack Compose, but shares the same data models (translated to Kotlin data classes) and the same `theme.json` format.

---

## 5. Local Storage Size Estimates

### Markdown Only (Text)

| Content Type | Avg Size | Moderate User (1 yr) | Heavy User (3 yr) |
|-------------|----------|---------------------|-------------------|
| Tasks (frontmatter + body) | 1–3 KB | 200 files = **0.4 MB** | 1,000 files = **2 MB** |
| Vocabulary notes | 0.5–1 KB | 500 files = **0.4 MB** | 5,000 files = **4 MB** |
| Concept/diary notes | 2–10 KB | 300 files = **1.5 MB** | 1,500 files = **10 MB** |
| Notification configs | 0.5–2 KB | 50 files = **0.05 MB** | 200 files = **0.3 MB** |
| Theme + settings | 5–20 KB | **0.02 MB** | **0.02 MB** |
| **Text total** | | **~2.4 MB** | **~16 MB** |

**Verdict**: Negligible. Downloads in under 5 seconds on any connection. Fits on any device.

### With Images

| Usage Level | Avg Image | Count | Total |
|------------|-----------|-------|-------|
| Light (diagrams, screenshots) | 200 KB | 50 | **10 MB** |
| Moderate (photos, annotations) | 500 KB | 200 | **100 MB** |
| Heavy (high-res, scanned docs) | 1.5 MB | 500 | **750 MB** |

**Verdict**: Images dominate. Recommended sync strategies:
- **Text-only sync** (default for mobile): ~2–16 MB. Fetch images on-demand.
- **Full sync** (desktop default): 10–100 MB for moderate users. Acceptable.
- **Hybrid**: Sync all markdown + thumbnails; lazy-load full-resolution images.

### Git Overhead

| Scenario | `.git` size | Shallow clone |
|---------|------------|---------------|
| 500 files, 50 commits | 5–15 MB | ~same as working tree |
| 2,000 files, 200 commits | 30–80 MB | ~same as working tree |

**Recommendation**: Use shallow clone (`--depth 1`) for initial sync to skip history. All platforms use local git, so `.git` overhead applies equally.

---

## 6. Free Tier Viability

| Service | Free Tier Limits | Sufficient? |
|---------|-----------------|-------------|
| **GitHub** | Unlimited repos, 5,000 API req/hr (authenticated), 500 MB LFS, 1 GB repo soft limit | Y — markdown repos stay well under limits |

**Conclusion**: The entire system depends only on GitHub's free tier for remote storage. No other services are required. All parsing, notifications, and database manipulation run locally on the user's machine.
