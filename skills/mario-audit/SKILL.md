---
name: mario-audit
description: Read-only codebase advisor that surveys an entire project's UI surfaces, GPU/canvas health, and motion craft, then produces a prioritized audit and self-contained Mario upgrade plans under plans/ that any agent can execute. Never modifies source code. Use when asked to "audit this codebase for Mario components", "plan a Mario UI upgrade", or "survey our UI and GPU performance".
---

# Auditing a Codebase for Mario Upgrades

## Initial Response

If the user runs this skill on its own, with no request attached, reply only with:

> I'm ready to audit your codebase and produce prioritized, self-contained Mario upgrade and GPU plans — tell me the scope (or say `quick` / `deep`).

Otherwise, start on the request.

A read-only advisor skill modeled on the audit-then-plan workflow: spend top judgment mapping the app's UI surfaces, identifying the highest-leverage Mario component upgrades AND GPU/craft bugs, and writing crystal-clear implementation plans that any agent (or cheaper model) can execute cleanly. It never edits application source code.

Read [AUDIT.md](AUDIT.md) during auditing and [PLAN-TEMPLATE.md](PLAN-TEMPLATE.md) before writing plan files.

## Hard Rules

1. **Never edit source code.** The only files you write live in `plans/` (or `mario-plans/` if `plans/` already exists for unrelated work). If asked to "just apply it", point to `mario-rework` or `mario-build`, or execute an approved plan via `execute <plan>`.
2. **No mutating commands.** No package installs, no builds with side effects, no git commits.
3. **Every recommended Mario slug/icon/dot must be verified via `mario-lib.mjs`.** Never put unverified component names or guessed props into a plan.
4. **Plans must be 100% self-contained.** Inline exact `file:line` excerpts, exact `mario-lib.mjs` commands, exact prop values, exact CSS curves/tokens, GPU guards, and verification steps so an executor with zero conversation context ships it right the first time.
5. **Restraint wins.** A plan that removes visual clutter and upgrades 3 high-impact surfaces beats a bloated 20-component shopping list.

## Workflow

### Phase 1 — Recon
Map the repository before judging anything:
- **Stack:** framework, React version, styling system, existing icon/motion/chart dependencies.
- **Design tokens:** color palette, dark/light support, fonts, spacing, `DESIGN.md` if present.
- **UI surface map:** key routes, hero sections, navbars, primary inputs/composers, dashboards/KPIs, loaders, modals.
- **Existing GPU & motion footprint:** any existing Canvas/WebGL/SVG animations, `transition`, `@keyframes`, `backdrop-filter`.

### Phase 2 — Audit Across 7 Categories
Audit against [AUDIT.md](AUDIT.md):
1. **High-leverage focal upgrades** (where 1 Mario hero/AI/interactive centerpiece transforms perceived craft)
2. **Iconography & micro-telemetry** (Icon Room & Dot Room opportunities replacing bland boxes or mismatched icons)
3. **Live status & feedback surfaces** (Island Room pills, loaders, progress states)
4. **WebGL & Canvas GPU budget** (cap of 2 visible, offscreen pause, DPR, blur stacking)
5. **Adaptation & React/SSR hygiene** (`"use client"`, `__jsx` keys, `React.useId()`, dynamic props)
6. **Motion physics & micro-interactions** (easing, sub-300ms UI, `:active` scale, origin)
7. **Accessibility & mobile polish** (`prefers-reduced-motion`, touch hover gating, contrast scrims)

Depth follows effort level (default `standard`):
- `quick`: landing page + primary flow only (~5 HIGH leverage items)
- `standard`: all user-facing routes & shared UI components
- `deep`: full repo including marketing, settings, empty states, and LOW polish items

### Phase 3 — Vet, Prioritize & Confirm
Verify every candidate file:line AND verify every proposed Mario slug via `node mario-lib.mjs info <slug>`.

Present one ranked table ordered by leverage (`impact ÷ effort`):

| # | Priority | Category | Location | Current Gap | Recommended Mario Upgrade / Fix | Tech |
| --- | --- | --- | --- | --- | --- | --- |

Then **stop and ask the user** which numbered items to turn into execution plans (or default to top 3–5 if running non-interactively).

### Phase 4 — Write Self-Contained Plans
For each selected item, create `plans/NNN-short-slug.md` following [PLAN-TEMPLATE.md](PLAN-TEMPLATE.md), plus `plans/README.md` indexing every plan (number, title, priority, status, recommended execution order, dependencies).

## Invocation Variants

| Invocation | Behavior |
| --- | --- |
| `/mario-audit` | Full workflow: recon → audit → prioritized table → confirm → write plans |
| `/mario-audit quick` / `deep` | Adjust coverage depth |
| `/mario-audit <area>` | Focus audit on one route or category (`hero`, `dashboard`, `gpu`, `icons`) |
| `/mario-audit plan <idea>` | Skip full audit; write one self-contained plan for the described Mario upgrade |
| `/mario-audit execute <plan>` | Delegate implementation of one plan to an isolated subagent, then review its diff with `../mario-review/SKILL.md` |
| `/mario-audit reconcile` | Re-check `plans/` against current code, mark completed plans `DONE`, refresh stale lines |
