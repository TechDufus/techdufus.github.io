# AGENTS.md

## Project
- Personal site for `techdufus.com`
- Static Astro build (no Jekyll runtime, no redirect layer)
- Deploy target: GitHub Pages via `.github/workflows/deploy.yml`

## Stack
- Astro + TypeScript
- Markdown/MDX content collections (MDX posts can import Astro components, e.g. drawings)
- Design system: Horizon. One pixel-lit horizon runs through the site; every page is a place along it. Tokens in `src/styles/tokens.css` (the drawings read them too: `--gold` is their pale lime ink), shared classes in `src/styles/global.css`, page styles in the page's own `<style>`
- Look: one picture per screen, few words, big Bricolage headings, lots of black. NEVER add cards, ruled lists, kickers, badges, side rails or text that explains the design. Pixels are only ever the land's light, never type or controls
- Motion: ordinary scrolling, always. NEVER pin, morph or scrub anything by scroll position (Matthew's call). A land comes up once when it is first in view, then drifts on its own clock; words beside it lift in through `[data-enter]` (`src/scripts/enter.ts`)
- The land: `src/components/land/Land.astro` (API in its header comment) over the WebGL engine in `src/lib/land/`; `src/components/Opening.astro` opens an inner page on it. Its peaks come from post dates and `labSpec.changelog`, the lab's lit rack units from `src/data/lab/rack.ts`, all at build time
- The night: `src/lib/land/night.ts`, one fixed canvas behind every page (`.night` in `src/layouts/BaseLayout.astro`). Grain, faint stars and a few rising sparks, always moving, always barely there (Matthew's call), and thinned out around words and drawings. NEVER give anything page-sized an opaque background: it hides the night
- Reduced motion holds the land and the night to one frame. Without JS or WebGL there is no night, and still pictures (`public/img/land/`) stand in for the land: `node scripts/land-stills.mjs`. Share cards and icons: `node scripts/share-images.mjs`. Both need the dev server and Chromium
- Drawing kit ("Drawn to spec"): engineering drawings in pale lime ink generated at build time from typed data. Start with `src/components/drawing/README.md`. Two tiers: full sheets (`Sheet` + views; sheet components in `rack/`, `r730/`, `stack/`, plus `r720xd/`, the frozen archive of the old R720xd sheet) and post-sized figures (`src/components/drawing/figure/`: Flow, Stack, Compare, Lanes, Bars on a `Figure` wrapper that lays itself out for desktop and phone; post-specific ones in `post/`). Clickable parts are numbered and open a card (`PartCard` + `template[data-card]`). Helpers in `src/lib/drawing/`, behaviour in `src/scripts/drawing.ts`, styles in `src/styles/drawing.css` and `src/styles/figure.css` (loaded only where a drawing renders)
- No React runtime (`react` and `@astrojs/react` are not installed)

## Local workflow
- Install: `npm install`
- Dev server: `npm run dev`
- Type/content checks: `npm run check`
- Production build: `npm run build`
- Bundle budget check: `npm run check:perf` (after a build; per-page HTML/CSS/JS budgets for home, about, blog, docs, contact, lab, projects, two project pages, the drawing pages `/lab/rack/`, `/lab/servers/`, `/lab/r730/`, `/lab/r730-2/`, `/lab/r720xd/`, `/lab/stack/`, the three posts with drawings (R720xd, AI operator, dotfiles), and the lazily fetched sheet views `/lab/rack/views/`, `/lab/r730/views/`, `/lab/r720xd/views/`)
- Image privacy check: `npm run check:images` (fails if any tracked image has EXIF/XMP location data; strip with `exiftool -all= -overwrite_original <file>`)

## Content locations
- Blog posts: `src/content/blog/*.md` and `*.mdx`
  - The post page prints the title from frontmatter. `src/lib/remark-post.mjs` (wired in `astro.config.mjs`) keeps a body from adding a second `<h1>`: a leading `# heading` that repeats the title is dropped, any other leading `# heading` becomes the standfirst, and later ones become `<h2>`. It also turns an image followed by a bold `Figure N - caption` line into a `<figure>` with a caption
- Writing archive: `src/pages/blog/index.astro` + `src/scripts/writing.ts`. All posts by year; search and tag filters light the matching peaks on the range
- Setup docs: `src/content/docs/setup.md`
- Site-wide metadata/copy/nav: `src/data/site.ts`
  - `featuredProjects`: one tile each on `/projects/`, a page each at `/projects/<id>/`, and the first four are named on home; `featuredRepos` and `earlierWork`: `/projects/`
  - `labSpec`: sheet index, changelog and desk on `/lab/`
  - `business`: drafts for a paid side, rendered nowhere
- Home page: `src/pages/index.astro`. It is about Matthew, not a list of products: one screen (four sides of him, each the way to a tab), then one paragraph and what's new. Keep it to about two screens and NEVER add a section per project
- Lab data: `src/data/lab/` (`types.ts`; `rack.ts` for the cabinet, its devices and network links; `servers.ts` for the four machines that run things (the R730, the R730-2, the Mac mini, the Pi), gathered from the other files; `server.ts` for the R730 as built; `r730-2.ts` for the second R730 as built; `stack.ts` for the software layers; `snapshots/` for the R720xd as built on 2026-09-28, frozen with its own types: the R720xd post and the archived `/lab/r720xd/` sheet read only this, never edit it). Plain values; every clickable thing carries a `card`. Stack items are `running` or `planned` (planned draws as dashed phantom lines): flip the status as the homelab rebuild lands, and every drawing and page follows
- Syncing the lab with the homelab repo (`../homelab`): follow `.omp/skills/lab-sync/SKILL.md` (source map, status rules, drawing limits, privacy scan); the last synced homelab commit is the marker on line 1 of `src/data/lab/stack.ts`
- Lab page: `src/pages/lab.astro` (the cabinet and stack excerpts, the sheet index, changelog, desk); drawing sheets: `src/pages/lab/rack.astro` (Sheet 01), `src/pages/lab/servers.astro` (Sheet 02, the servers), `src/pages/lab/r730.astro` (Sheet 02A, the R730) and `src/pages/lab/r730-2.astro` (Sheet 02B, the R730-2), each opened from its card on Sheet 02, `src/pages/lab/stack.astro` (Sheet 03), with heavy secondary views pre-rendered as partials in `src/pages/lab/*/views.astro` (Sheet 02A's is `src/pages/lab/r730/views.astro`). `src/pages/lab/r720xd.astro` is the frozen archive of the R720xd sheet (stamped SUPERSEDED, off the `/lab/` index, reachable from the post, the changelog and Sheet 02A) on `src/data/lab/snapshots/`; don't change it
- Projects: `src/pages/projects/index.astro` (every project in sight at once) and `src/pages/projects/[id].astro` (one page each). To add one: an entry in `featuredProjects` with its `scene`, its colour token `--<id>` in `src/styles/tokens.css`, and, if it has more to say than its description, a body in `src/components/projects/` listed in `[id].astro`. A new kind of land is a file in `src/lib/land/scenes/`, listed in `src/lib/land/place.ts` and `scripts/land-stills.mjs`
- Global layout + metadata tags (fonts are self-hosted from `@fontsource-variable/*`): `src/layouts/BaseLayout.astro`
- Public icons/manifest: `public/*`

## Guardrails
- Keep the site static-first and GitHub Pages compatible.
- Do not reintroduce legacy Jekyll layouts/includes/collections.
- Do not add redirect scaffolding unless explicitly requested.
- Preserve writing tone and content voice already established in `src/data/site.ts` and markdown content.
- `business.enabled` (`src/data/site.ts`) MUST stay `false`, and its placeholder copy (`[Bracketed]`, `$—`) off every page, until real names and pricing exist.
- No fake forms: contact and waitlist go through real links (email, socials). Never add a form that pretends to submit or collect data; the only form is the client-side blog filter.
- Lab data and drawings are public: never publish switch or gateway port positions, IP addresses, subnets, VLAN IDs, VIPs, VM IDs, internal hostnames, MACs, serials or WWNs, bucket names, credentials or 1Password references, firmware versions, or security design (secrets flow, agent autonomy levels). Leave facts off rather than invent them; no citation or provenance clutter on the drawings.

## Definition of done for changes
- `npm run check` passes.
- `npm run build` passes.
- `npm run check:images` passes (runs in CI before the build).
- For UI/content-impacting work, verify key routes:
  - `/`
  - `/about`
  - `/blog`
  - `/blog/<slug>`
  - `/docs`
  - `/contact`
  - `/lab`
  - `/lab/rack`
  - `/lab/r730`
  - `/lab/r720xd`
  - `/lab/stack`
  - `/projects`
  - `/projects/<id>`
