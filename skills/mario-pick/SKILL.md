---
name: mario-pick
description: Opinionated component picker across the Mario Component Library (403 interactive components, 144 layered gradient icons, 116 circular dot micro-widgets). Identifies the UI role, searches via mario-lib.mjs, inspects props and GPU cost, and recommends one exact fit — never a bloated menu. Use when choosing which Mario component, icon, or dot widget to use for a specific UI role or asking "which Mario component fits X?".
---

# Picking the Right Mario Component

## Initial Response

If the user runs this skill on its own, with no request attached, reply only with:

> I'm ready to pick the exact Mario component, icon, or dot widget for your UI role — tell me what surface or interaction you're building.

Otherwise, start on the request.

A decisive lookup skill. It does one thing: match a UI role ("hero background", "AI prompt input", "theme switch", "health KPI", "loading state") to **one** verified fit from Mario's library, backed by real props and GPU cost. It does not build prototypes (that's `mario-prototype`), rewrite an entire page (that's `mario-rework`), or review diffs (that's `mario-review`).

## Operating Posture

Agents fail at component selection in two ways:
1. **Guessing slugs from memory** instead of searching `mario-lib.mjs`.
2. **Dumping 15 candidates** and forcing the user to browse a spreadsheet.

Make the taste call. Search the library, check the tech weight against the rest of the screen, inspect the winner's props, and recommend **one** clear pick with a one-sentence *why* — plus at most one lighter fallback if GPU budget is tight.

## Hard Rules

1. **Always verify via `mario-lib.mjs`.** Never recommend a slug, icon name, or dot kind without confirming it exists and checking its props (`info <slug>`).
2. **Identify the role, not just the keyword.** "I need a cool header" is a `hero` + `Backgrounds`/`Text` + `Navigation` decision, not a random search for "cool".
3. **Check GPU budget before recommending WebGL.** If the page already has a WebGL hero or shader card, prefer `SVG`, `Canvas`, or `CSS` for supporting roles.
4. **Recommend one winner.** Only offer multiple directions when the user explicitly wants exploration (in which case, route to `../mario-prototype/SKILL.md`).
5. **Know when NOT to pick from Mario.** Standard accessible primitives (form validation, multi-select comboboxes, screen-reader modals, sortable data tables, toast systems) belong to real accessible primitives (Base UI, Sonner, cmdk, Recharts) — pair Mario's bespoke visual layer *with* accessible primitives rather than faking them.

## Workflow

### Step 1 — Classify the Role
Determine which Mario surface fits:
- **Focal visual / background / kinetic headline / interactive control / AI box** → 403 Components (`search`)
- **Live activity pill (status, call, delivery, charge, timer, media)** → Island Room (`search --room island`)
- **Japanese / night-drive editorial visual** → Sakura Room (`search --room sakura`)
- **Compact circular KPI / telemetry tile (64–100px)** → Dot Room (`dots`)
- **Iconography (16–48px)** → Icon Room (`icons`)

Consult [PAIRS.md](PAIRS.md) for proven role-to-component picks first, then confirm with `mario-lib.mjs`.

### Step 2 — Query & Inspect
```powershell
$mario = "C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs"
node $mario search "<keywords>" --cat "<category>" --limit 12
node $mario info <winner-slug>
```

### Step 3 — Deliver the Pick
Output concisely:
1. **Pick:** `<Name>` (`<slug>`) — `<Tech>` · `<Interactive>`
2. **Why it fits:** One concrete sentence tied to the user's product tone, interaction model, and GPU budget.
3. **Key props to customize:** The 2–4 props that adapt it to their brand (from `info <slug>`).
4. **Lighter alternative (only if winner is WebGL):** One `SVG` or `CSS` fallback if they want zero shader cost.
5. **Next step:** Offer to scaffold/adapt it immediately via `../mario-build/SKILL.md` (or wire it right away if the user asked to build).
