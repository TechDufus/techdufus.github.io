---
name: lab-sync
description: "Sync the site's lab section (/lab, its drawing sheets, the home page's lab screen and the lab changelog) with the private homelab repo in ../homelab. Use when the owner says the homelab changed, asks to sync, refresh or update the lab page or the stack, when a milestone landed (a new VM, platform component, app, drive, pool or cabinet device), or before publishing a lab post."
---

# lab-sync

The homelab repo (`../homelab`, private) is the truth; the site's lab data is a curated, public
picture of it. A sync reads what changed in the homelab since the last sync, edits the typed data
in `src/data/lab/` and the copy in `labSpec`, and lets every drawing and page follow. Read the
homelab; never write to it.

## Scope and invariants

- Paths below are relative to the site repo root; the homelab is `../homelab`. Work from its
  committed `HEAD` only. Untracked or modified files there (`git -C ../homelab status --short`)
  are drafts: don't sync them, and don't `pull` or `fetch` unless the owner asks.
- Only the lab section changes. Don't touch post prose, `src/content/**`, the frozen R720xd archive
  (`src/data/lab/snapshots/`, `src/components/drawing/{r720xd,post}/`, `src/pages/lab/r720xd*`),
  the desk (`labSpec.workstation`) or anything outside the files named here.
- Never publish anything from "Privacy" below. When in doubt, leave it off. This skill, the site
  repo and its commits are public too: never paste a private value into them, not even as an
  example or a regex (the privacy scan reads the private names from the homelab at run time).
- Never invent. If the repo doesn't say it, it isn't on the site. No estimates as facts (a planned
  VM's estimated size stays off until it's built).
- No provenance or citation clutter, no layer toggles, no CAD readouts, no link to the homelab
  repo (`src/content/docs/setup.md` says "Its repo is private for now").
- Owner decisions on what stays off the site, whatever the homelab says: external-dns, tenants and
  the apps they bring, whose code the runner builds, and anything about who or what else runs on the cluster.
  The owner doesn't want internals shared: keep cards short and generic, and a commit that is only
  about those is *none*. The same goes for how he reaches the lab from outside, for public tunnels,
  and for an app of his own whose repo is still private: it goes on the lab, and on the projects page
  with a land of its own, once he open-sources it.
- Commit locally when verified; ask the owner before pushing or deploying.

## The lab section: data and who follows it

| Data | What it holds | Follows it automatically |
|---|---|---|
| `src/data/lab/stack.ts` | Sheet 03: three layers → groups → items, each `running` or `planned`, with a `card`. Line 1 is the sync marker. | Sheet 03 (`src/components/drawing/stack/*` via `model.ts`) on `/lab/stack/` and the "Layer by layer" list under it; "What runs on it" on `/lab/` (`stack/StackExcerpt.astro`: a box and a name per item, each layer's `title` and `purpose`); the stack thumb on `/lab/` (`rack/SheetThumb.astro`) and on the Sheet 03 card at the end of the AI operator post (`post/SheetLink.astro`); the VMs and the Proxmox version on Sheet 02 |
| `src/data/lab/rack.ts` | Sheet 01: the cabinet, devices (top-down U), shelves, links, the `/lab/` role list | Sheet 01 on `/lab/rack/` and its lazy views `/lab/rack/views/`; the cabinet excerpt on `/lab/` and the names beside it (`devicesByRole`); "11U used, 13U waiting for a bad idea" (`derived.uUsed`, `derived.uFree`) on `/lab/`, `/lab/rack/` and the home page's lab screen; the lit units of the tallest rack in the `racks` land (`uMap`, through `src/lib/land/data.ts`) on `/lab/` and the home page; the link speeds in the words under Sheet 01; the cabinet thumb; the fronts, names and positions on Sheet 02 |
| `src/data/lab/servers.ts` | Sheet 02: the four machines that run things (`r730`, `r730-2`, `mini`, `rpi-4b`): job, CPU, cores, threads, memory, storage, OS, what runs on it. The R730's numbers come from `server.ts`, the R730-2's from `r730-2.ts`, the Proxmox version and the VMs on each host from `stack.ts` (a VM is on the R730 unless it has `on: 'r730-2'`), names and positions from `rack.ts`; the Mac mini's and the Pi's numbers are written here | Sheet 02 on `/lab/servers/` (drawing, schedule, cards, the four in words under it); the machine, core and memory line on `/lab/` (`totals`); the machine and core line on the home page's lab screen (`machines`); the links to 02A and 02B on `/lab/` (`sheet`). The servers thumb reads `rack.ts` |
| `src/data/lab/server.ts` | Sheet 02A: the R730 as built (16 front bays, drives, pools, the PERC H730P Mini in HBA mode, risers, NICs, internal parts) | Sheet 02A on `/lab/r730/` and its lazy views `/lab/r730/views/`; the R730's row on Sheet 02; the kit excerpt `r730/R730Excerpt.astro` (not placed on any page); pools, threads, memory, controller and drive count on Sheet 03; the core and memory totals on `/lab/` and the home page, through `servers.ts` |
| `src/data/lab/r730-2.ts` | Sheet 02B: the second R730 as built, "R730-2" on the site (8 front bays numbered 0–7 left to right in the `bays-0-7` zone, four drives, two pools, the PERC H730 Mini in HBA mode, CPUs, the DIMMs and their sockets, the GPU, NICs and the uplink from `rack.ts` `links`, PSUs, internal parts) | Sheet 02B on `/lab/r730-2/` (drawing, cards, the facts, the pools); the R730-2's CPU, threads, memory and storage on Sheet 02; the same totals, through `servers.ts` |
| `src/data/lab/snapshots/` | The R720xd as built on 2026-09-28, **frozen** (its own `server-…` and `types-…`) | Nothing live: only the post `src/content/blog/from-hardware-raid-to-zfs.mdx` (its figures in `src/components/drawing/post/{fig.ts,BayMap,Pools,TwoCables,SheetLink}.astro`, the MDX's own `import { server }`) and the archive `/lab/r720xd/` (+ `/lab/r720xd/views/`, `src/components/drawing/r720xd/`). Never edit it |
| `src/data/lab/types.ts` | Unions and shapes (`DeviceId`, `DriveId`, `PoolId`, `CardLines`, `Status`) | type-checks all of the above |
| `labSpec` in `src/data/site.ts` | `lastRevised`/`lastRevisedIso`, `status`, `drawings.sheets` (title, link, `note`, `thumb`, `state`), `changelog`, the desk (`workstation`) | `/lab/`: "Drawn to spec" (`drawings.sheets`), "How it got here" (`changelog`), the page `description` (`lastRevised`). The Sheet 03 card in the AI operator post (its title and `note`). Every `range` land: a peak per changelog day (`src/lib/land/data.ts`). Nothing renders `status`, `lastRevisedIso`, `state` or a changelog `cta`; keep the first three true anyway |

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

## Source map: which homelab file answers which site field

| Homelab (committed) | Site field |
|---|---|
| `infra/tofu/talos.tf` `locals` (`talos_version`, `kubernetes_version`, `nodes`) and `proxmox_virtual_environment_vm.talos` (`cpu.cores`, `memory.dedicated` MiB ÷ 1024, `disk.size` GB, `datastore_id` → pool) | `talos-nodes`: `version`, `count`, `vm`, the card's size and "Talos X.Y, running Kubernetes X.Y" line |
| `talos/schematic.yaml` | the Talos card's Image Factory line (extension names only) |
| other `infra/tofu/*.tf` VM resources (general-purpose VMs are open work in `docs/architecture.md` "Not built") | `standalone` group items (`ci-1`, `robomp` and any later VM): status, size |
| `kubernetes/flux/platform.yaml` (one Flux `Kustomization` per component) + `kubernetes/platform/<x>/` (HelmRelease/OCIRepository/manifests) | `platform` items: running, `version` |
| `kubernetes/flux/*.yaml` Kustomizations with `path: ./kubernetes/apps/<app>` + `kubernetes/apps/<app>/` | the `apps` group |
| `hosts/proxmox/playbook.yml` task names | the `host-config` card (snapshots, SMART, ZFS events, ntfy, node exporter) and any new plant-room item in the `host` group |
| the Pi's playbook (`hosts/*/playbook.yml`, the folder named after the Pi) | the `rpi` item: "the control node", configured by Ansible. Nothing more about what the Pi runs |
| `inventory/hardware/*.yml` | `server.ts` (the R730, `r730.yml`) and `r730-2.ts` (the R730-2, `r730-2.yml`): drives (maker, model, size, bay, pool), pools (layout, bays), controller name; `nas` in `rack.ts` (the NAS: how many data disks, their size, the RAID level). Never serials, WWNs, device paths, PCI addresses, firmware, host names, share names or export paths, and nothing about a drive's wear or test results |
| `docs/architecture.md`, the second host's parts table | `r730-2.ts`: CPUs, the DIMMs and their sockets, the NICs' make and count, the GPU and the risers. Not there, so from the owner: that the 8-bay front puts its bays next to the control panel (a blank on the right) with an optical drive fitted. Not recorded, so left off: the PSU wattage. The fan count (six) is the R730 chassis's, from Dell's manual |
| `docs/architecture.md`, "the system as built": Hardware, Proxmox host, Cluster (its versions table and component list), rpi-control | what runs (cross-check with the wiring above) and the versions |
| `docs/architecture.md` "Not built" (open work, one GitHub issue each) | the planned items |
| `docs/adr/*.md` (indexed in `docs/adr/README.md`) | why something is in or out; an ADR that replaces a choice makes the old item gone |
| `PLAN.md`: retired in homelab `da1179d` (2026-09-29). For commits before that, read it with `git -C ../homelab show <commit>:PLAN.md` (§2 decisions, §4.x "Built YYYY-MM-DD" markers, §6 phases) | the same answers, for older history |
| `Taskfile.yaml` verbs | how a layer is built (the layer `tool` strings: `Ansible`, `OpenTofu`, `Helm, then Flux`) |
| `mise.toml` | cross-check only: `talosctl`/`kubectl` should match the tofu `talos_version`/`kubernetes_version`. The site prints no CLI versions |
| `git -C ../homelab log` | changelog dates and what changed |
| `docs/architecture.md` Proxmox host ("Proxmox VE 9.2"), the inventory header | `proxmox.version` |
| `inventory/devices.yaml` (`model`, `os`) | `servers.ts` and the `rack.ts` cards: the R730-2's, the Mac mini's and the Pi's model, memory, storage and OS family. Never its addresses, host names, VM ids, firmware or licence levels; nothing about what the Pi runs beyond "control node" and "tie-breaker", or whose jobs the Mac runs. Device ids and names on the site are not the homelab's host names (the Mac mini is `mini`, the second R730 is `r730-2` / "R730-2", the VM with the GPU is `local-llm` / "Local LLM", the CI VMs are `ci-1` and `ci-2` / "CI node 1" and "CI node 2"). The R430 is a powered-off spare off the cabinet: it isn't drawn |

One site item per thing a reader would recognise. A Kustomization that only supports another one
folds into that item's card; a new capability that isn't part of an existing item gets its own.
Today's folds:

| Site item | Homelab pieces |
|---|---|
| `flux` | `flux-operator`, `flux-instance.yaml` |
| `external-secrets` | `external-secrets`, `onepassword-connect`, `secret-store` |
| `metrics-server` | `metrics-server` (incl. the kubelet serving-cert approver) |
| `cilium` | `cilium`, `gateway-api-crds`, `gateway` (Cilium's Gateway API serves it) |
| `cert-manager` | `cert-manager`, `cert-manager-issuers` |
| `ci-1`, `ci-2` and the Mac mini | the vibemon cluster that runs CI (the owner is fine with the name): a VM on each host and the Mac mini, its third node, for the macOS jobs. Its dashboard and webhook path stay off |

If a new piece doesn't fit this table and the right call isn't obvious, ask the owner once, then
add the answer here.

## Status rules

- **running**: in the committed repo *and* wired (a tofu resource, a Flux Kustomization whose path
  holds a HelmRelease or manifests, or a playbook task) *and* `docs/architecture.md` describes it
  as built (before `da1179d`: a PLAN "Built" marker). Wired but not described as built: leave it
  `planned` and mention it in the report.
- **planned**: listed under "Not built" in `docs/architecture.md` (before `da1179d`: only in
  PLAN's target architecture), not wired yet.
- **gone**: removed from the repo, replaced by an ADR, or in neither the as-built sections nor
  "Not built": delete the item, don't keep it dashed. If it's something the owner chose to show
  (robomp, say), ask before deleting it.
- **Never invent.** If the repo doesn't say, leave it off. When the docs, the ADRs and the wiring
  disagree, leave the item off and ask.
- **Known problems** (a failing disk, a flaky NIC) aren't published: no health or telemetry on the
  site. A disk that actually gets replaced is a hardware change.
- **Versions are major.minor** of the app itself: an image tag (`metrics-server:v0.9.0` → `0.9`),
  a chart that versions with its app (`cilium` 1.20.2 → `1.20`, cert-manager `v1.21.2` →
  `1.21`), or an explicit comment (`0.5.10 # app v0.20.0` → `0.20`). A chart version that isn't
  the app's: leave `version` off. Keep each existing item's choice (Flux, External Secrets and
  Proxmox CSI carry no version); planned items never carry one. A running item's version also goes
  in its card title (`Cilium 1.20`).

## Sync procedure

1. **Read the marker.** Line 1 of `src/data/lab/stack.ts`:
   `// Synced from homelab @ <short hash> (<YYYY-MM-DD>)`.
2. **List the delta.**

   ```sh
   git -C ../homelab log --reverse --date=short --format='%h %ad %s' <marker>..HEAD
   git -C ../homelab log --stat --format='--- %h %s' <marker>..HEAD
   git -C ../homelab diff <marker>..HEAD -- docs/architecture.md docs/adr kubernetes/flux infra/tofu hosts inventory talos mise.toml Taskfile.yaml
   ```

   Nothing listed: the site is current; stop. `kubernetes/platform/` and `kubernetes/apps/` are
   left out of the diff on purpose (vendored CRDs run to thousands of lines): take the new or
   changed files there from the `--stat` list and read them at `HEAD`.
3. **Classify each commit** as one of:
   - *stack*: a component, app or VM appeared, went running, changed major.minor, or went away;
   - *hardware*: a drive, bay, pool, controller or cabinet device changed;
   - *milestone*: `docs/architecture.md` gained something as built, or a "Not built" line went
     away because it's done (before `da1179d`: PLAN gained a "Built YYYY-MM-DD" marker);
   - *none*: fixes, config tweaks, doc rewording, skills, scripts, secrets plumbing, DNS records,
     network addressing, anything private. Most commits are *none*. If every commit is *none*, only move
     the marker (step 9) and commit it as `chore(lab): homelab <short hash>, nothing to sync`.
4. **Check each candidate** against the source map and the status rules, reading the file at
   `HEAD` (not the diff alone). Write down the site change and the commit that justifies it.
5. **Edit the data** with the recipes below. Hardware change to drives, pools or bays: edit the
   live `server.ts`; never the frozen snapshots ("The frozen R720xd archive").
6. **Re-read the hand-written copy** listed above and fix what's no longer true.
7. **Revisions, changelog, pictures**: bump a sheet's REV if its drawing changed materially; add a
   changelog entry per milestone; bump `lastRevised` if the month changed; after a changelog entry
   or a change to the rack units in use, redraw the pictures ("The still pictures and share cards").
8. **Privacy scan** the diff, then **verify** (both below).
9. **Update the marker** to the homelab commit the data now reflects, dated with that commit's
   date (`git -C ../homelab log -1 --date=short --format='%h %ad' <hash>`). Usually `HEAD`; if you
   deliberately left a later commit out (unbuilt, awaiting the owner), use the last commit you
   fully reflect and say so in the report.
10. **Finish** (below).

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
  (see gotchas).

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
  row, which is too many (see the limits below).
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
are the examples). It draws as a pavilion beside the cluster on the VM floor; see the
capacity limit below. A VM that runs on the R730-2 takes `on: 'r730-2'` and no `vm` (`VmSize.pool`
names the R730's pools only; its size goes in the card): it draws on the R730-2's building instead
(`robomp`, `local-llm` and `ci-2` today), which holds four, stacked.

### Change the Talos node count or size (`talos-nodes`)

Set `count` and `vm` from `infra/tofu/talos.tf` (`nodes` map size; `cores`;
`memory.dedicated / 1024`; `disk.size`; the datastore's pool), and `version` from
`talos_version`. Then update the card title (`Talos nodes ×3`) and its first two lines, Sheet 03's
`desc`, and `server.ts` `memory.card`. The section, plan, dimensions and the `/lab/` excerpt (a box
per node) follow. Check the limits below first.

### Hardware (`server.ts`, `rack.ts`, `types.ts`)

`server.ts` is the R730 as built. Never edit `src/data/lab/snapshots/` (the frozen R720xd, see
"The frozen R720xd archive"). The chassis geometry (`dims`, `panels`, `internal`) comes from Dell's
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
  PoE injector). `links` are documented links only; NEVER render a link's `port`. A machine that runs
  things also gets a row in `servers.ts` and `sheetHref: '/lab/servers/'`. A device on the rails
  changes the lit units in the land: redraw the pictures ("The still pictures and share cards").

## The frozen R720xd archive

`from-hardware-raid-to-zfs.mdx` shows the R720xd "as built 2026-09-28", and the archived
`/lab/r720xd/` sheet draws it. The R720xd left the lab on 2026-10-02, so both are frozen: they
read only `src/data/lab/snapshots/{server,types}-2026-09-28.ts`, a literal copy of the old
`server.ts` and its types (with its own copy of the panels, reading nothing live). **They must
never change.** That covers the snapshots, `src/components/drawing/r720xd/*`,
`src/components/drawing/post/*`, `src/pages/lab/r720xd*` and the post (prose, figures and FIG
strips). The archive sheet is stamped `SUPERSEDED` ("2026-10-02 · BY THE R730"), stays REV B, is
off the `/lab/` sheet index, and is reachable from the post, the changelog's 2026-09-28 entry and
a link on Sheet 02A.

Live data (`server.ts`, `types.ts`, `rack.ts`) can't reach it, but shared code can (`rack/`,
`drawing.css`, the kit components). After touching any of that, prove the post is unchanged:

1. Before: `npm run build`, then `cp dist/blog/from-hardware-raid-to-zfs/index.html /tmp/post-before.html`.
2. After: `npm run build` again and
   `cmp /tmp/post-before.html dist/blog/from-hardware-raid-to-zfs/index.html`: no output means
   identical.

## Drawing limits and gotchas

**Sheet 03** (`src/components/drawing/stack/`):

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
- **The platform and apps grids** are 4 columns (`COLS = 4`), 50 units per row, growing upward.
  Grade (`G`) is derived: 550, or lower when the tower needs it, so that the roof never sits above
  y 75 (the view starts at y 40 and the width dimension sits 22 above the roof). Today 11 platform
  fixtures fill 3 rows (one free slot, so a 12th still fits) and the 8 apps fill two, which puts
  grade at 565 and the footing dimensions 15 above the title block (its top is y 706, from x 850
  right). **One more row of either kind (a 13th platform item or a 9th app) is too many**: grade
  would drop 50 and the `bulk` footing would run under the title block. Nothing throws: look at
  the sheet, and redraw `SectionView.astro` (more columns, or shorter storeys) before adding it.
- Particles: ≤ 8 per instance, ≤ 12 per drawing (README). The section uses 8 and the plan 5.
- The `/lab/` excerpt (`StackExcerpt.astro`) is a plain picture: three plates, a box per thing, no
  numbers, nothing clickable but the Dash name. A layer with more than 8 boxes sets
  them 7 across; past 21 they start a fourth row and shrink, so look at the plate.

**Sheet 01** (`src/components/drawing/rack/`):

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
  `src/styles/schedule.css`) and the stamp sits just under it (`y: 660`): another device needs
  the stamp moved, and there is no room left for a 15th row without shrinking the lettering.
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

**Sheet 02 · the servers** (`src/components/drawing/servers/ServersSheet.astro`, data
`servers.ts`; page `src/pages/lab/servers.astro`):

- One view: each machine's front at 1:2.5, drawn with the cabinet's panel line work
  (`frontPanel()` in `rack/model.ts`), so a panel traced in `rack.ts` shows here too. Rows are
  placed by hand (`PLACE`, `HEAD`): the two rack servers, then the Mac mini and the Pi on one
  line. A fifth machine needs the layout redrawn, a `MachineId`, a row in `machines` and a look
  at the schedule's "All four" total row.
- Lettering under each front wraps to the room it has (`cw`); a longer `runs` list adds lines
  and can run into the row below. Look at the sheet after changing `runs` or `storage`.
- The two Dells' cards link their own sheets (`sheet` in `servers.ts`: 02A and 02B).

**Sheet 02B · the R730-2** (`src/components/drawing/r730-2/`, data `r730-2.ts`; page
`src/pages/lab/r730-2.astro`; no lazy views, no tabs):

- `R7302Sheet.astro` is the whole sheet: top view, front, rear, Detail B (the bays) and the
  lettered blocks (the two pools, controller, memory). `geom.ts` holds the geometry, the balloon
  order (`NUM`) and the `STAMP`.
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

**Sheet 02A · the R730** (`src/components/drawing/r730/`, data `server.ts`; page
`src/pages/lab/r730.astro`, lazy views `src/pages/lab/r730/views.astro`):

- `geom.ts` holds the geometry (built from `server.dims` and `server.panels`), the balloon order
  (`NUM`) and the `STAMP`; `page.ts` loads the lazy views; `R730Defs.astro`, `R730Cards.astro`
  (the cards: they must stay on the page so the lazy views' parts are clickable) and `Key.astro`
  (the legend) are page furniture.
- Tabs: Orthographic, Exploded and "R720xd → R730" (`HistoryView.astro`, the swap). The views are
  `BayStrip`, `OrthoViews`, `PlanView`, `ExplodedView` and `HistoryView`; `Bit.astro` is the
  shared bit lettering. Read the page before adding a drive or a pool: nothing checks that the
  drawn bays and pools tree still fit.
- `R730Excerpt.astro` is a kit excerpt (`id?` `'r730-bays'`, `caption?`, `fig?`, `breakout?`),
  not placed on any page.
- The page links to the archived R720xd sheet and back to Sheet 02; keep both links.

**Sheet 02 (archived R720xd, frozen)** (`src/components/drawing/r720xd/`, reads only `src/data/lab/snapshots/`):

- `geom.ts` assumes exactly one rear drive, in bay 24 (`rearDrive`); bay 25 is the removed
  drive's bay in the before view. A drive in bay 25, or none in 24, needs `geom.ts`,
  `OrthoViews`, `PlanView`, `ExplodedView` and `BeforeAfter` work.
- Detail B shows bays 0–7 only; the pools tree is laid out for three pools. Balloon order is
  `NUM` in `geom.ts`. `driveShort` letters Crucial drives "MX500", others "MAKER SIZE".
- Exploded and Before / After are lazy (`/lab/r720xd/views/`); their cards come from
  `ServerCards.astro` on the page.

**Budgets** (`npm run check:perf`, after a build; CI runs it and a miss blocks the deploy):
drawing pages (`/lab/`, `/lab/rack/`, `/lab/servers/`, `/lab/r730/`, `/lab/r730-2/`, `/lab/r720xd/`,
`/lab/stack/`, the three posts with drawings) HTML ≤ 80 KB raw / 20 KB gzip; lazy partials
(`/lab/rack/views/`, `/lab/r730/views/`, `/lab/r720xd/views/`) ≤ 96 / 18; the home page HTML ≤ 48 /
14; every page CSS ≤ 90 / 24, JS ≤ 64 / 24. Sheets 01 and 03 are the heaviest, at about 65 KB raw;
`/lab/` is near 50.

## Revisions and stamps

| Sheet | Revision table, REV, date | Stamp |
|---|---|---|
| 01 · The cabinet | `src/components/drawing/rack/CabinetSheet.astro` (`rev`, `date`, `revisions`) | same file: `AS BUILT`, tone `ok` |
| 02 · The servers | `src/components/drawing/servers/ServersSheet.astro` (`rev`, `date`, `revisions`) | same file: `AS BUILT`, tone `ok` |
| 02A · The R730 | `src/pages/lab/r730.astro` (`rev`, `date`, `revisions`: A and B are the R720xd's history, C is "Redrawn for the R730"). Detail B and the history tab's table sit just under the block (`B.y` in `OrthoViews.astro`, `TY` in `HistoryView.astro`) | `STAMP` in `src/components/drawing/r730/geom.ts`: `AS BUILT`, sub "R730 · 2026-10-02", tone `ok` |
| 02B · The R730-2 | `src/components/drawing/r730-2/R7302Sheet.astro` (`rev`, `date`, `revisions`: A is the R430's first issue, B is "Redrawn for the R730-2") | `STAMP` in `src/components/drawing/r730-2/geom.ts`: `AS BUILT`, sub "R730-2 · 2026-11-12", tone `ok` |
| 02 · The server (R720xd archive, frozen) | `src/pages/lab/r720xd.astro` (stays REV B) | `STAMP` in `src/components/drawing/r720xd/geom.ts`: `SUPERSEDED`, sub "2026-10-02 · BY THE R730", tone `warn` |
| 03 · The stack | `src/components/drawing/stack/StackSheet.astro` (`rev`, `date`, `revisions`; the stamp sits bottom left, the one corner free in both views) | same file: `AS BUILT`, tone `ok` |

- The table shows the latest four revisions (`Sheet.astro`), so it stops growing at four rows; keep
  each description to a line or two. The list in the source keeps them all.
- Material drawing change (something drawn appears, disappears, moves, changes size or count, or
  goes dashed ↔ solid) → a new REV: next letter, the sync date, a short description ("Headlamp,
  cert-manager"), appended to `revisions` (oldest first), with `rev` and `date` set to match. Card
  wording alone isn't a revision.
- Fold the change into the latest REV (no new letter) only when that REV is dated today and isn't
  published yet: `git cat-file -e origin/main:<sheet file>` fails, or `git show
  origin/main:<sheet file>` doesn't carry that REV. Otherwise add a letter.
- Sheet 03 is `AS BUILT` (and `labSpec.drawings.sheets[2].state` is `'As built'`) while nothing
  in `stack.ts` is planned. A planned item turns it back to `IN PROGRESS`, tone `wip`, and
  `'In progress'`, with its own REV; the line key's "Planned" entry, "(planned)" after the name on
  `/lab/stack/` and `/lab/`, and the dashed boxes come back by themselves.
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
- `lastRevised` / `lastRevisedIso` are month-grained (`'Oct 2026'`, `'2026-10'`) and are literal
  types in `labSpec`'s type annotation: change the annotation and the value together.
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

## Privacy

Never publish: IP addresses, subnets, VLAN IDs, VIPs, VMIDs, MACs, hostnames and DNS names
(including anything under the home domain), serial numbers and WWNs, device paths, bucket names,
1Password vault, item or account names and `op://` refs, tokens and other credentials, SSH keys,
firmware versions, security design (how secrets flow and who holds them, agent autonomy levels,
state encryption), which port a cable uses (NEVER a port number or position), the homelab repo's
URL, and anything about location. Fine: product models,
counts, sizes, pool names, tool names and major.minor versions.

Off the site by owner decision, even though they aren't private values: external-dns, tenants and
their apps, and whose code the runner builds. Known problems (a disk with errors, a boot alarm) aren't
published either.

Scan the diff before committing (from the site root; exits 1 on hits, review each one):

```sh
python3 - <<'PY'
import os, pathlib, re, subprocess, sys
hl = pathlib.Path(os.environ.get('HOMELAB', '../homelab'))
run = lambda *a: subprocess.run(a, capture_output=True, text=True, check=True).stdout
added, f = [], '?'
for l in run('git', 'diff', 'HEAD', '-U0', '--no-color', '--', 'src', 'public').splitlines():
    if l.startswith('+++ '): f = l[6:]
    elif l.startswith('+'): added.append((f, l[1:]))
for u in run('git', 'ls-files', '--others', '--exclude-standard', '--', 'src', 'public').split():
    added += [(u, l) for l in pathlib.Path(u).read_text(errors='ignore').splitlines()]
# Private names and values, read from the homelab at scan time (so this file names none of them).
read = lambda *globs: '\n'.join(p.read_text(errors='ignore') for g in globs for p in hl.glob(g) if p.is_file())
inv, every = read('inventory/**/*.yml', 'infra/tofu/*.tf', 'hosts/*/*.yml'), read('**/*.env', '**/*.tf', 'scripts/*', 'hosts/**/*')
ids = set(re.findall(r'(?:serial|by_id|by_path|pci|firmware|option_rom|host|mac|ip)\s*[:=]\s*"?([^\s"#,}]{6,})', inv))
ids |= set(re.findall(r'^\s+([\w-]+):\s*\n\s+ansible_host:', inv, re.M))            # inventory host names
ids |= set(re.findall(r'^\s*([\w-]+)\s*=\s*\{\s*vmid', inv, re.M))                   # VM names
ids |= set(re.findall(r'\bbucket\s*[=:]?\s*"?([a-z0-9][\w.-]{5,})', every))          # buckets
names = {n for n in ids if re.search(r'[\d_:.-]', n) and not re.match(r'(?:each|local|var)\.', n)}
refs = re.findall(r'op://([^/\s\'"`]+)/([^/\n\'"`]+)/', every)                      # 1Password vaults and items
vaults = {v for v, _ in refs} | {v for vs in re.findall(r'ALLOWED_VAULTS=\(([^)]*)\)', every) for v in vs.split()}
vaults -= {'Vault', '*'}
docs = read('*.md', 'docs/**/*.md', '.omp/**/*.md', 'kubernetes/**/*.yaml')
names |= vaults | {i for _, i in refs} | set(re.findall(r'(?:service account|token|server)\s+`([^`]+)`', docs))
for v in vaults: names |= {i.strip() for i in re.findall(re.escape(v) + r'/([^/`\'"\n|)]{3,}?)(?=[`\'"\n|)])', docs)}
names = {n for n in names if len(n) >= 3 and re.search(r'[A-Za-z0-9]', n) and not re.search(r'[<>…]|^(?:Vault|Item)$', n)}
domains = {h.split('.', 1)[1] for h in names if re.fullmatch(r'[a-z][\w-]*(?:\.[\w-]+){2,}', h)}
private = [re.compile(r'(?<![\w-])' + re.escape(n) + r'(?![\w-])') for n in names]
private += [re.compile(r'\b(?:[\w-]+\.)*' + re.escape(d) + r'\b', re.I) for d in domains]
rules = {
    'IP/subnet': r'\b(?:\d{1,3}\.){3}\d{1,3}(?:/\d{1,2})?\b',
    'MAC': r'\b(?:[0-9a-f]{2}:){5}[0-9a-f]{2}\b',
    'WWN/hex id': r'\b0x[0-9a-f]{8,}\b|\bwwn-',
    'VLAN': r'\bvlan\s*\d+',
    'VMID': r'\bvm_?id\b|\bvm\s*\d{3,4}\b',
    '1Password': r'op://|\bvault\b|service account|connect server',
    'security design': r'\bautonomy\b|\bL[0-3]\b|state encryption|passphrase|\bR2\b|deploy key|\btoken\b|\bcredential',
    'bucket': r'\bbucket\b',
    'firmware': r'\bfirmware\b|\bBIOS\b',
    'private repo': r'github\.com/[\w-]+/homelab\b|/homelab\.git\b',
}
hits = [(w, n, l) for w, l in added for n, rx in rules.items() if re.search(rx, l, re.I)]
hits += [(w, 'homelab name', l) for w, l in added if any(p.search(l) for p in private)]
for w, n, l in hits:
    print(f'{n:16} {w:40} {l.strip()[:110]}')
print(f'{len(hits)} hit(s) in {len(added)} added line(s), {len(names)} private names checked' + ('' if hits else ': clean'))
sys.exit(1 if hits else 0)
PY
```

Known harmless words already on the site: "The firmware says R720" (the machine's name, not a
version). Anything else that hits: rewrite it or leave it off.

## Verify

```sh
export PATH="$HOME/.nvm/versions/node/v24.21.0/bin:$PATH"
npm run check        # types: card line counts, unions, the literal lastRevised
npm run build        # also runs the load-time checks in rack.ts, server.ts, stack.ts and the drawings
npm run check:perf   # budgets, after the build
npm run check:images
```

Then serve the build (`npx astro preview --host 127.0.0.1 --port <free port>`) and open these at 1440
and 390 wide:

- `/`: the lab screen's units, machines and cores match the data.
- `/lab/`: the title's units, and the tallest rack lit on the same ones; the cabinet and the names
  beside it; a box and a name for every stack item, Dash in its colour and linked;
  the new changelog entry first, and pointing at it lights its peak on the range above.
- `/lab/rack/`, `/lab/servers/`, `/lab/r730/`, `/lab/r730-2/`, `/lab/stack/`: every changed part is
  there, solid or dashed as intended, with the right balloon, and the words under the drawing agree.
- `/blog/i-rebuilt-my-homelab-for-an-ai-operator/`: the Sheet 03 card at the end, after a stack change.
- Click (and Enter on) a numbered part on each sheet, and a part and a name on the `/lab/` cabinet:
  the card opens with the new lines; Esc closes it.
- On `/lab/rack/` and `/lab/r730/`, open the lazy tabs (Front, Side, Rear; Exploded,
  R720xd → R730).
- Zero console errors; at 390 the page doesn't scroll sideways
  (`document.documentElement.scrollWidth <= innerWidth`; the sheets pan inside their frame, that's
  fine).
- Take screenshots of the drawings with `prefers-reduced-motion: reduce` emulated: otherwise they
  plot in as they scroll into view, and an early shot shows an empty frame. The land then shows its
  still, which is how to check the redrawn pictures; the live land needs WebGL and motion allowed.
- Search the built HTML of the lab pages and the two live `/views/` partials for port numbers.
- The post and the archive (`/lab/r720xd/`, its views): unchanged (the freeze check), whenever
  shared drawing code, `rack.ts` or the styles changed.

Stop the preview server when done.

## Finish

1. Commit locally, one conventional commit:
   `feat(lab): sync with homelab <short hash>` (body: the items changed). Stage only the lab files
   you edited and the pictures you redrew.
2. Don't push or deploy. Ask the owner.
3. Report: each site change with the homelab commit or file behind it; every new line of copy,
   quoted; what you left off and why (private, not built, ambiguous); the new marker; the checks
   you ran and what you looked at.

## Don'ts

- No provenance, sources, citations, "last measured" dates or "still open" lists on the drawings.
- No layer toggles, cursor readouts or status bars.
- Don't edit post prose or anything the frozen R720xd archive reads, and don't let a shared change
  silently rewrite the post.
- Don't put external-dns, tenants or tenant apps on the lab pages, in lab data or on drawings.
- Don't link or quote the homelab repo on any rendered page: no URL, path or hash. The only
  traces are the source-comment marker in `stack.ts` and the commit subject, both a short hash.
- Don't write to `../homelab`.
