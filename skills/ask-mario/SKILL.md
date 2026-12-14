---
name: ask-mario
description: Ask which Mario skill or flow fits your UI task. A router over every skill in the Mario suite.
disable-model-invocation: true
---

# Ask Mario

## Initial Response

If the user runs this skill on its own, with no request attached, reply only with:

> I'm ready to point you to the right Mario skill or workflow for your UI — describe what you're building, reworking, or reviewing.

Otherwise, start on the request.

Before stating what a skill does or recommending one, read that skill's `SKILL.md`: the summaries here are for orientation only. Then recommend **one** skill (or one short sequence) for the user's situation, say why in a sentence, and name the skill they'd reach for next. Don't dump the entire map back at them.

A **flow** is a path through Mario's skills. Most UI work travels one **main flow**, from idea to shipped. Some skills handle **rework & upkeep** on an existing codebase, and **`mario-craft`** sits underneath everything as the core craft philosophy.

## The Main Flow: Idea → Ship

1. **Not sure which direction feels right?** Detour through **`/mario-prototype`**. It builds 3 genuinely different live directions using distinct Mario library components behind a fixed glass switcher (`1–N`, `←/→`, `R`), then promotes the winner into real code and cleans up.
2. **Pick the exact piece.** Run **`/mario-pick`** to match a UI role ("hero background", "AI prompt bar", "nav pill", "health metric strip", "settings icon") to **one** verified fit from Mario's 403 components, 144 icons, or 116 circular dots via `mario-lib.mjs`.
3. **Build & adapt it cleanly.**
   - **`/apple-system`** when building clean, authentic Apple Human Interface Guidelines (HIG) interfaces — Liquid Glass floating bars, semantic Light/Dark system colors, SF Dynamic Type, origin-anchored menus & popovers, rubber-band sheets, Dynamic Island, Control Center, widgets, and Icon Composer appearances (clean TypeScript + CSS tokens).
   - **`/mario-build`** for any component from the 403-component WebGL/Canvas/SVG library: chooses drop-in scaffold vs. bespoke rewrite, fixes React keys/`"use client"`/types, maps project tokens, enforces `prefers-reduced-motion`, and guards GPU budgets.
   - **`/mario-rooms`** when building with Mario's themed rooms: **Icon Room** (144 layered gradient icons), **Dot Room** (116 circular micro-widgets), **Island Room** (39 live activity pills), or **Sakura Room** (13 Japanese editorial pieces).
4. **Verify before calling it done.** Run **`/mario-review`** to audit the UI against Mario's 10 non-negotiable craft & GPU standards. Default to flagging; approval is earned.
5. **Lock in your taste.** Run **`/mario-taste`** at the end of the session, before clearing context: it captures every visual, component, and palette correction you made and writes permanent rules with their *why* into `DESIGN.md`.

## Rework & Upkeep: Existing Codebases

Run these when an app already exists and looks generic, cluttered, or janky:

- **Upgrade or rework an existing app with Mario components** → **`/mario-rework`**. Maps the stack and tokens, selects the 1–3 highest-leverage surfaces, removes boilerplate noise, and wires cohesive Mario pieces without breaking existing functionality.
- **Survey a whole repo before touching code** → **`/mario-audit`**. Read-only: audits UI surfaces and GPU/motion budgets, then writes prioritized, self-contained Mario plans under `plans/` that any agent can execute.

## Reference Underneath

- **`/mario-craft`** — Mario's core design-engineering philosophy: focal-piece restraint, GPU frame budgets, palette cohesion, motion craft, and the invisible details that separate bespoke interfaces from generic AI slop. The fallback whenever no narrower Mario skill fits.

## Common Situations

| You say | Reach for |
| --- | --- |
| "Build an Apple HIG / Liquid Glass interface using Apple System" | `/apple-system` |
| "Rework this project using Mario components" | `/mario-rework` |
| "Give me 3 different hero/card directions to compare live" | `/mario-prototype` |
| "Which Mario component fits a pricing toggle / AI prompt / loader?" | `/mario-pick` |
| "Add and adapt `glow-prompt` into my Next.js app" | `/mario-build` |
| "Build a dashboard strip with circular dot widgets and matching icons" | `/mario-rooms` |
| "Make a Japanese / Sakura themed microsite" | `/mario-rooms` → `/mario-build` |
| "Review my Mario UI and WebGL performance before I ship" | `/mario-review` |
| "Audit this repo and plan where Mario components help most" | `/mario-audit` |
| "Remember my palette and layout preferences for next session" | `/mario-taste` |
| "Help me polish this component / make it feel right" | `/mario-craft` |
