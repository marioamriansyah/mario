# Mario Rework Recipes by Product Archetype

Verified high-leverage component pairings for `mario-rework`. Always inspect props with `node mario-lib.mjs info <slug>` and adapt colors to the project's tokens.

## 1. AI Product / Agent Workspace
- **Focal Piece (pick 1):** `glow-prompt` (WebGL) OR `koi-prompt` (Canvas) OR `agent-composer` (SVG, zero GPU cost)
- **Live Status & Workflow (SVG):** `agent-board`, `analysis-checklist`, `code-composer`, `thinking-pill` (or `orb-loader` for a focal thinking modal)
- **Controls:** `effort-slider`, `glass-tabs`, `glass-switch`
- **Icon Room:** `--mode accent --preset violet --glass --glow 0.15` (`chip`, `orbit`, `terminal`, `code`, `bulb`, `send`, `layers`)
- **Restraint Rule:** If `glow-prompt` (WebGL) is active, keep loaders and cards purely SVG (`analysis-checklist`, `agent-board`, `upload-card`).

## 2. Dark Luxury / Developer SaaS Landing Page
- **Hero Backdrop (pick 1 WebGL):** `chrome-arcs`, `chevron-light`, `glass-columns`, or `blend-wave` (always wrapped with `IntersectionObserver` + dark text scrim)
- **Hero Headline (optional, pick only if backdrop is quiet):** `contour-type`, `drip-light`, or clean tight-tracked project typography (`-0.03em`)
- **Nav & Primary CTA:** `prism-nav` (or clean glass nav) + `glow-button` / `jelly-button`
- **Feature Showcase (below the fold):** `bent-cards` or `glow-card` (1 WebGL showcase section), `tool-wheel` (integrations), `signal-bento`
- **Icon Room:** `--mode accent --preset blue --glow 0.12` (or custom brand hex via `--stroke` + `--fill-color`)

## 3. Telemetry / Health / Finance / IoT Dashboard
- **Philosophy:** Data leads — skip full-screen WebGL backgrounds. Use crisp dark or light surfaces with **Dot Room** + **Island Room** + **SVG/Canvas** gauges.
- **Top KPI Strip:** 3–5 dynamic parameterized Dot Room widgets (`heart-rate`, `activity-trio`, `stock`, `battery-ring`, `data-speed`, `temperature`, `thermostat`)
- **Live Activity Banner:** Island Room SVG pills (`heart-bpm`, `ev-charge`, `delivery-status`, `month-spend`, `streak-rings`, `island-timer`)
- **Controls:** `glass-tabs`, `glow-scale`, `search-glow`
- **Icon Room:** `--mode accent --preset teal --glow 0` (light mode) or `--glow 0.1` (dark mode)

## 4. Consumer / Media / Mobile-First Web App
- **Live Status Header:** Island Room (`island-call`, `island-drop`, `live-caption`, `book-progress`, `espresso-shot`)
- **Interactive Discovery:** `cover-flow`, `flag-carousel`, `pill-stack`, `dice-shuffle`, `record-pill`
- **Media Dots:** `now-playing`, `waveform`, `earbuds`, `audio-devices`
- **Primary Action:** `jelly-button` or `glow-button` with `scale(0.97)` press feedback

## 5. Japanese / Editorial / Automotive / Portfolio Microsite
- **Full Sakura Room Pairing:**
  - Hero Backdrop (pick 1 WebGL): `torii-path`, `light-trails`, or `blossom-hero`
  - Ambient Accent: `petal-fall` (Canvas, optional only if hero is static/lightweight)
  - Display Type: `katakana-grid` or `neon-kanji`
  - Navigation: `station-sign` (CSS)
  - Interactive Accents: `chochin-toggle` (Canvas theme/sound switch), `hanko-confirm` (SVG confirm card), `blossom-loader` (Canvas loader), `arc-speedo` / `dashcam-hud` (automotive telemetry)
