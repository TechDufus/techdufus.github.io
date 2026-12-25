---
name: lab-sync
description: "Sync the site's lab pages, drawings and changelog with the private homelab repo. Use when the homelab changed, a lab milestone landed, the lab page or the stack needs updating, or before a lab post."
---

# lab-sync

The homelab repo (`../homelab`, private) is the truth; the site shows a curated, public picture of it. A sync reads what changed there since the last one and edits the typed data in `src/data/lab/` and the copy in `labSpec`. Every drawing and page follows.

<critical>
- NEVER publish anything under Privacy, commit messages and this skill included. In doubt → leave it off.
- NEVER invent. The homelab doesn't say it → the site doesn't. No estimates as facts.
- NEVER write to the homelab. NEVER `pull` or `fetch` it unless Matthew asks.
</critical>

Read these when a commit changes something on the site:

- `skill://lab-sync/references/site-map.md`: which data each page follows, the hand-written copy to re-read, and recipes for the data, revisions, changelog and pictures.
- `skill://lab-sync/references/drawing-limits.md`: how much each sheet holds and what breaks it. Read a sheet's section before anything on it appears, disappears or grows.

## Scope

- Paths are relative to the site repo. Work from the homelab's committed `HEAD`: its untracked and modified files are drafts.
- Working in a separate checkout? `../homelab` isn't there. Use its real path in the commands below, and set `HOMELAB` to it.
- Only the lab section changes. NEVER touch posts, the desk (`labSpec.workstation`) or the R720xd's record (rule `frozen-r720xd`).
- NEVER link or quote the homelab repo on a page: no URL, path or hash. It leaves two traces, the marker in `stack.ts` and the commit subject, each a short hash.
- The lab shows no dates: not in a title block, a revision table, the changelog or a line of text. Drawings carry no sources, "still open" lists, layer toggles, readouts or status bars either.
- Off the site by Matthew's decision, whatever the homelab says:
  - external-dns
  - tenants, their apps, and who or what else runs on the cluster
  - whose code CI builds
  - how he reaches the lab from outside, and public tunnels
  - an app of his own whose repo is still private. Once he open-sources it, it goes on the lab and gets a land on `/projects/`
- He doesn't want internals shared: keep cards short and generic.

## Source map: which homelab file answers which site field

| Homelab (committed) | Site field |
|---|---|
| `infra/tofu/talos.tf` `locals` (`talos_version`, `kubernetes_version`, `nodes`) and `proxmox_virtual_environment_vm.talos` (`cpu.cores`, `memory.dedicated` MiB ÷ 1024, `disk.size` GB, `datastore_id` → pool) | `talos-nodes`: `version`, `count`, `vm`, the card's size and "Talos X.Y, running Kubernetes X.Y" line |
| `talos/schematic.yaml` | the Talos card's Image Factory line (extension names only) |
| other `infra/tofu/*.tf` VM resources | `standalone` group items (`ci-1`, `robomp` and any later VM): status, size |
| `kubernetes/flux/platform.yaml` (one Flux `Kustomization` per component) + `kubernetes/platform/<x>/` (HelmRelease/OCIRepository/manifests) | `platform` items: running, `version` |
| `kubernetes/flux/*.yaml` Kustomizations with `path: ./kubernetes/apps/<app>` + `kubernetes/apps/<app>/` | the `apps` group |
| `hosts/proxmox/playbook.yml` task names | the `host-config` card (snapshots, SMART, ZFS events, ntfy, node exporter) and any new plant-room item in the `host` group |
| the Pi's playbook (`hosts/*/playbook.yml`, the folder named after the Pi) | the `rpi` item: "the control node", configured by Ansible. Nothing more about what the Pi runs |
| `inventory/hardware/*.yml` | `server.ts` (the R730, `r730.yml`) and `r730-2.ts` (the R730-2, `r730-2.yml`): drives (maker, model, size, bay, pool), pools (layout, bays), controller name; `nas` in `rack.ts` (how many data disks, their size, the RAID level). Never serials, WWNs, device paths, PCI addresses, firmware, host names, share names or export paths, and nothing about a drive's wear or test results |
| `docs/architecture.md`, the second host's parts table | `r730-2.ts`: CPUs, the DIMMs and their sockets, the NICs' make and count, the GPU and the risers. From Matthew, not the docs: the 8-bay front puts its bays next to the control panel (a blank on the right), with an optical drive fitted. Not recorded, so left off: the PSU wattage. The fan count (six) is the R730 chassis's, from Dell's manual |
| `docs/architecture.md`, its account of the system that exists: Hardware, Proxmox host, Cluster (versions table and component list), rpi-control | what runs (cross-check with the wiring above), the versions, `proxmox.version` |
| `docs/architecture.md` "Not built" (one GitHub issue each) | the planned items |
| `docs/adr/*.md` (indexed in `docs/adr/README.md`) | why something is in or out; an ADR that replaces a choice makes the old item gone |
| `Taskfile.yaml` verbs | how a layer is built (the layer `tool` strings: `Ansible`, `OpenTofu`, `Helm, then Flux`) |
| `mise.toml` | cross-check only: `talosctl`/`kubectl` match the tofu versions. The site prints no CLI versions |
| `git -C ../homelab log` | changelog dates and what changed |
| `inventory/devices.yaml` (`model`, `os`) | `servers.ts` and the `rack.ts` cards: the R730-2's, the Mac mini's and the Pi's model, memory, storage and OS family. Never its addresses, host names, VM ids, firmware or licence levels; nothing about what the Pi runs beyond "control node" and "tie-breaker", or whose jobs the Mac runs |
| `PLAN.md`, retired in `da1179d` (2026-09-29): `git -C ../homelab show <commit>:PLAN.md` | the same answers for older commits (§2 decisions, §4.x "Built YYYY-MM-DD" markers, §6 phases) |

- Ids and names on the site are not the homelab's host names: the Mac mini is `mini`, the second R730 `r730-2` / "R730-2", the VM with the GPU `local-llm` / "Local LLM", the CI VMs `ci-1` and `ci-2` / "CI node 1" and "CI node 2".
- The R720xd and the R430 are powered-off spares off the cabinet. NEVER draw them on a live sheet.

One site item per thing a reader would recognise. A Kustomization that only supports another folds into that item's card; a capability of its own gets its own item. Today's folds:

| Site item | Homelab pieces |
|---|---|
| `flux` | `flux-operator`, `flux-instance.yaml` |
| `external-secrets` | `external-secrets`, `onepassword-connect`, `secret-store` |
| `metrics-server` | `metrics-server` (incl. the kubelet serving-cert approver) |
| `cilium` | `cilium`, `gateway-api-crds`, `gateway` (Cilium's Gateway API serves it) |
| `cert-manager` | `cert-manager`, `cert-manager-issuers` |
| `omp-mesh` | the `mesh` app: its relay, public since 2026-12-25. No version, as its image is built from a commit, so a "chore(mesh): update the relay" is *none*. Its console, its backups and its address stay off |
| `ci-1`, `ci-2` and the Mac mini | the vibemon cluster that runs CI (Matthew is fine with the name): a VM on each host, and the Mac mini, its third node, for the macOS jobs. Its dashboard and webhook path stay off |

A new piece doesn't fit, and the right call isn't obvious? Ask Matthew once, then add the answer here.

## Status rules

- **running**: committed, *and* wired (a tofu resource, a Flux Kustomization whose path holds a HelmRelease or manifests, or a playbook task), *and* described as existing in `docs/architecture.md`. Wired but not described → leave it `planned` and say so in the report.
- **planned**: listed under "Not built" in `docs/architecture.md`, not wired yet.
- **gone**: removed from the repo, replaced by an ADR, or in neither part of `docs/architecture.md`. Delete the item; NEVER leave it dashed. Matthew chose to show it (robomp, say)? Ask first.
- Commits before `da1179d`: a "Built" marker in `PLAN.md` means running; only in its target architecture means planned.
- The docs, the ADRs and the wiring disagree? Leave the item off and ask.
- A known problem (a failing disk, a flaky NIC) isn't published. A disk that gets replaced is a hardware change.
- **Versions are major.minor of the app itself**: an image tag (`metrics-server:v0.9.0` → `0.9`), a chart that versions with its app (`cilium` 1.20.2 → `1.20`), or an explicit comment (`0.5.10 # app v0.20.0` → `0.20`). The chart's version isn't the app's → no `version`. Flux, External Secrets, Proxmox CSI and planned items carry none. A running item's version is also in its card title (`Cilium 1.20`).

## Procedure

1. **Read the marker**, line 1 of `src/data/lab/stack.ts`: `// Synced from homelab @ <short hash> (<YYYY-MM-DD>)`.
2. **List what changed.** Nothing? The site is current; stop.

   ```sh
   git -C ../homelab log --reverse --date=short --format='%h %ad %s' <marker>..HEAD
   git -C ../homelab log --stat --format='--- %h %s' <marker>..HEAD
   git -C ../homelab diff <marker>..HEAD -- docs/architecture.md docs/adr kubernetes/flux infra/tofu hosts inventory talos mise.toml Taskfile.yaml
   ```

   The diff leaves out `kubernetes/platform/` and `kubernetes/apps/` (vendored CRDs run to thousands of lines). Take their changed files from `--stat` and read them at `HEAD`.
3. **Classify each commit:**
   - *stack*: a component, app or VM appeared, went running, changed major.minor, or went away
   - *hardware*: a drive, bay, pool, controller or cabinet device changed
   - *milestone*: `docs/architecture.md` describes something new as existing, or a "Not built" line went away because it's done
   - *none*: fixes, config, docs, skills, scripts, secrets plumbing, DNS, addressing, anything private or off the site by decision. Most commits are this

   All *none*? Move the marker (step 8), commit `chore(lab): homelab <short hash>, nothing to sync`, and stop.
4. **Check each candidate** against the source map and the status rules, in the file at `HEAD`, not the diff alone. Note the site change and the commit behind it.
5. **Edit the data** with the recipes in `site-map.md`. Then re-read the hand-written copy it lists and fix what's no longer true.
6. **Revisions, changelog, pictures**, as `site-map.md` says: a REV per materially changed drawing, an entry per milestone, redrawn pictures after a changelog entry or a change to the rack units in use.
7. **Verify** (below).
8. **Move the marker** to the homelab commit the data now reflects, with that commit's date (`git -C ../homelab log -1 --date=short --format='%h %ad' <hash>`). Usually `HEAD`. Left a later commit out on purpose? Use the last one you fully reflect, and say so.
9. **Finish** (below).

## Privacy

NEVER publish IP addresses, subnets, VLAN IDs, VIPs, VM IDs, MACs, host or DNS names, serials, WWNs, device paths, bucket names, 1Password vault, item or account names, `op://` refs, tokens, SSH keys, firmware versions, port numbers or which port a cable uses, security design (how secrets flow and who holds them, agent autonomy, state encryption), the homelab repo's URL, or anything about location.

Fine: product models, counts, sizes, pool names, tool names, major.minor versions.

`npm run check:lab` finds the ones with a shape or a name, in everything GitHub doesn't have yet. It MUST say it checked names from the homelab: "shapes only" means it didn't find the repo. It can't judge meaning, so re-read every new line against this list and the off-the-site list in Scope.

## Verify

```sh
npm run verify
npm run check:pages -- / /lab/ /lab/rack/ /lab/servers/ /lab/r730/ /lab/r730-2/ /lab/stack/ /blog/i-rebuilt-my-homelab-for-an-ai-operator/ --shots /tmp/lab
```

`verify` covers types, card lengths, the load-time checks in the data, privacy, page weight, script errors, dead links and sideways scrolling. Look at the pictures for the rest:

- `/`: the lab screen's units, machines and cores match the data.
- `/lab/`: the units in the title, and the same ones lit on the tallest rack; a name for every device and stack item, Dash and omp-mesh in their colours and linked; the new changelog entry first.
- Each sheet: every changed part is there, solid or dashed as meant, nothing overlaps, and the words under the drawing agree with it.
- The AI operator post: the Sheet 03 card at the end, after a stack change.

Then, in a browser: click a part you changed, and open the lazy tabs (Front, Side and Rear on `/lab/rack/`; Exploded and R720xd → R730 on `/lab/r730/`). The pictures only show the first tab.

Changed shared drawing code or styles? Prove the R720xd pages came out the same (`drawing-limits.md`, last section).

## Finish

1. Commit locally: `feat(lab): sync with homelab <short hash>`, the changed items in the body. Stage only the lab files you edited and the pictures you redrew.
2. NEVER push. Ask Matthew.
3. Report each site change with the homelab commit behind it; every new line of copy, quoted; what you left off and why (private, not built, unclear); the new marker; what you ran and looked at.
