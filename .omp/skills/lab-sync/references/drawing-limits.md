# Drawing limits

How much each sheet holds, and what breaks it. Most limits don't throw: look at the sheet.

## Sheet 03 · the stack

In `src/components/drawing/stack/`.

- Layer 1 is drawn by hand from fixed ids: `r730`, `zfs`, `proxmox`, `rpi`, `udm-pro`, `unas`,
  `r730-2` (`SectionView.astro`). Renaming one breaks the build (`thing()` throws); another new item
  in the `metal`, `control` or `network` groups gets a number and a card but no drawing. Only the
  `host` group grows: each item other than `proxmox` is a 112-wide plant room at the right of the
  Proxmox storey (two-line names of 11 characters).
- **The site, right of the R730's building** (x 932 to 1205) is full: the gateway, the NAS on it
  and the control node's hut on top (stacked as in the cabinet), then the R730-2's building (x 1084
  to 1196: basement, a Proxmox storey lettered HOST 2, and its VM pavilions stacked one above the
  other on top, robomp lowest). The R730-2's basement letters `r730-2.item.what` after its colon
  ("48 threads, 192 GB"), wrapped at 13 characters. It has no footing: the footings are the R730's
  pools, drawn to size. A third host, or a fifth VM on the R730-2, needs a redraw.
- `ClusterView.astro` and `StackSheet.astro` also draw `proxmox`, `cilium`, `zfs` and
  `proxmox-csi` by id, and the group ids `cluster`, `standalone`, `platform`, `apps` are fixed.
  The cluster group's first item is the Talos item and must have `count` and `vm`.
- **The VM floor** runs from x 268 to 932: the tower takes `count × 136`, then each standalone VM
  on the R730 is a 112-wide pavilion with an 8 gap (`PW`, `PG` in `SectionView.astro`). With 3
  nodes it holds **two** (one today, `ci-1`); a third throws "too many
  standalone VMs for the VM floor". 2 nodes → 3 VMs, 4 nodes → none. The R730-2 holds **four**,
  stacked (`on: 'r730-2'`; a fifth throws).
- **The cluster plan** fits **3 nodes** (200-wide rooms, 50 apart, inside an 800-wide host). A
  fourth overflows the host outline: redraw `ClusterView.astro` first. VM disks are drawn to
  scale on `fast`; above about 110 GB per disk they crowd out the CSI volumes drawn between
  disks 1 and 2.
- **The platform grid** is 4 columns (`COLS`) and **the apps grid** 5 (`APP_COLS`: an app's name gets
  two lines of 10 characters), 50 units per row, growing upward.
  Grade (`G`) is derived: 550, or lower when the tower needs it, so that the roof never sits above
  y 75 (the view starts at y 40 and the width dimension sits 22 above the roof). Today 11 platform
  fixtures fill 3 rows (one free slot, so a 12th still fits) and 9 apps two (room for a 10th), which puts
  grade at 565 and the footing dimensions 15 above the title block (its top is y 706, from x 850
  right). **One more row of either kind (a 13th platform item or an 11th app) is too many**: grade
  would drop 50 and the `bulk` footing would run under the title block. Nothing throws: look at
  the sheet, and redraw `SectionView.astro` (more columns, or shorter storeys) before adding it.
- Particles: ≤ 8 per instance, ≤ 12 per drawing (README). The section uses 8 and the plan 5.
- The `/lab/` excerpt (`StackExcerpt.astro`) is a plain picture: three plates, a box per thing, no
  numbers, nothing clickable but the names of his own products. A layer with more than 8 boxes sets
  them 7 across; past 21 they start a fourth row and shrink, so look at the plate. The Kubernetes
  layer has exactly 21 today.

## Sheet 01 · the cabinet

In `src/components/drawing/rack/`.

- `model.ts` draws faces by id: `frontPanel`/`rearPanel` switch on the device id; the default
  branch assumes a UDM/UNAS-style body with separate rack brackets. The Dell servers (`r730`,
  `r730-2`) are special-cased through the `DELL` map: `slotOf` stands their ears and drive
  carriers (the `plate`) proud of the rack flange by Dell's Za (18 mm) with the body behind and a
  320 mm slide for the exploded views; `frontPanel` draws them from their front `zones` (a
  `kind: 'bay'` zone with `cells` draws as a run of carriers, without as one bay; `server.ts`
  throws unless the R730's add up to 16, `r730-2.ts` unless `bays-0-7` has 8). The R730-2 is the
  R730's chassis: the same zones, except its front (8-bay backplane, the bays next to the
  controls, a blank on the right, an optical drive fitted, from the owner) and its rear (the GPU
  over riser 2's two slots, riser 3's opening empty). `FRONT_TO_BACK` lists `unas-pro-8`,
  `r730` and `r730-2`, the devices with airflow drawn. The R730 sits at U13–14, where the
  R720xd was, and the R730-2 right under it at U15–16; the R720xd and the R430 are powered-off
  spares off the cabinet, so they aren't drawn. Balloons follow the `/lab/` list order, then shelves.
- The top shelf, left to right: the Mac mini, a spare HP thin client lying flat with the Pi and
  the ONT on it, and the PoE injector tucked in at the right end. A thing with something on it
  (`covered` in `model.ts`) gets its isometric balloon in the left column, pointing at its front;
  the leader of a thing set back lands on the end clear of what hangs over it (`showsAt`).
- The rear view has 12 particles, the limit: a new link takes one from another. Its two runs
  down to the servers use the inner cable lanes (lane 0 the R730-2, lane 1 the R730; the R730's
  run crosses the R730-2's lane once, unavoidably); the runs up
  take the next lanes in the order of how high they end (NAS, Mac mini, injector, Pi, ONT), then
  PoE and the ISP. The link labels go outermost lane first, top to bottom, so their leaders
  don't cross. Runs leave the gateway's end as one bundle, and the front view's Detail B (U1–16)
  calls out the gateway, the NAS and the injector: NEVER draw or letter which port a link uses.
- The cabinet is **24U** (`cabinet.heightU` in `rack.ts`): the bottom shelf is U23–24 and U17–22
  are free. Its outer height is not measured (`outerHeightMeasured: false`; `outer.h` is the rails
  plus the plinth and roof as drawn), so the front and side views leave that dimension off: set
  the flag and the number together once it is measured. Those two views are drawn at 1:8 and the
  key plan at 1:25, sized for 24U; the isometric and rear views and the `/lab/` excerpt break out
  U17–22.
- The free runs (U3–7, U11–12) are hatched and lettered on the front and side elevations. The
  schedule in the right column has 14 rows in tight rows (`.rk-list--tight` in
  `src/styles/schedule.css`) and room for one or two more above the title block.
- `SheetThumb.astro` draws the cabinet thumb from a fixed id list (it draws `r730` and `r730-2`
  from their front zones, and the servers thumb too: the R730, the R730-2, the Mac mini and the
  Pi); `FrontView`, `RearView`, `SideView`, `IsoView`, `IsoStack` and `CabinetExcerpt` use ids
  like `poe-injector`, `patch-cables`, `spare-drive`, `r730`, `r730-2`, `mini`. A new device
  usually needs a look at each.
- The `/lab/` excerpt draws `lite` panels: no carrier detail, perforations, buttons, lights or
  labels, and fewer vent lines.
- The OFF SHEET box holds one device (the U7 Pro) and its note is hard-coded ("CEILING OR WALL ·
  POE"); a second `elsewhere` device draws on top of it.
- Front, side and rear views are lazy: built into `/lab/rack/views/` and fetched after load, so
  their cards must stay in `CabinetSheet.astro`'s `cards` slot (they do: one per device).

## Sheet 02 · the servers

In `src/components/drawing/servers/ServersSheet.astro`, data
`servers.ts`; page `src/pages/lab/servers.astro`.

- One view: each machine's front at 1:2.5, drawn with the cabinet's panel line work
  (`frontPanel()` in `rack/model.ts`), so a panel traced in `rack.ts` shows here too. Rows are
  placed by hand (`PLACE`, `HEAD`): the two rack servers, then the Mac mini and the Pi on one
  line. A fifth machine needs the layout redrawn, a `MachineId`, a row in `machines` and a look
  at the schedule's "All four" total row.
- Lettering under each front wraps to the room it has (`cw`); a longer `runs` list adds lines
  and can run into the row below. Look at the sheet after changing `runs` or `storage`.
- The two Dells' cards link their own sheets (`sheet` in `servers.ts`: 02A and 02B).

## Sheet 02B · the R730-2

In `src/components/drawing/r730-2/`, data `r730-2.ts`; page
`src/pages/lab/r730-2.astro`; no lazy views, no tabs.

- `R7302Sheet.astro` is the whole sheet: top view, front, rear, Detail B (the bays) and the
  lettered blocks (the two pools, controller, memory). `geom.ts` holds the geometry and the balloon
  order (`NUM`).
- The faces are the cabinet's panel line work (`frontPanel`/`rearPanel` in `rack/model.ts`), so
  a zone changed in `rack.ts` changes this sheet too. The plan reuses Sheet 02A's R730 board from
  `r730/geom.ts` (it throws if the two chassis' sizes or fan counts ever differ), with eight cage
  walls, riser 3 absent and a schematic GPU footprint on riser 2 (not dimensioned). Which
  physical sockets hold the six sticks isn't drawn: all 24 are outlined and the memory block
  letters A1 A2 B1 B2 B3 B4.
- Bays are 0–7 left to right, the cells of zone `bays-0-7`. A drive's `bay` picks the carrier
  tinted in its pool's colour on the front and in Detail B (`.pool-data` lives in
  `src/styles/server-sheet.css`, not `drawing.css`, which the frozen post shares). `r730-2.ts`
  throws when a drive is out of range or shares a bay, when a pool's bays aren't its drives', or
  when the fitted sockets and the stick count differ.
- A fifth drive or a third pool needs the pool block and Detail B's brackets looked at: they are
  laid out for two pools of two.

## Sheet 02A · the R730

In `src/components/drawing/r730/`, data `server.ts`; page
`src/pages/lab/r730.astro`, lazy views `src/pages/lab/r730/views.astro`.

- `geom.ts` holds the geometry (built from `server.dims` and `server.panels`) and the balloon order
  (`NUM`); `page.ts` loads the lazy views; `R730Defs.astro`, `R730Cards.astro`
  (the cards: they must stay on the page so the lazy views' parts are clickable) and `Key.astro`
  (the legend) are page furniture.
- Tabs: Orthographic, Exploded and "R720xd → R730" (`HistoryView.astro`, the swap). The views are
  `BayStrip`, `OrthoViews`, `PlanView`, `ExplodedView` and `HistoryView`; `Bit.astro` is the
  shared bit lettering. Read the page before adding a drive or a pool: nothing checks that the
  drawn bays and pools tree still fit.
- `R730Excerpt.astro` is a kit excerpt (`id?` `'r730-bays'`, `caption?`, `fig?`, `breakout?`),
  not placed on any page.
- The page links to the archived R720xd sheet and back to Sheet 02; keep both links.

## Sheet 02 (archived R720xd, frozen)

In `src/components/drawing/r720xd/`, reads only `src/data/lab/snapshots/`.

- `geom.ts` assumes exactly one rear drive, in bay 24 (`rearDrive`); bay 25 is the removed
  drive's bay in the before view. A drive in bay 25, or none in 24, needs `geom.ts`,
  `OrthoViews`, `PlanView`, `ExplodedView` and `BeforeAfter` work.
- Detail B shows bays 0–7 only; the pools tree is laid out for three pools. Balloon order is
  `NUM` in `geom.ts`. `driveShort` letters Crucial drives "MX500", others "MAKER SIZE".
- Exploded and Before / After are lazy (`/lab/r720xd/views/`); their cards come from
  `ServerCards.astro` on the page.

## Budgets

`npm run check:perf`, after a build; CI runs it and a miss blocks the deploy.

drawing pages (`/lab/`, `/lab/rack/`, `/lab/servers/`, `/lab/r730/`, `/lab/r730-2/`, `/lab/r720xd/`,
`/lab/stack/`, the three posts with drawings) HTML ≤ 80 KB raw / 20 KB gzip; lazy partials
(`/lab/rack/views/`, `/lab/r730/views/`, `/lab/r720xd/views/`) ≤ 96 / 18; the home page HTML ≤ 48 /
14; every page CSS ≤ 90 / 24, JS ≤ 64 / 24. Sheets 01 and 03 are the heaviest, at about 65 KB raw;
`/lab/` is near 50.

## Proving the R720xd pages didn't change

The post and `/lab/r720xd/` read only `src/data/lab/snapshots/`, so lab data can't reach them. Shared
code can: `rack/`, the kit components, `drawing.css`, `figure.css`, `server-sheet.css`,
`server-page.css`. Touched any of it? Build before and after, and compare:

```sh
P="blog/from-hardware-raid-to-zfs lab/r720xd lab/r720xd/views"
npm run build && for p in $P; do mkdir -p /tmp/before/$p && cp dist/$p/index.html /tmp/before/$p/; done
# … make the change …
npm run build && for p in $P; do cmp /tmp/before/$p/index.html dist/$p/index.html; done   # no output: the same
```
