# Plan Template (`plans/NNN-short-slug.md`)

Write every plan so an agent with zero prior conversation context can execute it cleanly without guessing slugs, props, tokens, or GPU guards.

```markdown
# NNN — <Short Imperative Title>

- **Status:** TODO
- **Priority:** HIGH | MEDIUM | LOW
- **Category:** Focal Upgrade | Icons & Dots | Live Status | GPU Budget | Hygiene | Motion | A11y
- **Stamped Commit:** `<short-sha or "no-git">`
- **Mario Assets:** `<slug(s) / icon names / dot kinds>` (verified via `mario-lib.mjs`)

## Goal
One sentence describing what changes for the user and why it matters.

## Current State
- File(s): `<path/to/file.tsx:L10-L45>`
- Current behavior / excerpt:
  ```tsx
  // exact snippet from current codebase
  ```

## Mario Library Commands to Run
```powershell
$mario = "C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs"
node $mario info <slug>
node $mario copy <slug> <destPath> --use-client --ts
# or icon-svg / dot-svg commands with exact flags
```

## Exact Target Specification
- **Brand Palette / Props:** Exact color values, CSS variables, or prop bindings matching this codebase.
- **GPU & Container Guards:** Explicit `relative overflow-hidden` sizing, `IntersectionObserver` offscreen pause (if WebGL/Canvas), `prefers-reduced-motion` fallback, `React.useId()` (if SVG).
- **Motion Values (if applicable):** Exact curve (`cubic-bezier(0.23, 1, 0.32, 1)`), duration (`180ms`), properties (`transform, opacity`).
- **Data Wiring:** Exact existing props/state/handlers to preserve.

## Ordered Execution Steps
1. ...
2. ...
3. ...

## Scope Boundaries (Do Not Touch)
- Do not change unrelated routes, API logic, or shared layout outside listed files.

## Verification
1. Run `npx tsc --noEmit` and `npm run build` — must pass with zero errors.
2. Check rendered page at desktop (`1280px`) and mobile (`375px`):
   - Explicit height renders cleanly (no 0px collapse).
   - Text contrast holds over animated backgrounds.
   - DevTools Console has zero React `key`, hydration, or WebGL context warnings.
   - Toggle `prefers-reduced-motion: reduce` in DevTools and verify graceful fallback.
```
