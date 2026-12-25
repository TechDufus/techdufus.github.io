---
description: The live lab pages and drawings show no dates
condition:
  - '\bdate(?:=|:\s*)[''"]20\d\d-'
  - '\b(?:since|until|SINCE|UNTIL) 20\d\d\b'
  - '<time\b'
scope: "tool:edit(src/pages/lab.astro), tool:write(src/pages/lab.astro), tool:edit(src/pages/lab/{rack,servers,r730,r730-2,stack}.astro), tool:write(src/pages/lab/{rack,servers,r730,r730-2,stack}.astro), tool:edit(src/components/drawing/{rack,servers,r730,r730-2,stack}/**), tool:write(src/components/drawing/{rack,servers,r730,r730-2,stack}/**)"
interruptMode: tool-only
repeatMode: after-gap
---

Matthew had every date taken off the lab. NEVER bring one back: not in a title block, a revision table, a label or the changelog list.

- A revision is `{ rev, desc }`, and the table's order is the history.
- `date` on a `labSpec.changelog` entry stays. It isn't shown; it places the entry's peak in the land.
- Posts keep their dates, and so does the R720xd record (rule `frozen-r720xd`).
