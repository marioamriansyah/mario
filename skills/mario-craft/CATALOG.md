# Mario Component Library — Full Catalog Map

Query any section live with:
```powershell
$mario = "C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs"
```

## 1. 403 React Components

Every component is self-contained with only `import * as React from "react"`.

### By Category (`--cat`)
| Category | Count | Verified Standouts |
| --- | :---: | --- |
| `Buttons & controls` | 150 | `glow-button`, `jelly-button`, `glass-switch`, `ember-capsule`, `record-pill`, `dice-shuffle`, `effort-slider`, `glow-scale`, `search-glow` |
| `Effects & objects` | 121 | `liquid-chrome`, `dot-globe`, `dither-explosion`, `glass-lens`, `neon-capsules`, `orb-swatches`, `gaze-field`, `arc-speedo`, `dashcam-hud` |
| `Cards & grids` | 102 | `glow-card`, `bent-cards`, `aura-tile`, `horizon-tiles`, `gradient-deck`, `signal-bento`, `assistant-wall`, `agent-board`, `upload-card` |
| `Text` | 71 | `contour-type`, `drip-light`, `flame-type`, `slit-type`, `fog-type`, `puff-type`, `wave-type`, `particle-glyph`, `neon-hello`, `neon-kanji`, `katakana-grid`, `block-mark` |
| `Backgrounds` | 54 | `chrome-arcs`, `chevron-light`, `glass-columns`, `blend-wave`, `blossom-hero`, `light-trails`, `petal-fall`, `seigaiha`, `speed-lines`, `torii-path`, `ascii-aquarium` |
| `Island` | 39 | `island-timer`, `island-call`, `island-battery`, `island-camera`, `island-drop`, `island-face`, `island-nav`, `heart-bpm`, `ev-charge`, `delivery-status`, `espresso-shot`, `streak-rings`, `month-spend`, `live-caption` |
| `Navigation` | 38 | `prism-nav`, `glass-tabs`, `soft-tabs`, `pixel-menu`, `station-sign`, `pill-stack`, `cover-flow`, `chapter-player`, `tool-wheel`, `branch-files`, `flag-carousel`, `fan-calendar` |
| `Loaders` | 27 | `orb-loader`, `metaball-loader`, `thinking-pill`, `tick-ring`, `neon-filament`, `glow-pills`, `petal-orb`, `charge-capsule`, `orbit-dots`, `fill-progress`, `blossom-loader` |
| `AI & voice` | 27 | `glow-prompt`, `agent-composer`, `agent-board`, `analysis-checklist`, `ask-spectrum`, `code-composer`, `dictation-dune`, `effort-slider`, `koi-prompt`, `assistant-wall`, `voice-lens` |

### By Tech (`--tech`)
| Tech | Count | Best Used For |
| --- | :---: | --- |
| `WebGL` | 146 | Focal hero backgrounds, living display type, 3D glass/chrome objects, orb/metaball loaders (cap 1–2 visible per viewport) |
| `SVG` | 143 | Dynamic Islands, AI composers, agent boards, checklists, glass tabs, crisp interactive controls (lightweight, unlimited) |
| `Canvas` | 109 | Particles, tactile dials/sliders, clocks, voice waves, pixel effects, Sakura visuals (pause offscreen) |
| `CSS` | 5 | Ultra-lightweight micro-controls (`glow-button`, `jelly-button`, `station-sign`) |

### By Topic (`--topic`)
`neon` (69) · `clocks` (65) · `pickers` (60) · `3d` (52) · `sliders` (52) · `glass` (50) · `inputs` (42) · `hero` (41) · `pixel` (40) · `gradient` (37) · `charts` (37) · `toggles` (34) · `progress` (32) · `tabs` (21) · `carousels` (19) · `lists` (17) · `widgets` (14)

### By Room (`--room`)
- `main` (351) — General product, hero, SaaS, AI, typography, and control pieces
- `island` (39) — Live activity Dynamic Island pills
- `sakura` (13) — Cohesive Japanese & night-drive visual pack

## 2. 144 Layered Gradient Icons (Icon Room)

15 categories: `interface` (15), `devices` (10), `files` (9), `communication` (9), `media` (9), `commerce` (9), `finance` (8), `weather` (11), `travel` (11), `security` (8), `people` (8), `development` (9), `charts` (8), `tools` (10), `arrows` (10).

12 color presets (`--preset`): `blue`, `pink`, `violet`, `teal`, `lime`, `peach`, `green`, `indigo`, `royal`, `orange`, `cyan`, `magenta` (plus `spectrum` and custom `--stroke`/`--fill-color`).

## 3. 116 Circular Dot Micro-Widgets (Dot Room)

9 categories: `Health` (17), `Fitness` (15), `Weather` (12), `Time` (14), `Travel` (23), `Finance` (3), `Media` (11), `System` (15), `Home` (6). Every dot includes `dark` and `light` themes on a `100×100` circular SVG canvas.
