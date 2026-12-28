# Agent rules

Website for the band The Custard Screams: Next.js (App Router), React, TypeScript, Tailwind, managed with pnpm.
Scripts are in `package.json`; only the traps are written here.

## Checking a change

- Needs Node 26 (`.nvmrc` and `engines`) and the pnpm version in `packageManager` in `package.json`.
- `pnpm check` runs lint, types, the Jest unit tests and the build. Run it on every change.
- Browser tests (Playwright) are not part of `pnpm check`; run them by hand: `pnpm playwright:install` once, then
  `pnpm test:e2e`. More in `e2e/README.md`.
- Playwright's web server (`webServer` in `playwright.config.ts`) builds the site and serves it with `pnpm start` on
  port 3000. Unless `CI` is set, it reuses whatever already answers there, so check that the port is not serving an
  old build or another checkout.
- ESLint ignores `e2e/`; the type check includes it.
- `pnpm build` then runs `next-sitemap` (the `postbuild` script), which writes into `public/`.

## Content lives in more than one place

- The home page is one scrolling page built from `src/app/_components/`. `/music`, `/live-shows` and `/about` are
  separate routes with their own copy of much of the same content. Change both, or say why not.
- Upcoming gig links and press reviews are data in `src/lib/press.ts`. Only add pages confirmed to be genuine and
  about this band.
- Song pages are listed by hand, under `src/app/music/the-custard-screams-ep/`: `validSongs` and the song links in
  `[slug]/page.tsx`, the same links again in `page.tsx` (the EP page), and one file per song in `songs/`.

## Navigation

- The URL hash is the source of truth for the current section on the home page. `src/contexts/README.md` describes it.
- Section ids are typed and listed in `src/lib/types.ts` (`SectionId`, `SECTIONS`). `src/components/Section.tsx` keeps
  a second ordering, `SECTION_ORDER`, which does not agree with it (it has no `home` key). Check both.

## Cookie consent

- Third-party scripts that set cookies wait for consent: analytics for Google Analytics, marketing for Bandsintown.
  The loaders are in `src/components/cookie/`. `/live-shows` is an existing exception that loads the Bandsintown
  script directly; do not copy it.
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
