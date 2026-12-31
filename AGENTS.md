# Agent rules

Website for the band The Custard Screams: Next.js (App Router), React, TypeScript, Tailwind, managed with pnpm.
Scripts are in `package.json`; only the traps are written here.

## Checking a change

- Needs Node 26 (`.nvmrc` and `engines`) and the pnpm version in `packageManager` in `package.json`.
- `pnpm check` runs lint, types, the Jest unit tests and the build. Run it on every change.
- Browser tests (Playwright) are not part of `pnpm check`; run them by hand: `pnpm playwright:install` once, then
  `pnpm test:e2e`. More in `e2e/README.md`.
- Playwright's web server (`webServer` in `playwright.config.ts`) builds the site and serves it with `pnpm start` on
  port 3000, or on `PORT`. Unless `CI` is set, it reuses whatever already answers there, so check that the port is not
  serving an old build or another checkout.
- ESLint ignores `e2e/`; the type check includes it.
- `pnpm build` then runs `next-sitemap` (the `postbuild` script), which writes into `public/`.

## One app, one copy of the content

- The root layout renders the whole site (`src/components/site/Site.tsx`) as full-screen scenes and keeps it mounted.
  Pages under `src/app/` add to it: a detail view (`Sheet`, a modal dialog with its own address) or, for `/music`,
  `/gallery` and `/about`, only `ArriveAt`, which goes to that scene.
- Links to a detail view need `scroll={false}` and `data-opens`. Without `data-opens` the view does not know that Back
  closes it.
- A detail view that changes in place (songs, pictures) has its `Sheet` in a layout above the dynamic segment. A layout
  inside it would close and open the dialog on every change.
- Content is data in `src/lib/`: `songs.ts`, `media.ts`, `press.ts` (gigs and reviews), `band.ts`, `scenes.ts`. Only add
  gigs and reviews confirmed to be genuine and about this band.
- About is always the last scene.

## Motion

- `src/styles/site.css` is a plain page first. All scroll-driven motion is in one block near the end, behind
  `prefers-reduced-motion`, a minimum height and `@supports`.
- The custard between scenes is in `src/components/site/custard/`: WebGL 2 (`glug.ts`), else CSS and SVG
  (`Rubber.tsx`). It needs motion and scroll-driven animation, but not the minimum height.
- A pinned scene is cut off at the screen height, so its content must fit above the bar at 390x664. A browser test
  checks this.

## Cookie consent

- Third-party scripts that set cookies wait for consent: analytics for Google Analytics, marketing for Bandsintown.
  The loaders are in `src/components/cookie/`.
- The stored consent shape is versioned (`CONSENT_VERSION` in `src/lib/types.ts`). `e2e/global-setup.ts` writes it by
  hand, so change them together.

## Environment

- `src/env.js` validates variables at build time. `NEXT_PUBLIC_GA_MEASUREMENT_ID` is read directly in
  `src/app/LayoutCookieComponents.tsx` and is in neither `src/env.js` nor `.env.example`.

## This repository is public

Commit no secrets, private paths, email addresses or personal facts.

## Reuse and AI use

`LICENSE` (MIT) governs every use of this repository, AI training and code generation included: keep its copyright and
permission notice in copies and substantial portions. This file grants nothing.
