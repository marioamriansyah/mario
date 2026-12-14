# Mario Rooms Reference

## 1. Icon Room (144 Icons · 15 Categories)

| Category ID | Count | Sample Names |
| --- | :---: | --- |
| `interface` | 15 | `browser`, `circles`, `shapes`, `panel`, `toggle`, `sliders`, `apps`, `search`, `bell`, `settings`, `home`, `checklist`, `add-square`, `layers`, `bloom` |
| `devices` | 10 | `phone`, `laptop`, `monitor`, `watch`, `tablet`, `headphones`, `camera`, `controller`, `battery`, `devices` |
| `files` | 9 | `file`, `files`, `folder`, `folder-plus`, `clipboard`, `bookmark`, `archive`, `image`, `trash` |
| `communication` | 9 | `chat`, `chats`, `mail`, `mail-badge`, `call`, `megaphone`, `send`, `inbox`, `video-call` |
| `media` | 9 | `play`, `music`, `mic`, `film`, `volume`, `album`, `record`, `podcast`, `photos` |
| `commerce` | 9 | `bag-heart`, `cart`, `tag`, `store`, `gift`, `receipt`, `package`, `truck`, `discount` |
| `finance` | 8 | `wallet`, `card`, `card-check`, `coins`, `bank`, `cash`, `safe`, `jar` |
| `weather` | 11 | `sun`, `moon`, `cloud`, `cloud-sun`, `rain`, `bolt`, `snowflake`, `leaf`, `drop`, `tree`, `mountain` |
| `travel` | 11 | `pin`, `map`, `map-pin`, `compass`, `globe`, `plane`, `car`, `suitcase`, `flag`, `route`, `ticket` |
| `security` | 8 | `lock`, `unlock`, `shield`, `shield-check`, `key`, `eye`, `eye-off`, `password` |
| `people` | 8 | `person`, `people`, `person-plus`, `person-check`, `id-card`, `smile`, `heart`, `crown` |
| `development` | 9 | `code`, `terminal`, `bug`, `branch`, `database`, `server`, `chip`, `orbit`, `plug` |
| `charts` | 8 | `bars`, `line-chart`, `pie`, `donut`, `trend-up`, `gauge`, `presentation`, `insights` |
| `tools` | 10 | `bulb`, `target`, `timer`, `pen`, `brush`, `wand`, `ruler`, `scissors`, `palette`, `wrench` |
| `arrows` | 10 | `arrow-right`, `arrow-up-right`, `download`, `upload`, `refresh`, `swap`, `undo`, `expand`, `external`, `sort` |

**12 Built-in Color Presets (`--preset`):**
`blue` · `pink` · `violet` · `teal` · `lime` · `peach` · `green` · `indigo` · `royal` · `orange` · `cyan` · `magenta` (plus `spectrum` or custom `--stroke #hex --fill-color #hex`).

**Styling Guidelines:**
- `size`: `16` (inline), `20` (buttons/nav), `24` (default cards), `32–48` (feature headers)
- `sw`: `1.4` default; `1.6` at `16px` for crisp legibility; `1.2` at `48px`
- `glow`: `0` on light backgrounds (glow blurs muddy light surfaces), `0.1–0.22` on dark backgrounds

## 2. Dot Room (116 Circular Micro-Widgets · 9 Categories)

| Category | Count | Notable Kinds |
| --- | :---: | --- |
| `Health` | 17 | `heart-rate`, `resting-heart`, `heart-dots`, `heart-average`, `heart-workout`, `water`, `water-cups`, `hydration`, `medication`, `noise` |
| `Fitness` | 15 | `activity-trio`, `move-rings`, `recovery-rings`, `distance`, `workout-time`, `intervals`, `run-time`, `multisport` |
| `Weather` | 12 | `temperature`, `temperature-f`, `feels-like`, `aqi`, `uv`, `rain-chance`, `humidity`, `daylight` |
| `Time` | 14 | `calendar-tile`, `calendar-day`, `world-clock`, `world-night`, `date-clock`, `pilot-clock`, `timer`, `timer-pie` |
| `Travel` | 23 | `flight-route`, `flight-arc`, `flight-sky`, `leave-now`, `climb`, `altitude`, `depth`, `elevation` |
| `Finance` | 3 | `stock`, `stock-down`, `interest` |
| `Media` | 11 | `now-playing`, `waveform`, `listening`, `radio`, `earbuds`, `audio-devices`, `case-battery`, `controllers` |
| `System` | 15 | `cellular`, `signal`, `data-speed`, `data-updown`, `dual-battery`, `battery`, `battery-ring`, `battery-dashes` |
| `Home` | 6 | `light`, `thermostat`, `humidity-home`, `tank`, `tea-timer`, `camera-alert` |

## 3. Island Room (39 Live Activity Pills · All SVG)

Highlights: `island-timer`, `island-call`, `island-battery`, `island-camera`, `island-drop`, `island-face`, `island-nav`, `delivery-status`, `order-progress`, `ev-charge`, `heart-bpm`, `heart-duet`, `streak-rings`, `ride-balance`, `transit-card`, `month-spend`, `book-progress`, `espresso-shot`, `bead-counter`, `match-score`, `live-caption`, `uv-index`, `wash-cycle`, `visor-battery`, `run-tracker`, `lap-tracker`, `sun-phases`, `pressure-wave`, `meter-remaining`.

Run `node mario-lib.mjs rooms island` to inspect all 39 with blurbs.

## 4. Sakura Room (13 Japanese Editorial Pieces)

| Slug | Tech | Role |
| --- | --- | --- |
| `torii-path` | WebGL | Red torii tunnel hero background |
| `light-trails` | WebGL | Winding mountain night tail-light backdrop |
| `speed-lines` | WebGL | Cursor-following manga speed-line background |
| `seigaiha` | WebGL | Rippling hand-inked wave stamp / emblem |
| `petal-fall` | Canvas | 3D tumbling cherry blossom ambient layer |
| `katakana-grid` | Canvas | Scrambling geometric katakana specimen display |
| `neon-kanji` | Canvas | Flickering acrylic neon kanji headline |
| `blossom-loader` | Canvas | Five-petal sakura blooming loader |
| `chochin-toggle` | Canvas | Swinging paper lantern switch |
| `arc-speedo` | Canvas | Segmented night-drive speedometer |
| `dashcam-hud` | Canvas | Camcorder night-drive playback frame |
| `hanko-confirm` | SVG | Genkō paper confirm card with red hanko stamp |
| `station-sign` | CSS | Japanese train station nameplate stepper/nav |
