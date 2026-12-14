---
name: apple-system
description: Build authentic Apple Human Interface Guidelines (HIG) web and app interfaces with the Apple System component library — Liquid Glass materials, semantic Light/Dark system colors, SF Dynamic Type, 40 SF-style vector symbols, origin-anchored menus & popovers, rubber-band sheets, Dynamic Island, Control Center, widgets, and Icon Composer appearances. Use whenever the user asks for Apple System, Apple HIG design, Liquid Glass UI, macOS/iOS-grade components, or clean Apple-native interfaces.
---

# Apple System — Human Interface Guidelines Component Library

Build interfaces grounded directly in Apple's official design system (`developer.apple.com/design/human-interface-guidelines/`): **Clarity, Deference, Depth**, **Liquid Glass** on the floating functional layer, **Semantic System Colors** across Light & Dark appearances, **SF Dynamic Type** optical tracking, and **physical, interruptible motion**.

Unlike decorative shader galleries, **Apple System** ships clean, unminified, strictly typed React + TypeScript (`.tsx`) modules and zero-dependency CSS tokens (`apple-system.css`).

## Locate & Run the Apple System CLI

Resolve `mario-lib.mjs` once:
- Global Antigravity plugin: `C:\Users\M\.gemini\config\plugins\mario\bin\mario-lib.mjs` (or `~/.gemini/config/plugins/mario/bin/mario-lib.mjs`)
- Sibling / repo checkout: `./bin/mario-lib.mjs`

```bash
# 1. Browse all 19 HIG modules across 6 categories
node "<path-to>/mario-lib.mjs" apple-list
node "<path-to>/mario-lib.mjs" apple-list --section materials

# 2. Inspect HIG rule, exported TypeScript symbol, and JSX usage for one module
node "<path-to>/mario-lib.mjs" apple-info liquid-glass-surface
node "<path-to>/mario-lib.mjs" apple-info apple-sheet

# 3. Scaffold CSS tokens + specific module (or the entire Apple System kit) into a project
node "<path-to>/mario-lib.mjs" apple-copy --tokens src/styles
node "<path-to>/mario-lib.mjs" apple-copy floating-tab-bar src/components/apple --use-client
node "<path-to>/mario-lib.mjs" apple-copy --all src/components/apple --use-client
```

## What Ships in Apple System (6 HIG Categories)

| HIG Category | Source Module | Exported Components |
| --- | --- | --- |
| **Tokens & Symbols** | `apple-system.css`, `AppleIcon.tsx` | Semantic Light/Dark variables, 10 Apple system tints (`blue`..`yellow`), Dynamic Type scale, `AppleIcon` (40 SF-style vector symbols in `regular`/`medium`/`semibold` weights) |
| **Liquid Glass & Materials** | `LiquidGlass.tsx` | `LiquidGlassSurface` (`regular`, `thick`, `stained`, `clear`), `InsetGroupedList`, `InsetListRow` |
| **Menus & Actions** | `MenusAndActions.tsx` | `AppleButton` (`filled`, `tinted`, `gray`, `plain`, `glass`, `stainedGlass`, `destructive`), `SegmentedControl` (measured sliding pill), `PullDownMenu`, `FloatingGlassToolbar` |
| **Navigation & Search** | `NavigationAndSearch.tsx` | `FloatingTabBar` (Liquid Glass capsule + detached search orb), `SearchField` (clear + scope bar), `SpotlightPalette` (`⌘K`, `0ms` open/close), `LargeTitleNavPreview` (scroll-edge collapse) |
| **Selection & Input** | `SelectionAndInput.tsx` | `AppleSwitch` (tactile thumb stretch), `AppleSlider` (thumb swells into Liquid Glass on drag), `Stepper`, `AppleTextField`, `TokenField`, `ColorWell` + `APPLE_SYSTEM_TINTS` |
| **Presentation** | `Presentation.tsx` | `AppleSheet` (1:1 pointer drag + upward rubber-band + flick velocity dismiss), `AppleAlert`, `ApplePopover` (origin-anchored), `NotificationBanner` |
| **Status & System** | `StatusAndSystem.tsx` | `DynamicIsland` (`minimal` ↔ `compact` ↔ `expanded`), `ControlCenterModule` (2×2 quad + vertical glass sliders), `ActivityRingsWidget`, `WeatherWidget`, `ActivitySpinner`, `LinearProgressBar`, `IconComposerPreview` (`default` / `dark` / `clear` / `tinted`) |

## Non-Negotiable Apple HIG Rules

Follow these 7 rules on every screen built with **Apple System**. Violating any of them breaks the Apple feel immediately:

### 1. Liquid Glass Belongs ONLY on the Floating Functional Layer
- Reserve `.as-liquid-glass` / `<LiquidGlassSurface>` for **floating navigation chrome and transient controls** hovering above content: tab bars, toolbars, sidebars, pull-down menus, popovers, Dynamic Island, Control Center modules, and active slider thumbs.
- **Never stack glass-on-glass.** Putting a Liquid Glass card inside a Liquid Glass panel turns blurry and muddy. Inside a glass toolbar or popover, controls use subtle semantic fills (`--as-fill-tertiary`) or tint highlights — not a second backdrop filter.
- **Content lives on calm grouped surfaces.** Reading views, tables, forms, and settings rows belong on `--as-bg-primary` / `--as-bg-grouped` with `<InsetGroupedList>` (`--as-bg-grouped-elevated`). Deference lets content own the contrast budget.

### 2. Pure Neutral Canvases & Semantic System Colors (NEVER Blue-Purple AI Gradients)
- **Never paint page backgrounds or generic card containers with decorative blue-purple/indigo-pink radial gradients.** Apple Developer (`developer.apple.com`) and the HIG site strictly use pure neutral surface stepping:
  - **Light:** `#ffffff` canvas, `#f5f5f7` secondary/stage surfaces, `#ffffff` elevated cards with `1px solid rgba(0,0,0,0.08)` hairlines, `#1d1d1f` primary ink, `#515154` secondary ink, `#0071e3` button fill / `#0066cc` links.
  - **Dark:** `#000000` canvas, `#111111` / `#161617` secondary surfaces, `#1d1d1f` elevated cards with `1px solid rgba(255,255,255,0.11)` hairlines and **no heavy drop shadows**, `#f5f5f7` primary ink, `#a1a1a6` secondary ink, `#0a84ff` button fill / `#2997ff` links.
- Wire `data-apple-theme="light"` or `data-apple-theme="dark"` on `<html>`, choose **one** `--as-tint`, and gate hover effects behind `@media (hover: hover) and (pointer: fine)` with explicit transition properties (never `transition: all`).

### 3. SF Dynamic Type & Optical Tracking
- Apply the Dynamic Type scale classes so optical letter-spacing tightens at display sizes and opens at caption sizes:
  - `.as-large-title` (`34px`, `-0.022em`, bold) → `.as-title-1` (`28px`) → `.as-title-2` (`22px`) → `.as-title-3` (`20px`)
  - `.as-headline` (`17px`, semibold) & `.as-body` (`17px`, `-0.011em`)
  - `.as-callout` (`16px`), `.as-subheadline` (`15px`), `.as-footnote` (`13px`), `.as-caption-1` (`12px`), `.as-caption-2` (`11px`, `+0.006em`)
- Any live readout (timers, slider percentages, counters, metrics) **must** use `.as-tabular` (`font-variant-numeric: tabular-nums`) so digits never jitter horizontally.

### 4. Hit Targets & Immediate Tactile Feedback
- Every interactive control (`AppleButton`, `InsetListRow`, menu trigger, tab item, icon button) must maintain at least a **44×44pt** hit target (or `36px` minimum on dense desktop toolbars with generous padding).
- Press feedback happens in `120ms` via `--as-ease-spring` (`scale(0.965)` on buttons, thumb widening on `AppleSwitch`, Liquid Glass thumb expansion on `AppleSlider`).

### 5. Origin-Aware Menus & Direct-Manipulation Modality
- **Popovers and Pull-Down Menus** emerge from the exact button that spawned them (`transform-origin` anchored to the trigger edge, `scale(0.92) → 1`), never from screen center.
- **Sheets (`AppleSheet`)** track finger/pointer drag 1:1, apply logarithmic rubber-band resistance (`c = 0.55`) when pulled past the top rest point, and dismiss on downward flick velocity (`> 0.55 px/ms`) or drag threshold.
- **Alerts (`AppleAlert`)** interrupt flow only for high-stakes decisions, keep 1–2 concise actions, and highlight destructive choices in `--as-red`.

### 6. Frequency Determines Animation (`0ms` Keyboard Rule)
- High-frequency keyboard actions executed dozens of times a day — specifically **`SpotlightPalette` (`⌘K`)** — open and close in **`0ms` (instant)** with zero fade/scale lag. Save spring transitions for spatial mode shifts (`DynamicIsland`, `AppleSheet`, `SegmentedControl`).

### 7. Automatic Accessibility Adaptation
- Keep `apple-system.css` loaded unmodified: it automatically disables spring movement under `@media (prefers-reduced-motion: reduce)`, replaces translucent glass with opaque elevated surfaces under `@media (prefers-reduced-transparency: reduce)`, and strengthens hairline borders under `@media (prefers-contrast: more)`.

## Implementation Workflow

1. **Import Tokens Once at the App Entry:**
   ```tsx
   import "./styles/apple-system.css";
   ```
2. **Set Root Theme & Tint Attributes:**
   ```tsx
   <div data-theme={appearance} data-tint={accentTint} className="min-h-screen bg-[var(--as-bg-grouped)] text-[var(--as-label-primary)]">
     {/* App chrome & content */}
   </div>
   ```
3. **Compose Content vs. Chrome Cleanly:**
   - Put primary views inside `max-w-5xl` containers using `<InsetGroupedList>`, `.as-material-card`, `<SegmentedControl>`, and semantic typography.
   - Float `<FloatingGlassToolbar>` or `<FloatingTabBar>` above the scroll container with subtle scroll-edge separation.
   - Add `<SpotlightPalette>` wired to `⌘K` / `Ctrl+K` whenever the app has searchable destinations or commands.
4. **Verify Both Appearances:**
   - Check Light mode, Dark mode, and a vibrant backdrop behind any `<LiquidGlassSurface>` to confirm text contrast and specular edge clarity before finishing.
