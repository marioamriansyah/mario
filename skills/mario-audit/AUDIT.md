# Mario Audit Categories & Severity Guide

Used by `mario-audit` during Phase 2. Cross-reference exact limits in `../mario-review/STANDARDS.md`.

## 1. High-Leverage Focal Upgrades
- Generic static hero gradient or stock card grid where **1 Mario focal piece** (`chrome-arcs`, `glass-columns`, `blend-wave`, `blossom-hero`, `bent-cards`, `glow-prompt`, `koi-prompt`) elevates the product's first impression immediately.
- Clunky navigation or generic prompt box replaceable by `prism-nav`, `glass-tabs`, `agent-composer`, `agent-board`, or `station-sign`.

## 2. Iconography & Micro-Telemetry
- Mismatched icon weights/styles or plain emoji icons replaceable by a unified **Icon Room** set (`--mode accent`, single preset/custom hex, `React.useId()`).
- Plain text stat boxes (`145 BPM`, `78%`, `$225.39`) where **Dot Room** circular widgets give glanceable visual clarity with `tabular-nums`.

## 3. Live Status & Feedback Surfaces
- Static banners or spinners replaceable by **Island Room** pure-SVG live pills (`delivery-status`, `ev-charge`, `island-timer`, `heart-bpm`) or crisp Mario loaders (`orb-loader`, `tick-ring`, `analysis-checklist`, `upload-card`).

## 4. WebGL & Canvas GPU Budget
- **HIGH:** 3+ simultaneous WebGL canvases in one viewport, or continuous WebGL/Canvas never paused offscreen.
- **MEDIUM:** Unclamped DPR (> 2), `backdrop-filter: blur(>16px)` stacked on live WebGL, layout reads inside `rAF`.

## 5. Adaptation & React/SSR Hygiene
- **HIGH:** Missing `"use client"` in Next.js App Router, unguarded `window` access on SSR, duplicate static SVG `id="..."`, hardcoded sample strings in production widgets, raw `__jsx` dropping React `key`.
- **MEDIUM:** Unwrapped WebGL/Canvas risking 0px collapse, `useState` driven inside `pointermove`/`rAF`.

## 6. Motion Physics & Micro-Interactions
- **HIGH:** `ease-in` on UI, `scale(0)` entrances, animation on keyboard shortcuts/command palette, `transition: all`, layout-property animation (`width`/`top`/`margin`).
- **LOW/MEDIUM:** Missing `:active` `scale(0.97)`, duration > `300ms` on dropdowns/popovers, wrong `transform-origin`.

## 7. Accessibility & Mobile Polish
- **HIGH:** Unreadable foreground text over animated shader (missing dark scrim), continuous motion ignoring `prefers-reduced-motion`.
- **MEDIUM:** Ungated `:hover` animations sticky on mobile touch, missing `aria-hidden="true"` on decorative canvas backdrops, interactive canvas blocking vertical mobile scroll.

## Severity Tiers
- **HIGH** — Visible craft/GPU failure OR massive first-impression upgrade with low risk.
- **MEDIUM** — Noticeable polish, cohesion, or mobile/accessibility gap.
- **LOW** — Incremental refinement (stagger tuning, micro-icon upgrades, token cleanup).
