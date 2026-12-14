---
name: mario-rooms
description: Specialized builder for Mario's four themed rooms — Icon Room (144 multi-layer gradient icons), Dot Room (116 circular watch-style micro-widgets), Island Room (39 live activity Dynamic Island pills), and Sakura Room (13 Japanese & night-drive editorial components). Handles palette harmonization, React.useId() SVG scoping, turning static Dot widgets into dynamic data-driven components, and composing cohesive room sets. Use when adding Mario icons, circular metric dots, Dynamic Island widgets, or Sakura-themed UI.
---

# Mario Rooms (Icons, Dots, Island & Sakura)

## Initial Response

If the user runs this skill on its own, with no request attached, reply only with:

> I'm ready to build with Mario's Icon Room, Dot Room, Island Room, and Sakura Room — tell me which room or surface you need.

Otherwise, start on the request.

A specialized room builder. It owns Mario's four curated collections that give an app instant visual coherence: **Icon Room** (144 icons), **Dot Room** (116 circular micro-widgets), **Island Room** (39 live activity pills), and **Sakura Room** (13 Japanese editorial components).

Read [ROOMS.md](ROOMS.md) for full category maps, presets, and pairing standards.

## Hard Rules

1. **Always scope SVG IDs in React.** Multiple copies of an Icon Room icon or Dot Room widget on one page will break gradients/masks if their `<defs>` IDs collide. Always generate React components via `mario-lib.mjs icon-svg --jsx` / `dot-svg --jsx` (which injects `React.useId()` automatically) — never paste duplicate raw SVGs with identical static `id="..."`.
2. **Never ship static sample data in Dot Room widgets.** `dots.json` stores sample readings (`145 BPM`, `225.39 LSTD`, `1.2L`). Always parameterize the generated JSX so real values, labels, units, and progress arcs flow from props with `font-variant-numeric: tabular-nums`.
3. **One consistent icon style per product.** Never mix `spectrum`, `single`, and `accent` icon modes randomly on the same screen. Pick one mode + one stroke width (`sw`) + one glow level (`0` to `0.25`) for the whole app.
4. **Match surface theme.** Dot Room ships both `dark` and `light` SVGs (`--theme dark|light`); Icon Room supports `--mode accent --base <hex>` for calm neutral shells with a single brand accent layer.
5. **Respect Sakura Room GPU balance.** Sakura Room mixes `WebGL` (`torii-path`, `light-trails`, `speed-lines`, `seigaiha`), `Canvas` (`petal-fall`, `katakana-grid`, `neon-kanji`, `chochin-toggle`, `blossom-loader`), `SVG` (`hanko-confirm`), and `CSS` (`station-sign`). Keep at most 1 WebGL Sakura backdrop per viewport.

## Room Workflows

```powershell
$mario = "C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs"
```

### 1. Icon Room (144 Multi-Layer Gradient Icons)
1. Search by concept or category:
   ```powershell
   node $mario icons "chart analytics"
   node $mario icons --cat development
   ```
2. Pick the product's single icon style:
   - **Calm SaaS / Dashboard:** `--mode accent --preset blue --glow 0.1` (neutral slate base + colored accent layer)
   - **Dark Glass / AI Studio:** `--mode accent --preset violet --glass --glow 0.18`
   - **Brand-locked Custom Hex:** `--mode accent --stroke "#38bdf8" --fill-color "#0c4a6e" --glow 0.12`
   - **Playful / Multi-color Showcase:** `--mode spectrum --glow 0.15`
3. Export directly to a clean `React.useId()` TSX component (or pure SVG for HTML/Vue/Svelte):
   ```powershell
   node $mario icon-svg chip --mode accent --preset violet --glass --jsx --out src/components/icons/ChipIcon.tsx
   ```
4. If the app uses 5+ icons, consolidate them into one barrel (`src/components/icons/index.ts`) with shared default props (`size = 20`).

### 2. Dot Room (116 Circular Watch-Style Micro-Widgets)
1. Search by category (`Health`, `Fitness`, `Weather`, `Time`, `Travel`, `Finance`, `Media`, `System`, `Home`) or keyword:
   ```powershell
   node $mario dots --cat Health
   node $mario dots battery
   ```
2. Export with matching theme (`--theme dark` or `--theme light`):
   ```powershell
   node $mario dot-svg heart-rate --theme dark --jsx --out src/components/dots/HeartRateDot.tsx
   ```
3. **Parameterize immediately:** edit the generated TSX to accept live props (`value`, `label`, `unit`, `max`, `accent`) and recompute any progress arc / fill height / displayed numeral dynamically. Keep `tabular-nums` intact so live updates never jitter.

### 3. Island Room (39 Live Activity Pills — Pure SVG)
All 39 Island components are lightweight **SVG** — ideal for live status headers, mobile-first web apps, notifications, delivery tracking, media players, timers, and telemetry pills without WebGL overhead.
1. Browse all 39:
   ```powershell
   node $mario rooms island
   node $mario info delivery-status
   ```
2. Scaffold via `../mario-build/SKILL.md` (`mario-lib.mjs copy <slug> <dest> --use-client --ts`) or adapt into clean typed TSX wired to real app state.

### 4. Sakura Room (13 Japanese & Night-Drive Editorial Pieces)
Cohesive aesthetic pack for editorial launches, music/gaming/automotive microsites, portfolios, and Japanese-inspired interfaces.
1. List all 13:
   ```powershell
   node $mario rooms sakura
   ```
2. Pair 1 focal WebGL/Canvas hero (`torii-path`, `light-trails`, or `blossom-hero`) with crisp interactive accents (`station-sign` nav, `chochin-toggle` switch, `hanko-confirm` CTA stamp, `blossom-loader` state).
