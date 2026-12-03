# Main App (Web) — Front-End Plan & Tasks

Scope: requirements **MA-FE-01 … MA-FE-06** in [requirements.md](requirements.md#3a-front-end-requirements-for-the-main-app).
Location: `main-app/web`. Front end only: tool views are placeholders, no calls to real tools.

**Status (2026-12-03): all phases done.** typecheck, lint, 101 unit/component tests, build and 9 Playwright e2e tests (Edge) pass.
Phase 3A ran as four parallel workers, one per tool view, alongside 3B.
This plan is final for the main-app front end; follow-up work (vocabulary card, real data in the tablet/notebook/calendar views, dock tiles opening tools) is tracked in [implementation-plan-web.md](implementation-plan-web.md) M02-P05 onward.

Legend: **[P]** = can run in parallel with the other [P] tasks of the same group. Tasks without [P] are sequential. `→` marks a dependency.

---

## Phase 1 — Library installs & environment

Group 1A — Project scaffold (sequential, everything else depends on it)

| # | Task | Output |
|---|------|--------|
| 1A.1 | [x] Create `package.json` (scripts: `dev`, `build`, `preview`, `typecheck`, `lint`, `test`, `test:e2e`) | `package.json` |
| 1A.2 | [x] Install runtime: `react`, `react-dom` (18) | `node_modules` |
| 1A.3 | [x] Install dev: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react*`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `@playwright/test`, `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks` | lockfile |

Group 1B — Configuration (→ 1A; tasks are independent)

| # | Task | Output |
|---|------|--------|
| 1B.1 [P] | [x] Strict `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `verbatimModuleSyntax`), path alias `@/*` | `tsconfig*.json` |
| 1B.2 [P] | [x] `vite.config.ts` + Vitest config (jsdom, setup file, CSS modules) | `vite.config.ts`, `src/test/setup.ts` |
| 1B.3 [P] | [x] Playwright config using installed Edge (`channel: 'msedge'`), web server = `vite preview` | `playwright.config.ts` |
| 1B.4 [P] | [x] ESLint flat config (typescript-eslint strict, react-hooks) | `eslint.config.js` |
| 1B.5 [P] | [x] `index.html`, `src/main.tsx`, `.gitignore`, `README.md` | entry files |

---

## Phase 2 — Common: styles, themes, colours, assets, shared components

Group 2A — Design tokens & global styles (→ 1B) [P with 2B]

| # | Task | Output |
|---|------|--------|
| 2A.1 | [x] Palette sampled from the scene (walnut, leather, parchment, brass, sunset) as CSS custom properties | `src/theme/tokens.css` |
| 2A.2 | [x] Typed mirror of tokens + motion timings (`as const`) | `src/theme/tokens.ts` |
| 2A.3 | [x] Global reset, fonts, hand cursors on `html` / interactive elements, reduced-motion rules | `src/theme/global.css` |

Group 2B — Assets (→ 1B) [P with 2A]

| # | Task | Output |
|---|------|--------|
| 2B.1 [P] | [x] Copy scene image → `src/assets/desk-scene.png` | asset |
| 2B.2 [P] | [x] Hand cursors (open hand, pointing hand) as SVG, 32 px, hotspot at fingertip | `src/assets/cursors/*.svg` |

Group 2C — Core logic (pure TS, unit-tested) (→ 1B) [P with 2A/2B]

| # | Task | Output |
|---|------|--------|
| 2C.1 [P] | [x] Scene model: image size, hotspot rects in image px, `ZoomTargetId` union, typed registry | `src/scene/hotspots.ts` |
| 2C.2 [P] | [x] Geometry: `computeSceneLayout` (cover fit), `toViewportRect`, `computeCameraTransform`, `computeFlyoutTransform` + tests | `src/scene/geometry.ts`, `geometry.test.ts` |
| 2C.3 [P] | [x] Zoom state machine (`idle → opening → zooming → open → closing`), pure reducer + per-target timelines + tests | `src/state/zoomMachine.ts`, `zoomMachine.test.ts` |
| 2C.4 | [x] `useZoomController` (timers, Esc key, reduced motion) and `useViewportSize` hooks (→ 2C.3) | `src/state/*.ts` |

Group 2D — Shared components (→ 2A, 2B) [P within group]

| # | Task | Output |
|---|------|--------|
| 2D.1 [P] | [x] `SceneCrop`: draws a region of the scene image (used for the flyout and the notebook cover) | `components/common/SceneCrop` |
| 2D.2 [P] | [x] `CloseButton` (brass round button, aria-label) | `components/common/CloseButton` |
| 2D.3 [P] | [x] `ToolView`: full-screen dialog shell (role=dialog, focus on open, header, close) | `components/common/ToolView` |
| 2D.4 [P] | [x] `Hotspot`: accessible button over a scene object, glow + label on hover/focus | `components/common/Hotspot` |

---

## Phase 3 — Specialised components & testing

Group 3A — Tool content views (→ 2D). **All four in parallel** (independent; one contract: `ToolContentProps`)

| # | Task | Output |
|---|------|--------|
| 3A.1 [P] | [x] `CalendarContent`: month grid, prev/next/today, today highlighted, paper styling + tests | `components/tools/calendar` |
| 3A.2 [P] | [x] `MonitorContent`: desktop on landscape wallpaper, dock of tool tiles, clock + tests | `components/tools/monitor` |
| 3A.3 [P] | [x] `NotebookContent`: two lined pages, handwritten notes, page turn + tests | `components/tools/notebook` |
| 3A.4 [P] | [x] `TabletContent`: "Today" checklist with toggles, sketch panel + tests | `components/tools/tablet` |

Group 3B — Scene & animations (→ 2C, 2D) [P with 3A]

| # | Task | Output |
|---|------|--------|
| 3B.1 | [x] `DeskScene`: cover-fit scene, hotspots, camera transform for dolly zoom (monitor, tablet, notebook) | `components/desk/DeskScene` |
| 3B.2 | [x] `NotebookOpening`: 3D cover swing on the desk before the dolly | `components/desk/NotebookOpening` |
| 3B.3 | [x] `CalendarFlyout`: FLIP flyout from desk to centre, cross-fade into calendar | `components/desk/CalendarFlyout` |
| 3B.4 | [x] `App`: wires controller, scene, flyout and tool views via registry | `src/App.tsx` |

Group 3C — Verification (→ 3A, 3B)

| # | Task | Output |
|---|------|--------|
| 3C.1 [P] | [x] Component tests: App open/close per target, Esc, ignore clicks while animating | `App.test.tsx` |
| 3C.2 [P] | [x] E2E (Playwright/Edge): each target opens and closes, cursor styles, screenshots | `e2e/desk.spec.ts` |
| 3C.3 | [x] `typecheck`, `lint`, `test`, `build`, `test:e2e` all green; visual check of screenshots | CI-ready |

---

## Parallel lanes

```
Phase 1:  1A ──► 1B.1 ║ 1B.2 ║ 1B.3 ║ 1B.4 ║ 1B.5
Phase 2:  2A ║ 2B ║ 2C.1-2C.3  ──►  2C.4 ║ 2D.1-2D.4
Phase 3:  [3A.1 ║ 3A.2 ║ 3A.3 ║ 3A.4]  ║  [3B.1 → 3B.2 → 3B.3 → 3B.4]  ──►  3C
```

## TypeScript conventions

- `strict` plus `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`; no `any`, no non-null `!` except on `document.getElementById('root')`.
- Closed sets as string-literal unions derived from `as const` objects (`ZoomTargetId`); exhaustive `switch` with a `never` check.
- State machine as a discriminated union (`ZoomState`) and a pure reducer; side effects (timers, key events) only in hooks.
- Pure geometry functions take and return plain readonly types (`Rect`, `Size`, `CameraTransform`), so they are unit-testable without the DOM.
- Components: named exports, props typed as `interface …Props`, `readonly` arrays, CSS Modules for styling, typed CSS custom properties through `CSSProperties & Record<\`--${string}\`, string>`.
- `import type` for type-only imports (`verbatimModuleSyntax`).
