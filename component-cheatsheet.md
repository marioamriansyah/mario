# Mario Component Cheatsheet

| Problem | Solution |
| --- | --- |
| Page feels noisy and competes for attention | Limit to 1–2 statement pieces per viewport; pair with quiet SVG/CSS controls |
| WebGL/Canvas background collapses to 0px height | Wrap in `relative overflow-hidden` with explicit height (`min-h-[...]`, `h-[...]`, or `aspect-[...]`) |
| Copied component triggers React list `key` warnings | Scaffold via `mario-lib.mjs copy` (upgrades `__jsx` to forward 3rd-arg `key`) |
| Next.js App Router throws hook/window error | Add `"use client"` at line 1 (or pass `--use-client` to `mario-lib.mjs copy`) |
| Two identical Mario icons or dots lose their fill/mask | Scope SVG `id`s with `React.useId()` (automatic with `mario-lib.mjs icon-svg --jsx` / `dot-svg --jsx`) |
| Button feels lifeless on click | Add `transform: scale(0.97)` on `:active` with `160ms cubic-bezier(0.23, 1, 0.32, 1)` |
| Popover or dropdown scales from dead center | Set `transform-origin` to the trigger anchor (modals stay centered) |
| Metric numbers jitter in Dot widgets or HUDs | Apply `font-variant-numeric: tabular-nums` |
| Static Dot widget ships with sample numbers (`145 BPM`) | Replace hardcoded SVG `<text>` / arc values with live React props |
| Palette clashes across hero, icons, and cards | Lock one accent family across component `colors` prop + `icon-svg --preset` / `--stroke` + `dot-svg --theme` |
| Component colors ignore light/dark mode | Adapt hardcoded hex colors in `<slug>.component.js` to CSS variables (`var(--accent)`, `var(--surface)`) |
| Hover effects stick on touch devices | Gate hover transitions behind `@media (hover: hover) and (pointer: fine)` |
| Large display type looks loose | Tighten letter-spacing (`-0.02em` to `-0.04em`) and match optical line-height |
| Entering element pops out of nowhere | Never start from `scale(0)`; start from `scale(0.95)` + `opacity: 0` with `ease-out` |
