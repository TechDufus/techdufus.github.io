# techdufus.com

Matthew's personal site; he writes as TechDufus. Static Astro (TypeScript, Markdown, MDX), no server. A push to `main` deploys it to GitHub Pages. Who it's for and why: `PRODUCT.md`.

<critical>
- This repo is public: source, comments, commit messages, this file. NEVER put a private lab value in any of it (see The lab).
- NEVER claim more than is true today. No invented numbers, customers or testimonials. Can't back it up? Leave it out.
</critical>

## Commands

| Need | Command |
|---|---|
| Install | `npm ci` |
| Dev server | `npm run dev`. Started by an agent, it moves to the background and stays there: `npx astro dev stop` ends it, and comes first when you need a fresh one |
| Check, build and check the result | `npm run verify` |
| Types, location data in pictures, private lab values | `npm run check` |
| Build to `dist/` | `npm run build` |
| Page weight, after a build | `npm run check:perf` |
| Every page in a real browser, after a build | `npm run check:pages` |
| New post | `./scripts/newpost "Title"` |

- CI runs `check`, `build` and `check:perf`. A miss blocks the deploy.
- `check:perf` weighs only the pages in `PAGES` in `scripts/check-performance.mjs`. New kind of page? Add it.
- `check` reads private names from `../homelab`. Working in a copy somewhere else? Set `HOMELAB=<path>`, or it skips them.
- A picture has location data? `exiftool -all= -overwrite_original <file>`.

## Design: Horizon

Pixel-lit lands and planets run through the site; every page is a place on one, in its own colours.

- One picture per screen, few words, big Bricolage headings, lots of black.
- Every page wears one theme: Home ember, Projects bloom, Lab tide, Writing and posts violet, About and Support sand, Setup grove; a project has its own. The four words on Home are the key: a word has the colour of its page, and so does a link on Home. `src/lib/land/themes.ts` has them, `src/styles/tokens.css` their text colours. NEVER write a colour by hand that a theme gives.
- A planet, after pass.omp.sh: pixels crowd up to its edge, the edge is one bright line, sparks thin out into the night. NEVER a smooth gradient or a glow.
- His photo on About stays a plain photo. Only its edge is pixels, in the page's colours.
- NEVER add cards, ruled lists, kickers, badges, side rails, or text that explains the design.
- Pixels are the land's light, NEVER type or controls.
- Scrolling is ordinary. NEVER pin, morph or scrub anything by scroll position.
- A land comes up once, when first in view, then drifts on its own clock. Words beside it lift in through `[data-enter]` (`src/scripts/enter.ts`).
- The night is one fixed canvas behind every page (`.night` in the layout): grain, faint stars and a few rising sparks, always moving, always barely there (Matthew's call), thinning out around words and drawings. NEVER give anything page-sized an opaque background; it hides the night.
- Reduced motion holds land and night to one frame. No JS or WebGL → still pictures, no night.
- Astro components only. NEVER add React, Tailwind, shadcn or another UI runtime.
- Tokens: `src/styles/tokens.css` (`--gold` is the drawings' ink, the page's own colour). Shared classes: `src/styles/global.css`. The rest: the page's own `<style>`.

## Where things live

| To change | Go to |
|---|---|
| Nav, metadata, the lab's sheet index, changelog and desk | `src/data/site.ts` |
| Home | `src/pages/index.astro`. It's about Matthew: one screen with four sides of him, each the way to a tab, then one paragraph and what's new. About two screens in all. NEVER a section per project |
| The projects page | `src/pages/projects/index.astro`. Every project in sight at once, a tile each, then `featuredRepos` and `earlierWork` from `src/data/site.ts` |
| A project | `featuredProjects` in `src/data/site.ts` gives it a tile and a page at `/projects/<id>/` (home names the first four). It needs a `scene`, with a `ball`, its planet on `/projects/`; the scene's theme in `LAND_THEMES`; its colour `--<id>` in `tokens.css`; if it has more to say, a body in `src/components/projects/`, listed in `src/pages/projects/[id].astro` |
| A post | `src/content/blog/`; MDX can import drawings |
| The writing archive | `src/pages/blog/index.astro`, `src/scripts/writing.ts`. Every post, by year; search and tags light the matching peaks |
| The setup page | `src/content/docs/setup.md` |
| A land | `src/components/land/Land.astro` (API in its header), `src/components/Opening.astro` for the top of an inner page, engine in `src/lib/land/`. A new kind is a file in `src/lib/land/scenes/`, listed in `src/lib/land/place.ts`. A planet in its sky is `orb`, placed by `ORBS` in `src/lib/land/shape.ts` |
| His photo | `src/components/Portrait.astro`, its edge in `src/lib/land/rim.ts` |
| The night | `src/lib/land/night.ts` |
| A drawing | `src/components/drawing/README.md` first |
| Layout, meta tags, fonts | `src/layouts/BaseLayout.astro`. Fonts are self-hosted, from `@fontsource-variable/*` |
| Icons, web manifest | `public/` |

- A post's title comes from its frontmatter. `src/lib/remark-post.mjs` (wired in `astro.config.mjs`) drops a leading `# heading` that repeats it, makes any other leading one the standfirst and later ones `<h2>`, and turns an image followed by a bold `Figure N - caption` line into a `<figure>`.
- The land is built from data, at build time: its peaks are the posts and the lab changelog, its lit rack units come from `src/data/lab/rack.ts`. So a new post, a changelog entry, a change to the units in use, to a scene, a theme or a page's land leaves the stills (`public/img/land/`) and the share cards stale. Start a fresh `npm run dev`, run `node scripts/land-stills.mjs` and `node scripts/share-images.mjs` (both need Chromium; the second also draws the icons), and commit the pictures with the change.

## The lab

- Every lab page, count and drawing follows the typed data in `src/data/lab/`. Syncing it with the homelab repo: `.omp/skills/lab-sync/SKILL.md`.
- NEVER publish IP addresses, subnets, VLAN or VM IDs, hostnames, MACs, serials, port numbers, bucket names, firmware versions, credentials or how they're kept, security design, remote access, tenants, or known faults.
- `npm run check:lab` knows shapes and names, not meaning. Read what you wrote.
- The lab shows no dates, in its drawings, its changelog or its text. A drawing carries no sources or "as built" either.
- The R720xd post, its figures and `/lab/r720xd/` are a record of 2026-09-28. Change them only when Matthew asks for that change.

## Words

- His voice: first person, plain, dry, short. Match `src/data/site.ts` and the posts. No marketing, no em dashes.
- Posts are signed TechDufus. His full name is on Home, under "human", and on About; a few old posts mention it, and stay as they are.
- `business` in `src/data/site.ts` is a draft. NEVER render it until its names and prices are real.
- NEVER fake a form. Contact is real links; the only form is the blog filter.

## Tried and dropped

NEVER bring these back without a new reason from Matthew.

- Green for all of his own pages (2026-12-24): he wants more colour, a theme for each page.
- His photo drawn in pixels (2026-12-24): he wants the real photo, with pixels only on its edge.
- Scroll-driven scenes on home (2026-12-23): he wants normal scrolling.
- A section per project on home (2026-12-23): it's about him, and the projects outgrew it.
- Gold on cards, with a scripted site guide (2026-12-23): too busy.
- "As built" on the drawings (2026-12-24): reads as weird.
- Dates in the lab, on the drawings and in the changelog (2026-12-25): he doesn't care about them.
- Jekyll layouts and redirect pages (2026-02): nothing needs them.

## Done

- `npm run verify` passes after your last edit.
- You looked at every page you changed, at both sizes: `npm run check:pages -- /lab/ --shots <dir>`. Changed something shared, like a token, the layout or the drawing kit? Look at every kind of page.
