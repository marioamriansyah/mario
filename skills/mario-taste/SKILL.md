---
name: mario-taste
description: End-of-session taste loop — collects every visual, component, palette, layout, and motion correction you made during the session and turns each into a permanent rule with its why in DESIGN.md so future agents build to Mario's exact taste automatically.
disable-model-invocation: true
---

# Learning Mario Taste

## Initial Response

If the user runs this skill on its own, with no request attached, reply only with:

> I'm ready to extract every visual, component, and palette correction from this session into permanent rules for `DESIGN.md` — scanning our conversation now.

Otherwise, start on the request.

Every correction you give an agent is taste the agent lacked. If it isn't written down, the next session repeats the exact same mistake. This skill reads the session, extracts every real taste correction, pairs each with its *why*, and proposes crisp rules for `DESIGN.md` (or a lint/token check) — never editing component code and never inventing rules you didn't express.

## Hard Rules

1. **Only the user's taste.** Every candidate rule must trace to something the user explicitly said, edited, rejected, or confirmed in this session. Never add generic best-practice padding.
2. **Never invent a *why*.** If the user gave no reason, write your best candidate marked *inferred* and ask the user to confirm before writing.
3. **Propose, then stop.** Present the report and write **only** what the user approves (`write all`, `write 1, 3`).
4. **A check beats prose.** If a taste rule can be enforced mechanically (banned hex color, required token, max WebGL count, forbidden CSS property), propose a lint/check alongside a one-line rule in `DESIGN.md`.
5. **Write for a fresh agent.** No "like earlier" or "that hero card". Name the exact surface class, Mario component/room preference, palette token, or CSS value.

## Workflow

### Phase 1 — Collect Signals
Scan the full conversation (and file diffs if edits occurred outside agent turns) for all five taste signals:
- **Explicit correction:** `"jangan pakai warna neon ungu, pakai warm amber saja"` / `"too busy, remove the second shader"`
- **Silent edit:** user edited a prop, color, duration, or Mario component choice directly in code
- **Repeated nudge:** `"lebih kalem"` → `"masih terlalu terang"` → `"pas"` (record the final landing state)
- **Rejection / prototype pick:** rejecting a direction or picking Direction 2 over Direction 1 in `mario-prototype`
- **Confirmed non-obvious choice:** `"yes, always use Icon Room accent mode with glow 0 on light backgrounds"`

Skip functional bug fixes and one-off copy edits (`"change headline to Pricing"`).

### Phase 2 — Filter & Generalize
For each signal, ask:
1. Would a fresh agent building a **different screen** in this project make the same mistake? If no → **Skipped**.
2. Does `DESIGN.md` / `AGENTS.md` already cover it? If yes and it failed → **Rewrite stricter** (exact value/token/never); if it contradicts → **Conflict**.
3. Pick the narrowest class level that prevents recurrence (e.g., `"Hero sections"`, `"Dashboard KPI strips"`, `"Icon Room exports"` — neither a single instance nor a broken universal rule).

### Phase 3 — Report & Stop
Present the structured report and wait for approval:

#### Rules to Add
| # | Signal | Proposed Rule | Why | Destination |
| --- | --- | --- | --- | --- |
| 1 | `"terlalu ramai, 1 WebGL aja"` | Limit each viewport to 1 WebGL backdrop; use Mario SVG/CSS for cards and controls | Keeps GPU cool and preserves one unmistakable focal point | `DESIGN.md › GPU & Hierarchy` |
| 2 | Picked `--mode accent --preset blue` | Export all Icon Room icons with `--mode accent --preset blue --glow 0.1` | Keeps icon weight calm and cohesive across dark slate surfaces | `DESIGN.md › Icons & Rooms` |

#### Needs Confirmation
List any *inferred* whys, scope ambiguities (project-only vs. global Mario taste), or conflicts — one line each with your recommendation.

#### Skipped
One line per skipped item and why, so the user can override.

Close with: *"Say `write all` or `write 1, 2`, and confirm any questions above."*

### Phase 4 — Write on Approval
Write only the approved entries into `DESIGN.md` under clear sections (`Hierarchy & GPU`, `Color & Surface`, `Mario Components & Rooms`, `Typography`, `Motion & Interaction`), preserving the date and source quote as an HTML comment:

```markdown
## Mario Components & Rooms

- **Export every Icon Room icon with `--mode accent --preset blue --glow 0.1` and `React.useId()`.**
  Why: keeps icons calm against obsidian cards while guaranteeing zero SVG gradient ID collisions.
  <!-- 2026-12-14: "pakai mode accent biru biar kalem dan konsisten" -->
```

If `AGENTS.md` or `GEMINI.md` does not yet point to `DESIGN.md`, offer to add: `Before building or changing UI, read DESIGN.md.`

## Invocation Variants

| Invocation | Behavior |
| --- | --- |
| `/mario-taste` | Full workflow on current session, stop at report |
| `write all` / `write 1, 3` | Write approved rules into `DESIGN.md` |
| `/mario-taste prune` | Read `DESIGN.md` and propose merges for duplicates, fixes for conflicts, and sharper wording (propose-then-stop) |
