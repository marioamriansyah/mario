# Mario Craft & GPU Standards Reference

Exact thresholds and fixes referenced by `mario-review` and `mario-audit`.

## 1. GPU & Rendering Budgets

| Metric | Standard | Fix When Exceeded |
| --- | --- | --- |
| Simultaneous visible WebGL canvases | **≤ 2 per viewport** (prefer 1) | Replace secondary WebGL cards/buttons with Mario `SVG` (143) or `CSS` (5) components |
| Offscreen WebGL / Canvas loops | **Paused or unmounted** when outside `rootMargin: "200px"` | Wrap with `IntersectionObserver` or pause `rAF` when `!inView \|\| document.hidden` |
| Device pixel ratio (DPR) | Clamped to **`Math.min(dpr, 2)`** | Prevents 3× Retina GPUs from rendering 9× pixel counts |
| `backdrop-filter: blur()` | **≤ `16px`** (never stacked over live WebGL) | Reduce blur radius or replace with translucent surface (`rgba` + hairline ring) |
| SVG glow (`feGaussianBlur`) | `stdDeviation` **≤ 4** (`glow` **≤ 0.25**, **`0` on light themes**) | Re-export via `mario-lib.mjs icon-svg --glow 0.12` (or `--glow 0` on light) |
| React state in `rAF` / `pointermove` | **0 `setState` calls/frame** | Mutate `ref.current.style` or canvas uniform directly |

## 2. Adaptation & Integration Hygiene

| Check | Requirement |
| --- | --- |
| Next.js App Router | `"use client"` at line 1; guard `window`/`matchMedia` inside `useEffect` (or `next/dynamic(..., { ssr: false })`) |
| React list `key` | `__jsx` must accept `(type, props, key)` and pass `key` when `key !== undefined` (`mario-lib.mjs copy` does this automatically) |
| SVG `<defs>` IDs | Every reusable Icon Room or Dot Room component uses `React.useId()` |
| Container bounds | WebGL/Canvas backgrounds live inside `relative overflow-hidden` with explicit height |
| Decorative backdrops | `aria-hidden="true"` + `pointer-events-none` on non-interactive ambient layers |
| Dot Room metrics | Dynamic React props (`value`, `label`, `unit`, progress calculation) + `font-variant-numeric: tabular-nums` |
| Brand palette | Component `colors` / shader tints + Icon Room `--preset`/`--stroke` + Dot Room `--theme` belong to one cohesive palette |

## 3. Motion & Interaction Values

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
}
```

| Interaction | Duration | Curve | Rule |
| --- | --- | --- | --- |
| Keyboard / ⌘K / 100+×/day action | **0ms** | None | Never animate high-frequency actions |
| Button press (`:active`) | `100–160ms` | `var(--ease-out)` | `transform: scale(0.97)` |
| Tooltip / small popover | `125–200ms` | `var(--ease-out)` | Origin at trigger; start from `scale(0.95)` + `opacity: 0` |
| Dropdown / tabs / menu | `150–250ms` | `var(--ease-out)` | Never `ease-in`; exit faster than enter |
| Modal / drawer / sheet | `200–500ms` | `var(--ease-drawer)` | Modals stay `transform-origin: center` |
| Hover motion | `150–200ms` | `ease` | Always inside `@media (hover: hover) and (pointer: fine)` |
| Reduced motion | — | — | `@media (prefers-reduced-motion: reduce)` → still frame or subtle opacity fade |
