# Site map and recipes

Which data each lab page follows, the copy that follows nothing, and how to edit both.

## Data and who follows it

| Data | What it holds | Follows it automatically |
|---|---|---|
| `src/data/lab/stack.ts` | Sheet 03: three layers → groups → items, each `running` or `planned`, with a `card`. Line 1 is the sync marker. | Sheet 03 (`src/components/drawing/stack/*` via `model.ts`) on `/lab/stack/` and the "Layer by layer" list under it; "What runs on it" on `/lab/` (`stack/StackExcerpt.astro`: a box and a name per item, each layer's `title` and `purpose`); the stack thumb on `/lab/` (`rack/SheetThumb.astro`) and on the Sheet 03 card at the end of the AI operator post (`post/SheetLink.astro`); the VMs and the Proxmox version on Sheet 02 |
| `src/data/lab/rack.ts` | Sheet 01: the cabinet, devices (top-down U), shelves, links, the `/lab/` role list | Sheet 01 on `/lab/rack/` and its lazy views `/lab/rack/views/`; the cabinet excerpt on `/lab/` and the names beside it (`devicesByRole`); "11U used, 13U waiting for a bad idea" (`derived.uUsed`, `derived.uFree`) on `/lab/`, `/lab/rack/` and the home page's lab screen; the lit units of the tallest rack in the `racks` land (`uMap`, through `src/lib/land/data.ts`) on `/lab/` and the home page; the link speeds in the words under Sheet 01; the cabinet thumb; the fronts, names and positions on Sheet 02 |
| `src/data/lab/servers.ts` | Sheet 02: the four machines that run things (`r730`, `r730-2`, `mini`, `rpi-4b`): job, CPU, cores, threads, memory, storage, OS, what runs on it. The R730's numbers come from `server.ts`, the R730-2's from `r730-2.ts`, the Proxmox version and the VMs on each host from `stack.ts` (a VM is on the R730 unless it has `on: 'r730-2'`), names and positions from `rack.ts`; the Mac mini's and the Pi's numbers are written here | Sheet 02 on `/lab/servers/` (drawing, schedule, cards, the four in words under it); the machine, core and memory line on `/lab/` (`totals`); the machine and core line on the home page's lab screen (`machines`); the links to 02A and 02B on `/lab/` (`sheet`). The servers thumb reads `rack.ts` |
| `src/data/lab/server.ts` | Sheet 02A: the R730 (16 front bays, drives, pools, the PERC H730P Mini in HBA mode, risers, NICs, internal parts) | Sheet 02A on `/lab/r730/` and its lazy views `/lab/r730/views/`; the R730's row on Sheet 02; the kit excerpt `r730/R730Excerpt.astro` (not placed on any page); pools, threads, memory, controller and drive count on Sheet 03; the core and memory totals on `/lab/` and the home page, through `servers.ts` |
| `src/data/lab/r730-2.ts` | Sheet 02B: the second R730, "R730-2" on the site (8 front bays numbered 0–7 left to right in the `bays-0-7` zone, four drives, two pools, the PERC H730 Mini in HBA mode, CPUs, the DIMMs and their sockets, the GPU, NICs and the uplink from `rack.ts` `links`, PSUs, internal parts) | Sheet 02B on `/lab/r730-2/` (drawing, cards, the facts, the pools); the R730-2's CPU, threads, memory and storage on Sheet 02; the same totals, through `servers.ts` |
| `src/data/lab/snapshots/` | The R720xd as it was on 2026-09-28 (its own `server-…` and `types-…`) | Only the R720xd post, its figures and the archived `/lab/r720xd/`. NEVER edit it in a sync (rule `frozen-r720xd`) |
| `src/data/lab/types.ts` | Unions and shapes (`DeviceId`, `DriveId`, `PoolId`, `CardLines`, `Status`) | type-checks all of the above |
| `labSpec` in `src/data/site.ts` | `lastRevised`, `drawings.sheets` (title, link, `note`, `thumb`), `changelog`, the desk (`workstation`) | `/lab/`: "Drawn to spec" (`drawings.sheets`), "How it got here" (`changelog`), the page `description` (`lastRevised`). The Sheet 03 card in the AI operator post (its title and `note`). Every `range` land: a peak per changelog day (`src/lib/land/data.ts`). |

Hand-written copy that does **not** follow the data. Re-read it after every sync and fix what's
no longer true:

- `src/pages/index.astro`: "One cabinet" on the lab screen. The numbers around it are computed.
- `src/pages/lab.astro`: the opening's `lead` ("A small data center in my house. …"), "One of these
  you can try yourself." (Dash, coloured and linked by id in `PRODUCTS`,
  `src/components/drawing/stack/StackExcerpt.astro`) and the page `description`.
- `src/components/projects/OmpCloud.astro` and `Dash.astro`: anything about running it in the lab.
- `src/pages/lab/rack.astro`: "What’s plugged into what" (what hangs off the gateway; one speed,
  the R730's link's, stands for both servers, the Mac mini and the Pi) and the page `description`.
- `src/pages/lab/servers.astro`: the line under the title ("Four machines do the work. Two Dells run
  Proxmox, …") and the page `description`.
- `src/pages/lab/r730.astro`: the line under the title, the end of `quip` ("The bad ideas have to
  fit in fewer slots now.") and the page `description`.
- `src/pages/lab/r730-2.astro`: the line under the title, the end of `quip` ("The GPU is on trial,
  …") and the page `description`.
- `src/pages/lab/stack.astro`: the line under the title ("Nothing dashed.") and the page
  `description`.
- `labSpec.drawings.sheets[].note` in `src/data/site.ts`. If something goes `planned` again,
  "Nothing dashed" goes from the Sheet 03 note and from `stack.astro`.
- `src/content/docs/setup.md`: the "Homelab" section, which links the sheets by name.
- The sheet `desc` props (the SVG's text description): Sheet 01 in
  `src/components/drawing/rack/CabinetSheet.astro` and the `/lab/` excerpt's in
  `rack/CabinetExcerpt.astro` (both list every device and U), Sheet 02A in
  `src/pages/lab/r730.astro` (its drive and pool counts), Sheet 03 in
  `src/components/drawing/stack/StackSheet.astro` (the Talos node and standalone VM counts, which
  VMs are on the R730-2, "an apps storey of running apps"). Sheet 02's is built from `servers.ts`.
- `server.ts` cards that mention the stack: `memory.card` ("three Talos nodes at 24 GiB each"),
  the `fast` drives' cards ("the Talos nodes included").
- Cards that name the second host: `stack.ts` `zfs`, `proxmox`, `rpi`, `r730-2`, `robomp`,
  `local-llm` and `ci-2`; `rack.ts` `r730-2` and `udm-pro` (what is wired to the gateway; NEVER a
  port number or position).
- The numbers written out in `servers.ts` for the Mac mini and the Pi, and in `r730-2.ts` for the
  R730-2 (they repeat what `rack.ts` and `stack.ts` cards say: change them together).
- The `stack.ts` header comment ("`status` is as of YYYY-MM-DD").

## Editing the data

### Cards (every clickable thing)

`card: { title, kind?, lines }` with 1–4 short lines. `lines` is the `CardLines` tuple in
`types.ts`, so a fifth line fails `npm run check`. What it is, in the owner's voice; no
telemetry, dates of measurement, firmware or serials. For planned things the drawing appends
" · planned" to `kind` itself (`kindOf` in `stack/model.ts`): don't write it.

### Flip or add a platform item (`stack.ts`, layer `kubernetes`, group `platform`)

```ts
// planned → running: set status, add the version (and put it in the title)
{
  id: 'cert-manager',
  name: 'cert-manager',
  what: 'Certificates',
  status: 'running',
  version: '1.21',
  card: { title: 'cert-manager 1.21', kind: 'Certificates', lines: ['Issues and renews certificates.'] }
},
```

- New item: add it where it reads naturally; ids are kebab-case and unique across the whole
  stack (no load-time check; they become part and card ids, and must not start with `c-`, which
  the cluster plan uses). Balloon numbers are derived (layer order, running before planned inside
  each group, an empty group's card in that group's place), so every number after it shifts:
  expected. Never hard-code a number.
- `name` is the fixture lettering: it must fit two lines of 14 characters, or the drawing falls
  back to `card.title` (the observability item's long name draws as "Observability"). `/lab/` prints
  the `name` in full.
- `what` is one short phrase: the line on `/lab/stack/`.
- Gone: delete the item. Don't delete `cilium` or `proxmox-csi`: the drawings draw them by id
  (`drawing-limits.md`).

### Add an app (group `apps`)

```ts
// an item of the `apps` group; `version` is the app's own major.minor
{
  id: 'gatus',
  name: 'Gatus',
  what: 'Status page and uptime checks',
  status: 'running',
  version: '5.37',
  card: { title: 'Gatus 5.37', kind: 'Status page', lines: ['Checks that everything answers.'] }
},
```

- The group holds eight apps (Headlamp, Homepage, Gatus, Zot, Dash, Plex, Seerr, and Radarr and
  Sonarr as one item): two full rows of fixtures on Sheet 03's top storey. A ninth starts a third
  row, which is too many (`drawing-limits.md`).
- The group's `card` ("Nothing decided yet…") only exists while the group is empty. The check at
  the bottom of `stack.ts` throws if an empty group has no card, so put it back if the last app
  ever goes.
- Keep Sheet 03's `desc` ("an apps storey of running apps") in step.

### Add or flip a standalone VM (group `standalone`, e.g. `robomp`)

```ts
{
  id: 'robomp',
  name: 'robomp',
  what: 'The oh-my-pi GitHub bot',
  status: 'running',
  vm: { vcpu: 4, ramGiB: 8, diskGB: 100, pool: 'fast' }, // illustrative: copy the built tofu resource
  card: { title: 'robomp', kind: 'Standalone VM', lines: ['The oh-my-pi GitHub bot, in its own VM.', '4 vCPU, 8 GiB RAM, 100 GB on fast.'] }
}
```

Running needs its tofu resource and `docs/architecture.md` describing it; sizes come from the
resource, never an estimate. The pavilion letters the name over lines of 9 characters and `what`
over lines of 12, and holds two lines of each at most: keep both short (`ci-1` and `local-llm`
are the examples). It draws as a pavilion beside the cluster on the VM floor, which holds only so
many (`drawing-limits.md`). A VM that runs on the R730-2 takes `on: 'r730-2'` and no `vm` (`VmSize.pool`
names the R730's pools only; its size goes in the card): it draws on the R730-2's building instead
(`robomp`, `local-llm` and `ci-2` today), which holds four, stacked.

### Change the Talos node count or size (`talos-nodes`)

Set `count` and `vm` from `infra/tofu/talos.tf` (`nodes` map size; `cores`;
`memory.dedicated / 1024`; `disk.size`; the datastore's pool), and `version` from
`talos_version`. Then update the card title (`Talos nodes ×3`) and its first two lines, Sheet 03's
`desc`, and `server.ts` `memory.card`. The section, plan, dimensions and the `/lab/` excerpt (a box
per node) follow. Check `drawing-limits.md` first.

### Hardware (`server.ts`, `rack.ts`, `types.ts`)

`server.ts` is the R730. The chassis geometry (`dims`, `panels`, `internal`) comes from Dell's
manuals and is never guessed; `internal` lists only parts the manuals state, in order, with no
coordinates.

- **Drives**: add the id to `DriveId` in `types.ts`; add a `drives` entry (`bay` 0–15: the R730
  has front bays only and no rear ones; card `kind` like `Bay 5 · SATA SSD`). `pool` is the pool
  it belongs to and is omitted for a spare in no pool; `role: 'spare'` marks a spare: with a
  `pool` it is that pool's hot spare (the `fast` spare in bay 0), without one it just sits in the
  server (none today: the two that did went to the R430, and are now the R730-2's `data` pool; card `kind` ends in ` · spare`, and
  Sheet 02's legend, glance row and pools tree show such spares only when there are some). Bays are derived
  (`bays.front` is 16; the empty ones draw as empty carriers). `server.ts` throws at load when a
  drive is outside 0–15 or two share a bay, when a drive has neither a `pool` nor `role: 'spare'`,
  when a pool's `bays` aren't its data drives' bays in order or its `spares` aren't its hot
  spares' bays, and when the front panel's bay zones in `rack.ts` don't add up to 16 carriers.
  Update the pool's `usableGiB` and card from the inventory and the pools table in
  `docs/architecture.md`.
- **Pools**: a new pool needs the id in `PoolId`, a `.pool-<id>` colour in
  `src/styles/drawing.css`, the `LineKey` union in `src/components/drawing/LineKey.astro`, and the
  legend in `src/pages/lab/r730.astro`. The stack's footings size themselves from `usableGiB`.
  (`POOL_CLASS` in `post/fig.ts` belongs to the frozen post: leave it.)
- **Controller, CPUs, memory, NICs**: edit the matching block. The controller is the PERC H730P
  Mini in HBA mode (`controller.mode`); there is no `before`, `removed`, `swapDate` or cable
  data any more: the R720xd's swap lives only in the frozen snapshot and in Sheet 02's history tab.
- **Cabinet devices** (`rack.ts`): add the id to `DeviceId`; add the device to `devices` in
  top-to-bottom order. Rails count from the top: `at(8, 9)` is U8–9, `at(10)` is U10, and
  `top ≤ bottom`. Load-time checks in `rack.ts` throw on: a duplicate id; a racked device whose
  `card.kind` doesn't end with its U label (`'NAS · U8–9'`, en dash); overlapping U ranges; a
  non-shelf device missing from `listed` (the `/lab/` names and Sheet 01's schedule). Shelf items use
  `{ kind: 'shelf', shelf, x }` (mm from the shelf's left edge; it throws when two things stand in
  the same place), plus
  `atop: '<id>'` when the thing stands on another shelf item instead of on the tray (the Pi and
  the ONT on the thin client) and `back: <mm>` when it is set further back than its neighbours (the
  PoE injector). `links` are documented links only: which box, never which port (the type has no field for one). A machine that runs
  things also gets a row in `servers.ts` and `sheetHref: '/lab/servers/'`. A device on the rails
  changes the lit units in the land: redraw the pictures ("The still pictures and share cards").

## Revisions

| Sheet | Revision table, REV, date |
|---|---|
| 01 · The cabinet | `src/components/drawing/rack/CabinetSheet.astro` (`rev`, `date`, `revisions`) |
| 02 · The servers | `src/components/drawing/servers/ServersSheet.astro` (`rev`, `date`, `revisions`) |
| 02A · The R730 | `src/pages/lab/r730.astro` (`rev`, `date`, `revisions`: A and B are the R720xd's history, C is "Redrawn for the R730"). Detail B and the history tab's table sit just under the block (`B.y` in `OrthoViews.astro`, `TY` in `HistoryView.astro`) |
| 02B · The R730-2 | `src/components/drawing/r730-2/R7302Sheet.astro` (`rev`, `date`, `revisions`: A is the R430's first issue, B is "Redrawn for the R730-2") |
| 02 · The server (R720xd archive, frozen) | `src/pages/lab/r720xd.astro` (stays REV B, stamped SUPERSEDED) |
| 03 · The stack | `src/components/drawing/stack/StackSheet.astro` (`rev`, `date`, `revisions`) |

- The table shows the latest four revisions (`Sheet.astro`), so it stops growing at four rows; keep
  each description to a line or two. The list in the source keeps them all.
- Material drawing change (something drawn appears, disappears, moves, changes size or count, or
  goes dashed ↔ solid) → a new REV: next letter, the sync date, a short description ("Headlamp,
  cert-manager"), appended to `revisions` (oldest first), with `rev` and `date` set to match. Card
  wording alone isn't a revision.
- Fold the change into the latest REV (no new letter) only when that REV is dated today and isn't
  published yet: `git cat-file -e origin/main:<sheet file>` fails, or `git show
  origin/main:<sheet file>` doesn't carry that REV. Otherwise add a letter.
- The live sheets carry no stamp; the archive's says SUPERSEDED (rule `no-as-built`).
- A planned item in `stack.ts` gets Sheet 03 a REV; the line key's "Planned" entry, "(planned)"
  after the name on `/lab/stack/` and `/lab/`, and the dashed boxes come back by themselves.
- Post figures carry their own FIG strips: leave them.

## Changelog and copy

- One `labSpec.changelog` entry per milestone, **newest first** (`/lab/` prints them in order):
  `{ date: 'YYYY-MM-DD', title, href?, note? }`. The date is the milestone's: the date of
  the homelab commit that built it (for older history, PLAN's "Built" date). `href` is a post, or
  the sheet that shows it (`/lab/stack/`), and the title links to it. Titles: "A → B" for a swap, or
  "X, Y".
- An entry adds to the range on its date, everywhere the range is drawn. One whose `href` is a post
  adds nothing: the post is already there.
- Not every sync is a milestone. Version bumps and fixes get no entry.
- `lastRevised` is a month (`'Oct 2026'`) and a literal type in `labSpec`'s annotation: change both
  together.
- Notes and card lines are the owner's voice: short, plain, first person, a little funny, never
  salesy. Quote every new line in the report.

### The still pictures and share cards

The land is drawn live from the data, but its stills (no JS, no WebGL, reduced motion) and the share
cards are files. After a changelog entry or a change to the rack units in use, start a **fresh**
`npm run dev` and run both against its address (default `http://127.0.0.1:4321`; `CHROME=<path>`
picks a browser, which needs WebGL2):

```sh
node scripts/land-stills.mjs    # public/img/land/*.webp
node scripts/share-images.mjs   # public/img/social-*.png, three post cards, and the icons
```

Look at `racks.webp`, `range.webp` and `public/img/social-lab.png`, and commit what changed with the
sync. A dev server that has seen an edit to `src/lib/land/` can leave the streams out of the home card.
