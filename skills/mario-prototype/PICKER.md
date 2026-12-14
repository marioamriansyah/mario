# The Mario Prototype Picker

The picker's look is **fixed harness chrome**, never a design decision. Copy the structure, CSS, and keyboard contract below verbatim so it reads consistently across every project and never competes with the Mario components being evaluated.

Dark floating glass sits cleanly over light, dark, and WebGL surfaces alike.

## Markup

```html
<nav class="mario-picker" aria-label="Mario prototype directions">
  <span class="mario-picker-highlight" aria-hidden="true"></span>
  <button class="mario-picker-item" data-active aria-current="true">Obsidian Chrome</button>
  <button class="mario-picker-item">Tactile Studio</button>
  <button class="mario-picker-item">Telemetry Pulse</button>
  <span class="mario-picker-divider" aria-hidden="true"></span>
  <button class="mario-picker-item mario-picker-replay" aria-label="Replay variant (R)">↻</button>
</nav>
```

## Styles

```css
.mario-picker {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2147483647;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(10, 10, 12, 0.84);
  -webkit-backdrop-filter: blur(12px) saturate(1.4);
  backdrop-filter: blur(12px) saturate(1.4);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.09) inset,
    0 8px 24px rgba(0, 0, 0, 0.28),
    0 2px 6px rgba(0, 0, 0, 0.14);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 13px;
  line-height: 1;
  -webkit-font-smoothing: antialiased;
  user-select: none;
  -webkit-user-select: none;
}

.mario-picker-highlight {
  position: absolute;
  top: 4px;
  left: 0;
  height: 28px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.13);
}

.mario-picker[data-ready] .mario-picker-highlight {
  transition:
    transform 250ms cubic-bezier(0.23, 1, 0.32, 1),
    width 250ms cubic-bezier(0.23, 1, 0.32, 1);
}

@media (prefers-reduced-motion: reduce) {
  .mario-picker[data-ready] .mario-picker-highlight {
    transition: none;
  }
}

.mario-picker-item {
  position: relative;
  display: flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: rgba(255, 255, 255, 0.56);
  font: inherit;
  cursor: pointer;
  white-space: nowrap;
  transition:
    color 150ms ease-out,
    transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
}

@media (hover: hover) and (pointer: fine) {
  .mario-picker-item:hover {
    color: rgba(255, 255, 255, 0.88);
  }
}

.mario-picker-item:active {
  transform: scale(0.97);
}

.mario-picker-item:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.45);
  outline-offset: 2px;
}

.mario-picker-item[data-active] {
  color: #ffffff;
}

.mario-picker-divider {
  width: 1px;
  height: 16px;
  margin: 0 4px;
  background: rgba(255, 255, 255, 0.12);
}

.mario-picker-replay {
  padding: 0 10px;
  font-size: 14px;
}

.mario-picker[data-position="top"] {
  bottom: auto;
  top: 24px;
}
```

## Rules & Behavior Contract

1. **Instant variant swap; smooth pill slide.** Switching variants has zero transition so comparison feels immediate (100+/session action). Only the picker's active pill glides smoothly (`250ms cubic-bezier(0.23, 1, 0.32, 1)`).
2. **Unmount inactive variants.** Always render only the active variant (with a `key={`${activeIndex}-${replayCount}`}` in React) so WebGL contexts are released cleanly and entrance animations replay cleanly on `R`.
3. **Keyboard wiring:**
   - `1–N`: switch to variant `N`
   - `←` / `→`: previous / next variant (wrapping)
   - `R`: increment `replayCount` to remount the current variant
   - Ignore keys when focus is inside `INPUT`, `TEXTAREA`, `SELECT`, or `contentEditable`, or when `Ctrl`/`Meta`/`Alt` is held.
4. **URL persistence:** Read `?v=1..N` on mount and update via `history.replaceState` on switch so browser reloads stay on the selected direction.
5. **Top override:** Only set `data-position="top"` when the evaluated UI occupies the bottom-center (docks, drawers, bottom navbars).
