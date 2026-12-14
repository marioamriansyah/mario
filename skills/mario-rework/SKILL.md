---
name: mario-rework
description: Rework and elevate an existing app, page, or UI using the Mario Component Library (403 interactive WebGL/Canvas/SVG/CSS components, 144 gradient icons, 116 circular dot micro-widgets). Surveys the existing project's stack, tokens, and functionality, selects the 1-3 highest-leverage surfaces to upgrade with cohesive Mario pieces, cuts generic boilerplate clutter, preserves all existing business logic, and verifies the build. Use when asked to "rework this UI with Mario", "upgrade this project using Mario components", or refresh an existing frontend.
---

# Reworking an Existing App with Mario

## Initial Response

If the user runs this skill on its own, with no request attached, reply only with:

> I'm ready to rework your UI using the Mario Component Library — point me to the page, flow, or project you want elevated.

Otherwise, start on the request.

A targeted transformation skill. It takes an existing working app or page that feels generic, flat, or cobbled together, and elevates it with carefully chosen Mario components, Icon Room icons, and Dot Room micro-widgets — **without breaking existing features, routes, API hooks, or frame rate**.

Read [RECIPES.md](RECIPES.md) for proven product-archetype pairings before selecting components.

## Operating Posture

The worst mistake in a UI rework is **replacing everything at once**. Swapping every card, button, header, and background for a WebGL widget turns a usable app into an unreadable casino.

Rework by **leverage and restraint**:
- Upgrade the **1–3 surfaces** that carry the product's identity (typically: hero/focal centerpiece, primary interactive control/composer/nav, and iconography/telemetry strip).
- Quiet everything else down: fix spacing, typography hierarchy, hairline shadows, `tabular-nums`, and contrast so the upgraded Mario pieces breathe.
- Preserve **100%** of existing state, props, routes, forms, and handlers.

## Hard Rules

1. **Recon before editing.** Map the project's framework, styling system, color tokens, routes, and existing components first. Never drop components into a codebase whose layout/theme you haven't read.
2. **Never break functionality.** Keep every existing click handler, form submit, route link, API call, and auth guard intact.
3. **1–2 WebGL cap per viewport.** Never introduce more than 1–2 simultaneous WebGL canvases on any screen. Use Mario's 143 SVG components, 5 CSS controls, 144 icons, and 116 dots for everything else.
4. **Verify every slug via `mario-lib.mjs`.** Run `search` and `info <slug>` before scaffolding or adapting. Never guess component names or props.
5. **Adapt to the brand.** Match the project's existing palette (or propose one cohesive theme shift upfront if the user wants a full visual overhaul). Wire real data into every Dot widget, Island pill, and component prop.
6. **Build & verify before finishing.** Never hand back a rework without running typecheck/build and checking for broken layouts or console errors.

## Workflow

### Phase 1 — Project Recon
Inspect the workspace:
- `package.json` (Next.js App Router vs Pages, Vite, React version, Tailwind / CSS Modules, existing icon/motion libraries)
- Root layout, global styles, color/font tokens, and `DESIGN.md` (if present)
- The target page(s) and their real data/props/handlers

Classify the product archetype (see [RECIPES.md](RECIPES.md)): AI Workspace · SaaS Launch / Marketing · Telemetry / Analytics Dashboard · Consumer / Mobile Live Activity · Editorial / Creative / Sakura Microsite.

### Phase 2 — Curate the Upgrade Plan (Compact)
Query `mario-lib.mjs` (`C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs`) for the 1–3 highest-leverage upgrade slots + matching Icon Room / Dot Room set:
```powershell
$mario = "C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs"
node $mario search "<slot>" --limit 10
node $mario info <slug>
node $mario icons "<domain>" --limit 15
node $mario dots "<domain>" --limit 15
```

Map your exact rework plan concisely before editing:
| Surface | Current Issue | Mario Replacement | Tech | Adaptation Needed |
| --- | --- | --- | --- | --- |
| Hero backdrop | Flat CSS gradient | `chrome-arcs` (wrapped) | WebGL | Offscreen pause + reduced-motion + dark scrim |
| Primary CTA | Generic unstyled button | `glow-button` | CSS | Brand accent pair + real `onClick`/link |
| Metric cards | Plain text boxes | Dot Room (`heart-rate`, `stock`) | SVG | Parameterize live props + `useId()` |

If the scope is huge or the visual direction is ambiguous, offer to run `../mario-prototype/SKILL.md` on the hero first — otherwise proceed directly.

### Phase 3 — Scaffold, Adapt & Integrate
Follow `../mario-build/SKILL.md` and `../mario-rooms/SKILL.md`:
1. Scaffold chosen Mario components cleanly (`mario-lib.mjs copy <slug> <dest> --use-client --ts`) or rewrite lightweight CSS/SVG pieces into clean project TSX.
2. Export harmonized Icon Room icons (one consistent `--mode` + `--preset`/`--stroke` across the whole app) and parameterized Dot Room widgets (`--jsx` with `React.useId()`).
3. Wire every existing handler, route, and state value cleanly into the reworked UI.
4. Polish surrounding details: `tabular-nums` on dynamic figures, `scale(0.97)` press states, explicit `relative overflow-hidden` canvas wrappers, responsive breakpoints (`320px` to `1440px+`), and accessible contrast.

### Phase 4 — Verify & Self-Review
1. Run `npx tsc --noEmit` / `npm run build` and fix any errors.
2. Mentally run the 10-point check from `../mario-review/STANDARDS.md` (WebGL cap, offscreen pause, reduced-motion, `useId()`, palette cohesion, zero hardcoded sample strings).
3. If a dev server can be previewed, verify visual rendering and interactions.
4. Summarize clearly: what surfaces were upgraded, which Mario components/rooms were integrated (with file links), and suggest running `/mario-review` or `/mario-taste` next.
