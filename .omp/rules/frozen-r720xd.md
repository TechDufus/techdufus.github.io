---
description: The R720xd post, its figures and its archived sheet change only when Matthew asks for that change
condition:
  - '[\s\S]'
scope: "tool:edit(src/data/lab/snapshots/**), tool:write(src/data/lab/snapshots/**), tool:edit(src/components/drawing/r720xd/**), tool:write(src/components/drawing/r720xd/**), tool:edit(src/components/drawing/post/{fig.ts,BayMap.astro,Pools.astro,TwoCables.astro}), tool:write(src/components/drawing/post/{fig.ts,BayMap.astro,Pools.astro,TwoCables.astro}), tool:edit(src/pages/lab/r720xd.astro), tool:write(src/pages/lab/r720xd.astro), tool:edit(src/pages/lab/r720xd/**), tool:write(src/pages/lab/r720xd/**), tool:edit(src/content/blog/from-hardware-raid-to-zfs.mdx), tool:write(src/content/blog/from-hardware-raid-to-zfs.mdx)"
interruptMode: tool-only
repeatMode: once
---

This file is part of the record of the R720xd as it was on 2026-09-28. NEVER change it in passing, as part of a sync or a refactor.

- Matthew asked for this exact change? Make it, and nothing else.
- Updating the lab? The live data is `src/data/lab/{rack,servers,server,r730-2,stack}.ts`.
- A shared component or style changed how these pages look? Fix it there, so the built pages come out the same.
