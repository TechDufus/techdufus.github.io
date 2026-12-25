# { TechDufus }

Personal site for `techdufus.com`, built with Astro and deployed to GitHub Pages.

Design: Horizon. Pixel-lit lands and planets run through the site, and every page is a place on one, in its own colours. The land is drawn in WebGL by `src/lib/land/`, with still pictures for everyone else. Its peaks are the posts and the lab changelog, so publishing grows the range.

Pages: home, projects, lab (`/lab/` and its drawing sheets), writing (`/blog/`, `/blog/<slug>/`), about, contact, support, docs.

## Run locally

```bash
npm install
npm run dev
```

## Check and build

```bash
npm run verify   # everything below, in order

npm run check         # types, location data in pictures, private lab values
npm run build
npm run check:perf    # HTML, CSS and JS budgets for the built pages
npm run check:pages   # opens every built page in Chromium, desktop and phone
```

## Content

- Blog posts: `src/content/blog/*.md` (new post: `./scripts/newpost "Title"`)
- Docs: `src/content/docs/*.md`
- Site copy, navigation, metadata, products, repos, lab changelog: `src/data/site.ts`
- Lab hardware and software: `src/data/lab/`
- Design tokens: `src/styles/tokens.css`

## Deploy

- GitHub Actions workflow: `.github/workflows/deploy.yml`
- Custom domain: `public/CNAME`
