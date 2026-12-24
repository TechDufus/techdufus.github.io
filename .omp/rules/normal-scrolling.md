---
description: Nothing on the site moves with the scroll position
condition:
  - '\b(?:animation|scroll|view)-timeline\b'
  - '\bscroll-snap-type\b'
  - '\b(?:ScrollTrigger|ScrollSmoother|ScrollTimeline|ViewTimeline|locomotive-scroll|lenis)\b'
  - 'addEventListener\(\s*[''"](?:wheel|touchmove)[''"]'
scope: "tool:edit(*.{astro,css,ts,mjs}), tool:write(*.{astro,css,ts,mjs})"
interruptMode: tool-only
repeatMode: after-gap
---

Scrolling here is ordinary, always. A scroll-driven home page was built and thrown out. NEVER pin, morph, scrub or snap anything by scroll position.

Motion plays once, when its thing first comes into view (`[data-enter]`, `src/scripts/enter.ts`) or is opened, or it drifts quietly on its own clock. Reduced motion holds it still.
