# SyncLife — Architecture Analysis

## Architecture: Orchestrator + Tools, Fully Local

The system is built around a **main app (orchestrator)** that hosts focused **tools** — each tool is a self-contained module for a specific function (study tracking, calendar, task board, etc.). All tools read and write markdown files as their single source of truth. The main app provides navigation, theming, sync, and notifications; tools handle their own parsing, rendering, and data manipulation.

All three platform applications (Android, Windows, Web) run entirely on the user's local machine. GitHub is used purely as remote database storage — syncing changes from different devices via merged commits on a `database` branch.

**Standalone web tools**: On the web platform, each tool can run independently (own Python server, own React bundle) without the main app. This enables the fastest development and testing cycle — build and use a tool immediately, then integrate it into the orchestrator later. On Windows and Android, tools are embedded within the main app.

An earlier design (Option A) considered using a Vercel server as an intermediary API between clients and GitHub. This was removed: it added unnecessary infrastructure, latency, cost limits, and a point of failure. Since every client can clone, read, and push markdown locally, no server is needed.

```
┌──────────────────────────────────────────────────────────┐
│                   Main App (Orchestrator)                  │
│  Navigation · Theming · Sync · Notifications              │
│                                                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐     │
│  │ Study Tracker │ │  Calendar    │ │  Task Board  │ …   │
│  │  ✅ Built     │ │  (Planned)   │ │  (Planned)   │     │
│  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘     │
│         └────────────────┼────────────────┘              │
│                   tools/shared-markdowns/*.md             │
└──────────────────────────┬───────────────────────────────┘
                           │
  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐
  │  Android App  │  │  Windows App  │  │   Web App     │
  │  (Kotlin)     │  │  (Tauri)      │  │  (Python +    │
  │               │  │               │  │   React SPA)  │
  │  JGit         │  │  git2 (Rust)  │  │  GitPython /  │
  │  (local git)  │  │  (local git)  │  │  subprocess   │
  └───────┬───────┘  └───────┬───────┘  └───────┬───────┘
          │                  │                   │
          │   All parsing, notifications,        │
          │   database manipulation: LOCAL       │
          │                  │                   │
          └──────────┬───────┴───────────────────┘
                     │  git push / pull
                     │  (merged commits on "database" branch)
            ┌────────▼────────┐
            │  GitHub Repo     │
            │  (User's Data)   │
            │                  │
            │  Pure storage —  │
            │  no server, no   │
            │  build, no API   │
            └─────────────────┘
```

### Web standalone mode (tool development)

```
  Tool runs alone — no main app needed:

  python demo/server.py          ← tool's own server
       │
       ├── serves React SPA (tool's own bundle)
       ├── GET /api/list          ← lists available markdowns
       ├── GET /api/markdown      ← reads from shared-markdowns/
       └── POST /api/save         ← writes back to shared-markdowns/
```

---

## Data Flow — Two User Paths

### Path A: Direct Markdown Edit (Technical Users)
```
User edits .md files in any editor (VS Code, Obsidian, etc.)
  → git commit → git push (manual CLI)
    → GitHub receives push on "database" branch
      → Other clients pull on next open/sync
```

### Path B: In-App Edit (Preferred for Non-Technical Users)
```
User edits content in app UI (tasks, notes, calendar)
  → App saves changes to local .md files automatically
    → User clicks "Sync"
      → App runs: git add → git commit → git push (invisible to user)
        → GitHub receives push on "database" branch
          → Other clients pull on next open/sync
```

### Sync on Open
```
User opens any app and logs in
  → App runs: git pull (or clone if first time)
    → Local .md files updated with latest from GitHub
      → App parses markdown → populates UI
        → App schedules notifications from parsed data
```

---

## Storage Size Estimates

### Markdown Only (Text)

| Content Type | Avg Size | Moderate User (1 yr) | Heavy User (3 yr) |
|-------------|----------|---------------------|-------------------|
| Tasks (frontmatter + body) | 1–3 KB | 200 files = **0.4 MB** | 1,000 files = **2 MB** |
| Vocabulary notes | 0.5–1 KB | 500 files = **0.4 MB** | 5,000 files = **4 MB** |
| Concept/diary notes | 2–10 KB | 300 files = **1.5 MB** | 1,500 files = **10 MB** |
| Notification configs | 0.5–2 KB | 50 files = **0.05 MB** | 200 files = **0.3 MB** |
| Theme + settings | 5–20 KB | **0.02 MB** | **0.02 MB** |
| **Text total** | | **~2.4 MB** | **~16 MB** |

**Verdict**: Negligible. Downloads in seconds on any connection.

### With Images

| Usage Level | Avg Image | Count | Total |
|------------|-----------|-------|-------|
| Light (diagrams, screenshots) | 200 KB | 50 | **10 MB** |
| Moderate (photos, annotations) | 500 KB | 200 | **100 MB** |
| Heavy (high-res, scanned docs) | 1.5 MB | 500 | **750 MB** |

**Verdict**: Images dominate. Recommended sync strategies per platform:
- **Android** (default: text-only): ~2–16 MB download, lazy-load images on demand.
- **Windows/Web** (default: full sync): 10–100 MB for moderate users. Acceptable on desktop.
- **All platforms**: User can toggle between full sync and text-only in settings.

### Git Overhead

| Scenario | `.git` size | Shallow clone (`--depth 1`) |
|---------|------------|---------------------------|
| 500 files, 50 commits | 5–15 MB | ~same as working tree only |
| 2,000 files, 200 commits | 30–80 MB | ~same as working tree only |

**Recommendation**: Use shallow clone for initial sync. All platforms use real git, so this is straightforward.

---

## Why Not Vercel (Option A — Removed)

The original plan placed a Vercel server between clients and GitHub. This was removed because:

| Concern | With Vercel (Removed) | Without Vercel (Current) |
|---------|----------------------|-------------------------|
| Data flow | Client → Vercel → GitHub (double hop) | Client → GitHub (direct) |
| Parsing | Redundant: server + client both parse | Single: client parses locally |
| Failure modes | GitHub down OR Vercel down | Only GitHub down |
| Cost | Vercel free tier limits (bandwidth, cron, serverless hours) | GitHub free tier only |
| Complexity | Server code + client code + deployment | Client code only |
| Notifications | Server-side scheduling | Local scheduling (more reliable for native apps) |
| Web app | Hosted on Vercel | Runs locally via Python server |
| Offline | Requires server for initial data | Fully offline after first clone |

The only trade-off: the Web app now requires the user to run a local Python server instead of visiting a hosted URL. This is acceptable because the Web app is recommended for technical users. Non-technical users are better served by the Windows or Android apps.

Notes: Vercel option is documented for possibility of having a demo for CV purpose.
---

## Free Tier Viability

| Service | Free Tier Limits | Sufficient? |
|---------|-----------------|-------------|
| **GitHub** | Unlimited repos, 5,000 API req/hr, 500 MB LFS, 1 GB repo soft limit | Y |

That's it. The entire system runs on GitHub's free tier alone. No other paid or free-tier services are required.

Optional future additions (if ever needed):
- **GitHub Actions** (2,000 min/month free) — could automate database validation on push.
- **Firebase FCM** (unlimited free) — if a future server-push notification feature is desired.
