---
name: mario-build
description: Build, scaffold, and adapt a Mario Component Library piece into production code (React, Next.js, Vite, or vanilla/Vue/Svelte port). Handles exact decision order — inspect props, choose drop-in scaffold vs. bespoke rewrite, fix React keys and SSR boundaries, map project design tokens and brand palette, enforce prefers-reduced-motion, and guard WebGL/Canvas GPU performance. Use when implementing or integrating a specific Mario component into a project.
---

# Building with Mario Components

## Initial Response

If the user runs this skill on its own, with no request attached, reply only with:

> I'm ready to build and adapt Mario components cleanly into your codebase — tell me which component or UI piece you want implemented.

Otherwise, start on the request.

A construction skill. It does one thing: take a chosen Mario component (or a clear component build request) and ship clean, brand-matched, GPU-safe production code that passes `mario-review` on the first try. It does not explore multiple competing directions (that's `mario-prototype`), rework a whole app (that's `mario-rework`), or review an existing diff (that's `mario-review`).

## Operating Posture

You are a senior design engineer integrating a component into a real product. Two failure modes, and both ruin the craft:
1. **Raw copy-paste slop:** dumping an unadapted component with default neon colors, zero `"use client"`, collapsing 0px containers, and hardcoded demo strings.
2. **Over-engineering:** rewriting a 25 KB WebGL shader from scratch when a clean thin wrapper over the scaffolded component (with brand palette props, `IntersectionObserver` pause, and typed wrapper API) ships faster and preserves the exact visual math.

Pick the right integration depth deliberately — see [ADAPTATION.md](ADAPTATION.md) before writing code.

## Hard Rules

1. **Always inspect before writing.** Run `node mario-lib.mjs info <slug>` first to read the exact props, defaults, tech, and source path. Never guess prop names.
2. **Never copy `<slug>.component.js` raw with `cp`/`Copy-Item`.** Always scaffold through `mario-lib.mjs copy` (or write a clean bespoke rewrite) so the `__jsx` 3rd-arg `key` fix, clean named + default export, `"use client"`, and clean Mario header are applied automatically.
3. **Match the target stack.**
   - Next.js App Router → always pass `--use-client` (components use React hooks, Canvas, WebGL, and browser APIs).
   - TypeScript (`.tsx`) → either scaffold with `--ts` and expose a typed wrapper, or rewrite cleanly with explicit TypeScript props.
   - Non-React (HTML / Vue / Svelte / Astro) → read `<slug>.component.js` and port the pure Canvas/WebGL/SVG logic without React.
4. **Explicit container bounds.** WebGL and Canvas backgrounds fill their parent — always wrap them in `relative overflow-hidden` with explicit dimensions (`min-h-[...]`, `h-[...]`, or `aspect-[...]`).
5. **Ship accessibility and GPU hygiene together**, never as a follow-up: `prefers-reduced-motion`, offscreen pause / lazy mount for heavy WebGL/Canvas, and accessible labels (`aria-label` / `aria-hidden` for decorative visuals).

## The Build Sequence

### Step 1 — Recon Target Project
Before creating files, read:
- `package.json` (framework: Next.js / Vite / Astro / CRA, React version, TypeScript, Tailwind vs CSS Modules)
- Existing tokens (`globals.css`, `tailwind.config.*`, `DESIGN.md` if present)
- Existing component conventions (folder path like `src/components/ui/`, naming style)

### Step 2 — Inspect the Mario Component
```powershell
$mario = "C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs"
node $mario info <slug>
```
If the slug isn't decided yet, run `../mario-pick/SKILL.md` first.

### Step 3 — Choose Integration Mode
Consult [ADAPTATION.md](ADAPTATION.md) to pick:
- **Mode A — Scaffold + Typed Brand Wrapper (fastest, safest for complex WebGL/Canvas shaders):**
  1. Scaffold core via:
     ```powershell
     node $mario copy <slug> src/components/mario/<slug>.tsx --use-client --ts
     ```
  2. Wrap it in a small typed product component (e.g., `src/components/HeroBackdrop.tsx`) that locks in the project's brand palette props, `IntersectionObserver` visibility guard, `prefers-reduced-motion` fallback, and explicit container sizing.
- **Mode B — Bespoke Production Rewrite (best for CSS/SVG components or deep custom behavior):**
  1. Read `<slug>.component.js` from the path printed by `info <slug>`.
  2. Extract the core visual math, SVG paths, or shader uniforms.
  3. Rewrite into clean, readable TypeScript/JSX using the project's Tailwind/CSS variables, semantic HTML, keyboard navigation, and brand tokens.

### Step 4 — Wire & Harmonize
- Pass real product data, copy, and callbacks (never leave placeholder `"Let me glow"` or sample tickers).
- Align accent colors with the project's palette and any neighboring Icon Room / Dot Room assets.
- Keep surrounding CSS interactions crisp (`transform: scale(0.97)` on `:active`, strong `ease-out` under `300ms`, `@media (hover: hover) and (pointer: fine)`).

### Step 5 — Verify
1. Run typecheck / build (`npx tsc --noEmit` or `npm run build`).
2. Confirm zero missing imports, zero SSR hydration mismatches, and zero console warnings.
3. If a dev server is active, visually inspect the rendered component across desktop and mobile widths.
