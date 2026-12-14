# Mario — Skills for Bespoke Interfaces

Opinionated design-engineering skills powered by the **Mario Component Library** (**403** interactive React/WebGL/Canvas/SVG/CSS components, **144** multi-layer gradient icons, **116** circular dot micro-widgets) and the **Apple System HIG Library** (Liquid Glass materials, semantic Light/Dark system colors, SF Dynamic Type, 40 SF-style symbols, and 27 clean TypeScript HIG components).

## Why Mario?

Agents left on their own either build flat generic boilerplate or stack four clashing WebGL canvases on top of each other until the laptop fan spins up.

Knowing *which* component deserves the focal slot, *when* to adapt its shaders and tokens instead of dumping raw code, *where* to leave space quiet so one statement piece shines, and *how* to keep GPU frame budgets silky smooth — that is what turns a component library into an unforgettable interface.

Mario gives your agent that exact taste, workflow, and zero-dependency library toolchain out of the box.

## What's Inside the Library

- **403 React Components** — `WebGL` (146), `SVG` (143), `Canvas` (109), `CSS` (5) across 9 categories, 17 topics, and 3 themed rooms (`main`, `island`, `sakura`). Zero external runtime dependencies beyond React.
- **144 Multi-Layer Gradient Icons** — 15 categories, 12 built-in color presets, accent mode, glass mode, custom hex palettes, and glow filters with automatic `React.useId()` scoping.
- **116 Circular Dot Micro-Widgets** — 9 telemetry categories (`Health`, `Fitness`, `Weather`, `Time`, `Travel`, `Finance`, `Media`, `System`, `Home`) in `dark` and `light` themes.
- **Apple System HIG Library (`apple-system`)** — Clean, unminified React + TypeScript modules and CSS tokens (`apple-system.css`) grounded in Apple's Human Interface Guidelines (`developer.apple.com/design/`): Liquid Glass & Stained Glass materials, 10 Apple system tints, SF Dynamic Type, 40 SF-style vector symbols, rubber-band sheets, origin-anchored menus & popovers, `0ms` Spotlight (`⌘K`), Dynamic Island, Control Center, widgets, and Icon Composer appearances.

## Install

### Antigravity Plugin (Global)
Already installed at `~/.gemini/config/plugins/mario/` — all skills load automatically across every workspace.

### Skills CLI (`npx skills`)
```bash
npx skills@latest add marioamriansyah/mario
```

### Claude Code Plugin
```text
/plugin marketplace add marioamriansyah/mario
/plugin install mario@mario-skills
```

### Library Access (API Key or Local Folder)

**Remote API-Key Registry (recommended for other machines / invited users):**
```bash
node bin/mario-lib.mjs login --url https://mario-registry.<subdomain>.workers.dev --key mrk_...
```
Credentials are saved to `~/.mario/config.json` (mode `0600`) and fetched assets are cached locally with ETag revalidation in `~/.mario/cache/`. You can also set `MARIO_REGISTRY_URL` and `MARIO_API_KEY` as environment variables.

**Local Folder Mode (zero network latency):**
`bin/mario-lib.mjs` auto-detects a local component library in this order before falling back to the remote registry:
1. `$MARIO_LIBRARY_PATH`
2. `./library` inside the plugin root
3. `D:\Code Project\M Library\mario-library`
4. `D:\Code Project\M Library\library`
5. `D:\Code Project\M Library\M-studios-library`

## Reference

### Router
- **`ask-mario`** — Not sure which Mario skill or flow fits your situation? Describe what you're building and it recommends one skill or one short sequence from idea to shipped.

### Core Craft & Selection
- **`apple-system`** — Builds authentic Apple Human Interface Guidelines (HIG) interfaces using the clean TypeScript **Apple System** library (`apple-list`, `apple-info`, `apple-copy`): Liquid Glass discipline, Light/Dark semantic tokens, SF Dynamic Type, rubber-band sheets, Dynamic Island, Control Center, and Icon Composer.
- **`mario-craft`** — Mario's design-engineering philosophy for bespoke UIs: statement-piece hierarchy, GPU budgets, palette cohesion, motion restraint, and invisible craft details.
- **`mario-pick`** — Opinionated picker across 403 components, 144 icons, and 116 dots. Identifies the UI role, searches via `mario-lib.mjs`, inspects props, and recommends one exact fit.
- **`mario-build`** — Scaffolds or deeply adapts a Mario component into production code: fixes React keys, `"use client"`, TypeScript types, brand tokens, `prefers-reduced-motion`, and offscreen GPU pausing.
- **`mario-rooms`** — Specialized builder for **Icon Room** (144 icons), **Dot Room** (116 circular widgets), **Island Room** (39 live activity pills), and **Sakura Room** (13 Japanese editorial components).

### Exploration & Rework
- **`mario-prototype`** — Builds 3 genuinely different live directions of a UI piece using distinct Mario components behind a floating glass switcher (`1–N`, `←/→`, `R` replay), then promotes the winner and cleans up.
- **`mario-rework`** — Elevates an existing page or app using Mario's library: maps the stack and tokens, chooses the 1–3 highest-leverage surfaces, removes boilerplate clutter, and wires cohesive Mario pieces without breaking behavior.

### Verification, Audit & Taste
- **`mario-review`** — Reviews UI built with Mario components against 10 non-negotiable craft & GPU standards. Outputs a `Before | After | Why` table and an explicit **Block** or **Approve** verdict.
- **`mario-audit`** — Read-only codebase advisor. Surveys a project's UI and GPU budget, then writes prioritized, self-contained Mario upgrade plans under `plans/` that any agent can execute.
- **`mario-taste`** — Run at the end of a session. Turns every visual, component, and palette correction you made into permanent rules with their *why* in `DESIGN.md`.

## Cheatsheets

- [component-cheatsheet.md](./component-cheatsheet.md) — Fast fixes for common component composition & UI polish mistakes.
- [gpu-cheatsheet.md](./gpu-cheatsheet.md) — Fast fixes for WebGL, Canvas, SVG filter, and frame-budget mistakes.
