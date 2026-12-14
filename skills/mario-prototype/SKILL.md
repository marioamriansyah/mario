---
name: mario-prototype
description: Build 3 genuinely different live directions of a UI piece using distinct Mario Component Library combinations, rendered behind a fixed floating visual switcher (keys 1-N, arrows, R replay) so you can flip through them live and promote the winner into production code.
disable-model-invocation: true
---

# Prototyping Mario Directions

## Initial Response

If the user runs this skill on its own, with no request attached, reply only with:

> I'm ready to build 3 genuinely different live directions using Mario's component library behind an interactive switcher — describe the screen or UI piece you want to explore.

Otherwise, start on the request.

A divergence skill. It does one thing: take one described UI slot ("the hero section", "our AI prompt bar", "the dashboard telemetry header", "the navigation rail"), build **3 genuinely different directions** powered by distinct Mario library components, render them full-size behind a fixed switcher pill, and promote only the winner. It does not review existing diffs (that's `mario-review`), audit a repo (that's `mario-audit`), or rework an entire multi-page app at once (that's `mario-rework`).

## Operating Posture

The entire value of prototyping is **real divergence**. Swapping the accent color on the same Mario component three times wastes the switcher — the user learns nothing by flipping between three tints of the same idea.

Every variant must diverge on a **named axis** (visual tech, spatial layout, density, personality, or interaction model) AND individually meet Mario's full craft bar: verified slugs via `mario-lib.mjs`, explicit container sizing, brand-aligned palette, clean interactions, zero console errors, and `prefers-reduced-motion` support.

## Hard Rules

1. **Never modify production code during exploration.** Build in an isolated prototype surface (`/prototypes/<slug>` in a project with a dev server, or a standalone preview entry). Production edits happen only in Phase 6 after the user chooses.
2. **Each variant uses a distinct Mario direction.** Never use the exact same hero or primary library component across two variants. Name each direction by its personality ("Obsidian Chrome", "Spatial Glass", "Quiet Precision") — never "Option A/B/C".
3. **Every variant fully works with realistic content.** Real copy, real interactions, live working Mario components, and real SVG icons/dots — no lorem ipsum, no dead buttons, no placeholder boxes.
4. **The switcher pill is harness chrome, never a contestant.** Follow [PICKER.md](PICKER.md) verbatim — dark floating glass pill, sliding highlight, instant variant swap, `1–N` / `←/→` / `R` keys, URL `?v=2` persistence. Never restyle the pill to match the project.
5. **Clean up after promotion.** Once the winner is integrated into production code, delete the prototype harness and unused Mario component files unless the user explicitly asks to keep them.

## Workflow

### Phase 1 — Scope
One surface per run. If the user asks for "the whole app", narrow to the single highest-leverage surface (usually the hero, primary workspace input, or dashboard header), say why, and offer the next surface as a follow-up run. Restate the brief in one sentence.

### Phase 2 — Recon & Library Curation
1. Read the project stack, CSS tokens, typography, and `DESIGN.md` (if present).
2. Query `mario-lib.mjs` (`C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs`) across at least 2–3 different rendering techs (`WebGL`, `Canvas`, `SVG`, `CSS`) and relevant rooms (`main`, `island`, `sakura`, `icons`, `dots`):
   ```powershell
   $mario = "C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs"
   node $mario search "<role>" --limit 15
   node $mario info <slug>
   ```

### Phase 3 — Define 3 Divergent Directions
Default **3 variants** (up to 5 only if requested). Before writing code, define each variant's **Name**, **Axis**, and **Mario Components** (e.g., one WebGL focal direction, one tactile Canvas/Glass direction, one ultra-crisp SVG/Dot/Island direction). Verify no two variants share the same axis position.

**Completion criterion:** Every variant has a distinct name, stated axis, and verified Mario slugs/icons/dots.

### Phase 4 — Build the Switcher Harness
Load [PICKER.md](PICKER.md) and implement the exact picker chrome:
- **In a React / Next.js / Vite project:** create an isolated route (e.g., `app/prototypes/<slug>/page.tsx` or `src/prototypes/<slug>.tsx`), scaffold the needed Mario components into the prototype folder via `mario-lib.mjs copy --use-client --ts`, and mount **one variant at a time, full size, in realistic surrounding context** (never side-by-side thumbnails).
- **Important for WebGL variants:** unmount inactive variants cleanly on switch (keyed re-mount) so only 1 variant's WebGL context exists at any moment!

### Phase 5 — Verify & Hand Off
1. Run the app / typecheck and flip through every variant to confirm zero console errors, clean sizing, and responsive interactions.
2. Present a concise comparison table and **stop — let the user pick**:

| # | Direction | Axis | Mario Pieces Used | When It Wins | Its Cost |
| --- | --- | --- | --- | --- | --- |
| 1 | Obsidian Chrome | Editorial WebGL depth | `chrome-arcs` + `prism-nav` + `glow-button` | High-impact launch hero | Higher GPU draw |
| 2 | Tactile Studio | Interactive SVG/Canvas | `agent-composer` + `glass-tabs` + Icon Room | Daily-use AI workspace | Less dramatic above the fold |
| 3 | Telemetry Pulse | Crisp SVG + Dot micro-tiles | `signal-bento` + Dot Room + Island pill | Data-first product clarity | Needs real metrics to shine |

Close with the preview URL and keyboard shortcuts (`1–3`, `←`/`→`, `R`).

### Phase 6 — Promote the Winner
When the user replies (`keep 1`, `keep Obsidian Chrome`, or `riff 2`):
- **`keep <variant>`:** Move only the winning variant and its Mario components into the production component folder, adapt tokens/reduced-motion/GPU guards per `../mario-build/SKILL.md`, run build/typecheck, and delete the prototype route + unused variant files.
- **`riff <variant>`:** Keep the harness and generate 3 fresh sub-directions diverging around the chosen direction.

## Invocation Variants

| Invocation | Behavior |
| --- | --- |
| `<description>` | Full workflow: scope → curate → 3 live Mario variants → picker → wait for choice |
| `<description> x5` | Same with up to 5 variants |
| `riff <variant>` | New round diverging around the named variant |
| `keep <variant>` | Promote winner into production code and delete the prototype harness |
| `keep <variant>, leave the picker` | Promote winner while retaining the prototype route |
