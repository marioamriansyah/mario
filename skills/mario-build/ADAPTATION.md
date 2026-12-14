# Adapting Mario Components for Production

Use this guide inside `mario-build` to choose between **Mode A (Scaffold + Typed Wrapper)** and **Mode B (Bespoke Rewrite)** and apply every required production guard.

## Mode Selection Matrix

| Component Tech & Size | Recommended Mode | Why |
| --- | --- | --- |
| `WebGL` shader (> 10 KB) where props already expose colors/speed/text | **Mode A: Scaffold + Typed Wrapper** | Preserves complex GLSL & uniform math without transcription bugs while giving clean TS props + GPU guards |
| `Canvas` simulation where props fit your needs | **Mode A: Scaffold + Typed Wrapper** | Fast, zero visual regression, easy to wrap with viewport pause & reduced-motion |
| `CSS` or lightweight `SVG` component (`glow-button`, `jelly-button`, `station-sign`, `glass-tabs`, `upload-card`) | **Mode B: Bespoke Rewrite** | Small, readable markup — rewriting into project Tailwind/CSS variables yields cleaner bundle & full customization |
| Any component where hardcoded palette, layout, or copy must deeply change | **Mode B: Bespoke Rewrite** | Editing minified identifiers is brittle; extract the visual logic cleanly instead |
| Non-React stack (Vue, Svelte, Astro, Vanilla HTML) | **Mode B: Framework Port** | Port the pure Canvas/WebGL/SVG core directly into `onMount` / `<script>` |

## Standard Production Wrapper Pattern (Mode A)

When wrapping a WebGL or heavy Canvas component (`chrome-arcs`, `blend-wave`, `orb-loader`, `gaze-field`), ship a clean typed wrapper with:
1. **Offscreen GPU guard** (`IntersectionObserver`) so offscreen WebGL contexts unmount or pause instead of burning GPU cycles.
2. **Reduced-motion fallback** (`prefers-reduced-motion: reduce`) rendering a calm static gradient or paused frame.
3. **Explicit container bounds** (`relative overflow-hidden`) so the canvas never collapses to `0px`.
4. **Typed props** mapped to the project's brand defaults.

```tsx
"use client";

import * as React from "react";
import { ChromeArcs } from "./mario/chrome-arcs";

export interface HeroBackdropProps {
  className?: string;
  children?: React.ReactNode;
}

export function HeroBackdrop({ className = "", children }: HeroBackdropProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(true);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={hostRef} className={`relative overflow-hidden ${className}`}>
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {reducedMotion ? (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.18),transparent_65%)]" />
        ) : inView ? (
          <ChromeArcs />
        ) : null}
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
```

## Common Pitfalls & Exact Fixes

- **SSR / Next.js hydration error (`window is not defined`):** Add `"use client"` at line 1 and guard `window`/`matchMedia` inside `useEffect`. For WebGL components that touch `window` synchronously on render, load via `next/dynamic(..., { ssr: false })`.
- **Foreground text unreadable over a bright WebGL shader:** Place a subtle dark vignette or radial scrim (`bg-gradient-to-b from-black/30 via-black/45 to-black/80`) between the background layer and foreground copy.
- **Interactive Canvas/WebGL blocking scroll on mobile:** Only attach `pointer-events-none` to decorative backgrounds. For interactive toys/dials, keep explicit `touch-action: pan-y` (or `none` only on the active drag handle) so vertical page scrolling never traps the user.
- **Font mismatch:** Many components inherit `font-family` or set system rounded fonts. Set explicit CSS inheritance or pass the project's display/mono font class on the container so typography stays cohesive across the whole page.
