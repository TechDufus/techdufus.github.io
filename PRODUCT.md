# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Engineers and self-hosters who find Matthew through a post, a repo or a product, and want to see whether his tools are worth trying. Secondary: people judging the depth of his platform, homelab and agent work.

## Product Purpose

techdufus.com is the home of TechDufus (Matthew), a platform and agentic engineer. It holds his writing, his homelab and the products he ships. Home is about all of him (AI engineer, homelabber, nerd, human) and stays short; the products live on `/projects/`, which has to hold many more. Success, confirmed by Matthew on 2026-12-23: the right visitor tries something he built (YahwAI, omp-mesh, omp-cloud, dash or ompcraft).

## Positioning

The tools come out of a homelab he really runs, and the site documents that lab as engineering drawings generated from its own data. A visitor can go from a product, to the machine it runs on, to the post about what broke.

## Operating Context

Static Astro site on GitHub Pages. No server, no accounts, no live lab data. Visitors arrive on phones and desktops, often from a search result straight into a post.

## Capabilities and Constraints

- Every existing post and public URL keeps working, along with RSS, metadata and social images.
- The generated lab drawings stay. They may be restyled. The archived R720xd sheet and its data stay frozen.
- `business.enabled` stays `false`: no consulting services, prices or waitlist until real ones exist.
- No fake forms, invented numbers or testimonials.
- Lab pages never show IP addresses, subnets, VLAN or VM IDs, internal hostnames, serials, firmware versions, credentials or security design.
- A static page must not present build-time or hand-kept facts as live.

## Brand Commitments

- The name TechDufus and his first-person voice: plain, dry, honest about mistakes.
- The Horizon design: pixel-lit lands and planets through the whole site. Each page has the colours of its word on Home, and each product its own planet and land. He picked the pixel look on 2026-12-23 after rejecting anything busier, and asked for more colours and planets on 2026-12-24, with pass.omp.sh as the reference for both.
- Simplicity he admires: the stencil.so sites. One picture, few words, lots of black.
- References he named: sero-ai.dev (0xSero) and mia-ai.net (Mia). They set the bar for offering products beside the work, not the look.

## Evidence on Hand

- Posts since 2020: `src/content/blog/`
- Products with real screenshots: `src/data/site.ts` (`featuredProjects`), `public/img/projects/`
- Open-source repos with star counts: `src/data/site.ts` (`featuredRepos`)
- Lab hardware, network and software: `src/data/lab/`
- Lab changelog, newest first: `labSpec.changelog` in `src/data/site.ts`
- Absent, never to be invented: testimonials, customer names, user counts, revenue.

## Product Principles

1. A visitor can reach a product they can try from any page.
2. Show the thing itself before describing it.
3. Connect the work: product, machine, post and repo point at each other.
4. Every number has a source and a date.
5. Six years of work reads as organized, not as a pile.

## Accessibility & Inclusion

Keyboard-operable drawings, visible focus and reduced-motion support already exist and must survive.
