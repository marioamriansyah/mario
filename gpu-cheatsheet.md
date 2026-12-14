# Mario GPU & Performance Cheatsheet

| Problem | Solution |
| --- | --- |
| Page stutters with multiple hero/card shaders | Cap active WebGL canvases to 1–2 per visible viewport; use SVG/CSS for supporting controls |
| WebGL context lost (`WARNING: Too many active WebGL contexts`) | Unmount or pause offscreen WebGL canvases with `IntersectionObserver` (`rootMargin: "200px"`) |
| Laptop fans spin when tab is in background | Pause `requestAnimationFrame` loops when `document.hidden === true` |
| Retina screen kills shader frame rate | Clamp canvas DPR to `Math.min(window.devicePixelRatio, 2)` |
| Heavy SVG glow filters lag in Safari | Keep `feGaussianBlur` `stdDeviation` ≤ 4 and `glow` ≤ `0.25` on Icon Room SVGs |
| Scrolling past Canvas component janks | Never read layout properties (`offsetHeight`, `getBoundingClientRect`) inside `requestAnimationFrame` |
| React re-renders 60 times/sec during pointer tracking | Write pointer/spring motion directly to `ref.current.style` or a canvas uniform, never `useState` |
| Motion causes discomfort for sensitive users | Honor `prefers-reduced-motion`: render a crisp still frame or gentle opacity fade instead of continuous shader/orbit motion |
| CSS transition drops frames during load | Animate `transform` and `opacity` only — never `width`, `height`, `top`, `left`, or `padding` |
| `transition: all` triggers unintended repaints | Always name exact properties (`transition: transform 200ms var(--ease-out), opacity 200ms var(--ease-out)`) |
| Heavy `backdrop-filter: blur()` stacks slow down scroll | Keep `blur()` ≤ `16px` and avoid nesting blurred layers on top of live WebGL canvases |
