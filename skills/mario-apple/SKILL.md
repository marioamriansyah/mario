---
name: mario-apple
description: Build authentic Apple-grade web and app interfaces from scratch using distilled Apple Human Interface Guidelines, developer.apple.com neutral surface architecture, iOS 27 Sketch UI Kit Liquid Glass geometry, SF Pro optical typography, and fluid physics — no external component library required. Use whenever the user asks for Apple design, macOS Tahoe / iOS 27 aesthetics, Liquid Glass UI, Apple Developer polish, or invokes /mario-apple.
---

# Mario Apple — Apple Design-Engineering Craft

Build interfaces that look and feel genuinely authored in Cupertino — straight in the project's own React, Next.js, Vite, Tailwind, or CSS code, **with zero pre-packaged component library dependencies**.

This skill distills four verified primary sources into exact, repeatable engineering rules:
1. **`developer.apple.com` & `developer.apple.com/design/human-interface-guidelines/`** — pure neutral surface stepping, flat `1px` hairlines, editorial whitespace, dual-tier translucent navigation.
2. **`Apple iOS 27 UI Kit` (Sketch)** — exact Liquid Glass multi-layer specular rim geometry, 5-tier fills, glass labels, morphing floating tab bars, wide glass toggles, pill sliders, `34px` pill-button alerts, anchored action sheets, and scroll-edge blur masks.
3. **WWDC *Designing Fluid Interfaces* & *The Details of UI Typography*** — optical size-specific tracking, critically damped springs, 1:1 pointer capture, momentum projection, rubber-banding.
4. **Emil Kowalski's design-engineering discipline** — frequency-based animation (`0ms` for `⌘K`), explicit transition properties (never `transition: all`), `@media (hover: hover) and (pointer: fine)`, `scale(0.97)` press response, and origin-anchored popovers.

---

## 1. Non-Negotiable Visual Discipline (Anti-Slop Rules)

Break any of these and the UI immediately reads as generic AI slop instead of Apple:

- **NEVER paint page backgrounds or generic card containers with decorative blue-purple / indigo-pink radial gradients.** Apple's real sites and OS canvases are strictly **pure neutral**:
  - **Light:** `#ffffff` canvas, `#f5f5f7` secondary sections & stage wells, `#f2f2f7` grouped backgrounds, `#ffffff` elevated cards, `#f3f3f3` global chrome, `rgba(251, 251, 253, 0.82)` translucent local bar.
  - **Dark:** `#000000` pure black canvas, `#111111` / `#161617` secondary bands, `#1d1d1f` flat elevated cards & global chrome, `rgba(22, 22, 23, 0.82)` translucent local bar.
- **Elevate with neutral surface stepping + `1px` hairlines, not heavy drop shadows.**
  - Light card border: `1px solid rgba(0, 0, 0, 0.08)` with whisper shadow `0 1px 2px rgba(0, 0, 0, 0.03)`.
  - Dark card border: `1px solid rgba(255, 255, 255, 0.11)` with **`box-shadow: none`** (flat on `#000000`).
- **Liquid Glass belongs ONLY on the floating functional layer.** Use it for floating tab bars, toolbars, pull-down menus, popovers, alerts, sheets, Dynamic Island, Control Center, and active control knobs. **Never stack glass-on-glass.** Reading views, tables, forms, and settings live on calm opaque grouped surfaces.
- **One primary system accent at a time.**
  - Light: `#0071e3` button fill / `#0066cc` link, `#1d1d1f` primary ink, `#515154` secondary ink, `#6e6e73` tertiary ink.
  - Dark: `#0a84ff` button fill / `#2997ff` link, `#f5f5f7` primary ink, `#a1a1a6` secondary ink, `#86868b` tertiary ink.
  - Semantic status: Apple Green (`#34c759` / `#30d158` dark, `#248a3d` light text), Apple Red (`#ff3b30` / `#ff453a` dark), Apple Orange (`#ff9500` / `#ff9f0a` dark).
- **Physical surfaces stay physically accurate.** If designing a Titanium Card or hardware tile, use matte brushed neutral silver (`#f3f3f6 → #d2d2d8`) or anodized graphite (`#1d1d1f`) with a crisp `1px` top light edge — never rainbow or neon gradients.

---

## 2. Exact Semantic Color & Multi-Layer Liquid Glass Tokens

Drop these tokens directly into the project's stylesheet. Notice the **5-tier fills** (`primary` through `quinary 3%`), **dedicated Liquid Glass labels**, and **multi-layer specular rim shadows** (derived from `Apple iOS 27 UI Kit` Layer Styles — *not* a flat `1px` border):

```css
:root,
[data-theme="light"] {
  color-scheme: light;
  --bg-canvas: #ffffff;
  --bg-secondary: #f5f5f7;
  --bg-grouped: #f2f2f7;
  --bg-elevated: #ffffff;
  --nav-global: #f3f3f3;
  --nav-local: rgba(251, 251, 253, 0.82);
  --nav-active: #e8e8ed;

  /* 5-Tier Translucent Fills */
  --fill-1: rgba(120, 120, 128, 0.2);
  --fill-2: rgba(120, 120, 128, 0.16);
  --fill-3: rgba(118, 118, 128, 0.12);
  --fill-4: rgba(116, 116, 128, 0.08);
  --fill-5: rgba(116, 116, 128, 0.03);

  /* Labels & Hairlines */
  --label-1: #1d1d1f;
  --label-2: #515154;
  --label-3: #6e6e73;
  --label-glass-1: rgba(0, 0, 0, 0.92);
  --label-glass-2: rgba(0, 0, 0, 0.56);
  --separator: rgba(0, 0, 0, 0.1);
  --card-border: rgba(0, 0, 0, 0.08);
  --input-border: #d2d2d7;
  --tint: #0071e3;
  --link: #0066cc;

  /* iOS 27 Liquid Glass — Regular Small (bars, pills, buttons) */
  --glass-small-bg: linear-gradient(180deg, rgba(255,255,255,0.84) 0%, rgba(246,246,248,0.72) 100%);
  --glass-small-shadow:
    inset 0 1px 0 0 rgba(255,255,255,0.96),
    inset 0 -1px 0 0 rgba(255,255,255,0.65),
    inset 1.25px 0 0 -0.75px rgba(0,0,0,0.09),
    inset -1.25px 0 0 -0.75px rgba(0,0,0,0.09),
    0 0 0 0.5px rgba(0,0,0,0.08),
    0 8px 15px 0 rgba(0,0,0,0.06);

  /* iOS 27 Liquid Glass — Regular Large (alerts 34px, sheets, menus) */
  --glass-large-bg: linear-gradient(180deg, rgba(255,255,255,0.86) 0%, rgba(247,247,249,0.78) 100%);
  --glass-large-shadow:
    inset 0 2px 0.5px -1.2px rgba(255,255,255,0.98),
    inset 0 -1px 0 0 rgba(255,255,255,0.55),
    inset 1.25px 0 0 -0.75px rgba(0,0,0,0.09),
    inset -1.25px 0 0 -0.75px rgba(0,0,0,0.09),
    0 0 0 0.5px rgba(0,0,0,0.09),
    0 18px 46px 0 rgba(0,0,0,0.16);

  --glass-active-pill: rgba(0, 0, 0, 0.07);
  --segment-active-bg: #ffffff;
  --ease-fluid: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
}

[data-theme="dark"] {
  color-scheme: dark;
  --bg-canvas: #000000;
  --bg-secondary: #161617;
  --bg-grouped: #111111;
  --bg-elevated: #1d1d1f;
  --nav-global: #1d1d1f;
  --nav-local: rgba(22, 22, 23, 0.82);
  --nav-active: #333336;

  --fill-1: rgba(120, 120, 128, 0.36);
  --fill-2: rgba(120, 120, 128, 0.3);
  --fill-3: rgba(118, 118, 128, 0.22);
  --fill-4: rgba(116, 116, 128, 0.14);
  --fill-5: rgba(255, 255, 255, 0.03);

  --label-1: #f5f5f7;
  --label-2: #a1a1a6;
  --label-3: #86868b;
  --label-glass-1: rgba(255, 255, 255, 0.96);
  --label-glass-2: rgba(255, 255, 255, 0.6);
  --separator: rgba(255, 255, 255, 0.12);
  --card-border: rgba(255, 255, 255, 0.11);
  --input-border: #6e6e73;
  --tint: #0a84ff;
  --link: #2997ff;

  --glass-small-bg: linear-gradient(180deg, rgba(32,32,35,0.84) 0%, rgba(22,22,25,0.78) 100%);
  --glass-small-shadow:
    inset 0 1px 0 0 rgba(255,255,255,0.24),
    inset 0 -1px 0 0 rgba(255,255,255,0.12),
    inset 1.25px 0 0 -0.75px rgba(255,255,255,0.14),
    inset -1.25px 0 0 -0.75px rgba(255,255,255,0.14),
    0 0 0 0.5px rgba(255,255,255,0.14),
    0 10px 22px 0 rgba(0,0,0,0.42);

  --glass-large-bg: linear-gradient(180deg, rgba(36,36,40,0.88) 0%, rgba(24,24,27,0.84) 100%);
  --glass-large-shadow:
    inset 0 1.5px 0.5px -0.5px rgba(255,255,255,0.28),
    inset 0 -1px 0 0 rgba(255,255,255,0.1),
    0 0 0 0.5px rgba(255,255,255,0.14),
    0 18px 46px 0 rgba(0,0,0,0.62);

  --glass-active-pill: rgba(255, 255, 255, 0.13);
  --segment-active-bg: #3a3a3c;
}
```

Apply `backdrop-filter: saturate(180%) blur(14px)` on Small Liquid Glass and `saturate(190%) blur(30px)` on Large Liquid Glass.

---

## 3. SF Pro Dynamic Type & Optical Tracking

Never apply one fixed `letter-spacing` across sizes. Tighten headings negatively as size grows; keep body neutral; open captions slightly; always put `font-variant-numeric: tabular-nums` on prices, KPIs, timers, counters, and slider values.

| Role | Font Family | Size | Line Height | Weight | Tracking |
| --- | --- | --- | --- | --- | --- |
| **Hero Display** | `SF Pro Display` | `40px–48px` | `1.083` | `700` | `-0.003em` to `-0.02em` |
| **Large Title** | `SF Pro Display` | `34px` | `41px` | `700` | `-0.022em` |
| **Section Headline (`h2`)** | `SF Pro Display` | `32px` | `1.125` | `600` | `+0.004em` |
| **Title 2 / Card Headline** | `SF Pro Display` | `20px–22px` | `1.22` | `600` | `-0.014em` |
| **Headline** | `SF Pro Text` | `17px` | `22px` | `600` | `-0.012em` |
| **Body** | `SF Pro Text` | `17px` | `1.47` (`25px`) | `400` | `-0.022em` |
| **Subheadline** | `SF Pro Text` | `15px` | `1.4` | `400` | `-0.012em` |
| **Footnote** | `SF Pro Text` | `13px` | `1.38` | `400` | `-0.006em` |
| **Caption 1 / Footer** | `SF Pro Text` | `12px` | `1.33` | `400` | `-0.01em` |

Stack: `"SF Pro Display", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif` (display) and `"SF Pro Text", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif` (body/UI).

---

## 4. Authentic Apple Layout & iOS 27 Component Blueprints

Hand-craft every control natively in the project using these verified pixel specs:

### Layout Architecture (`developer.apple.com` / macOS Tahoe)
- **Dual-Tier Sticky Nav:** `44px` Global Nav (`--nav-global`, crisp brandmark, `12px` center links, `#0071e3` `24px` pill CTA) + `52px` sticky translucent Local Subnav (`--nav-local`, `backdrop-filter: saturate(180%) blur(20px)`, `21px` semibold section title left, active tab with `1.5px` bottom underline, full-width `1px` bottom keyline).
- **Split-View / Documentation Grid:** Centered `980px–1140px` max width; plain `208px–264px` left navigator sitting **directly on the `#ffffff` / `#000000` canvas** (no heavy floating sidebar card!), `13px`-radius `1px`-outlined `Filter` input (`--input-border`), active rows filled with `--nav-active` (`#e8e8ed` / `#333336`).
- **Cards & Editorial Tiles:** `18px` corner radius (`rounded-[18px]`), flat `.as-material-card` with `1px` hairline, `items-start` on multi-column grids so mixed caption lengths never misalign top edges, text action links in `--link` (`Inspect ›`).
- **Scroll Edge Effects:** Under floating nav or tab bars, render a soft blurred fade mask (`mask-image: linear-gradient(to bottom, #000 58%, transparent 100%)` + `backdrop-filter: blur(12px)`) instead of a hard horizontal border.

### iOS 27 Exact Control Specs (from Sketch UI Kit)
- **Floating Tab Bar + Morphing Search:**
  - Floating **`62px`-tall** Liquid Glass capsule (`padding: 4px`), inner active tab highlight **`54px` tall** (`--glass-active-pill`, concentric radii), optional detached **`54 × 54`** circular Search orb on the right.
  - When Search is activated: the tab capsule collapses into a single **`54 × 54` circular active-tab orb** on the left beside an expanded **`54px` Liquid Glass Search pill** and a detached **`44 × 44` Close (`×`) orb**.
- **Buttons & Floating Toolbars:**
  - Minimum `44px` hit target (`50px` Large filled/bordered, `46px` Large Glass, `44px` Regular, `34px` Small), full capsule (`rounded-full`).
  - Floating glass toolbars are **`44px` tall** with at most **one** prominent tinted CTA and an optional detached **`34 × 34` circular Close (`×`) orb**.
- **Wide Oval Toggle (iOS 27 Switch):**
  - Track: **`64 × 28px`** (`rounded-full`, `#34c759` / `#30d158` when ON, `--fill-1` when OFF).
  - Knob: **`39 × 24px`** pill (`rounded-full`) that stretches to `44px`, scales `1.12`, and shifts into **translucent refracting Liquid Glass** (`backdrop-filter: blur(8px)`) while held down (`onPointerDown`).
- **Pill Glass Slider:**
  - `6px` rounded track + **`37 × 24px` horizontal pill knob** (`rounded-full`) that swells into **`44 × 28px` clear refracting Liquid Glass** while dragged.
- **Segmented Control:**
  - Full-pill track (`--fill-3`, `p-[3px]`) with a measured `useLayoutEffect` sliding active pill (`240ms var(--ease-fluid)`). **Critical contrast rule:** active pill uses `#ffffff` in Light mode and **`#3a3a3c`** (with top `1px` specular rim) in Dark mode so `#f5f5f7` active text stays razor-sharp!
- **iOS 27 Alerts (`34px` Radius + Full-Pill Buttons):**
  - Fixed **`300px` width**, **`34px` corner radius**, **`14px` padding**, Large Liquid Glass (`blur(30px)` + `0 18px 46px` shadow).
  - Action buttons are **`48px`-tall full pills (`rounded-full`)** inside a `gap-2.5` row (`--fill-2` cancel pill + `--tint` or `--red` primary pill) — **never** legacy iOS 15 hairline-divided grid cells!
- **Anchored Floating Action Sheet:**
  - Floats as a **`260px` wide, `26px`-radius** Large Liquid Glass menu anchored directly above or below its triggering button (`transform-origin` facing trigger), with `44px` grouped action rows — not a legacy full-width bottom stack.
- **Inset Grouped Lists:**
  - `18px`-radius card with `52px`-tall rows, `30 × 30px` (`rounded-[8px]`) semantic icon squircles, indented `1px` separators, and right-aligned `.as-tabular` detail values.
- **Rubber-Band Sheets & Modals:**
  - Grabber handle tracks vertical pointer 1:1 via `setPointerCapture`; dragging upward past rest applies logarithmic resistance `rubberband(overshoot, 240, 0.55)`; downward release dismisses if `delta > 110` or `velocity > 0.25 px/ms`.
- **Dynamic Island & Icon Composer:**
  - Dynamic Island cycles `Minimal (132×36)` ↔ `Compact (216×36)` ↔ `Expanded (336×164, radius 38px)` in `#08080a` with `tabular-nums` live status.
  - Icon Composer squircles (`84×84`, `rounded-[21px]`) adapt cleanly across `Default`, `Dark`, `Clear Glass`, and `Tinted`.

---

## 5. Fluid Motion, Micro-Interactions & Accessibility

1. **Press Feedback (Pointer-Down):** `.pressable` animates ONLY explicit properties (`transform 160ms var(--ease-out), background-color 160ms ease, border-color 160ms ease, color 160ms ease`) — **never `transition: all`** — with `:active:not(:disabled) { transform: scale(0.97); }`.
2. **Touch-Safe Hover:** Always gate hover transitions inside `@media (hover: hover) and (pointer: fine)` so touch devices never suffer sticky hover states.
3. **Never Animate From `scale(0)`:** Popovers, pull-down menus, and anchored action sheets enter from `opacity: 0; transform: scale(0.95)` anchored at the trigger edge (`175ms–180ms var(--ease-out)`). Centered alerts enter from `scale(1.05) → 1` (`190ms var(--ease-out)`).
4. **0ms Keyboard Rule:** `⌘K` Spotlight / command palettes open and close in **`0ms` (instant)** with zero fade or scale animation.
5. **Triple Accessibility Media Queries:** Always ship all three in CSS:
   - `@media (prefers-reduced-motion: reduce)` → drop transforms/springs, keep gentle `140ms` opacity fades.
   - `@media (prefers-reduced-transparency: reduce)` → replace Liquid Glass `backdrop-filter` with opaque `--bg-elevated`.
   - `@media (prefers-contrast: more)` → enforce solid `--separator-opaque` card outlines.

---

## 6. Execution Workflow

1. **Inspect the project first** (framework, Tailwind/CSS setup, Light/Dark preference, domain data).
2. **Define the neutral palette & typography tokens** (Section 2 & 3) before touching layout markup — verify zero blue-purple gradients exist anywhere.
3. **Build content first on calm surfaces**, then layer **floating Liquid Glass chrome** sparingly where navigation, search, or transient controls hover above content.
4. **Wire real interactions** (live scrubbing charts, working `SegmentedControl` filters, `0ms` `⌘K` Spotlight, rubber-band `Sheet`, `34px` pill `Alert`, Light/Dark switch with verified Dark-mode contrast on every active pill).
5. **Audit before finishing:** check Light mode AND Dark mode, confirm zero `transition: all`, zero console errors/React warnings, clean top-edge grid alignment, and crisp tabular numbers.
