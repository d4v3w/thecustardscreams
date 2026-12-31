# The Custard Screams Website

Website for band marketing etc.
https://thecustardscreams.com

Built and maintained by Dave @ https://d4v3w.com in partnership with https://fragile-media.co.uk

## Development

Needs Node 26 (see `.nvmrc`) and the pnpm version named in `package.json`.

```bash
pnpm install --frozen-lockfile
pnpm check        # lint, types, unit tests and the build
```

Browser tests are not part of `pnpm check`. Run them by hand (see `e2e/README.md`):

```bash
pnpm playwright:install   # first run only
pnpm test:e2e
```

## Navigation

The site is one page of full-screen scenes: Home, Shows, Music, Gallery, HQ and About.
HQ links to the [custard-hq](https://hq.thecustardscreams.com) app. Songs, pictures, dates, the video,
the review and the privacy policy open over it, each at its own address. About is always the last scene: add new ones
before it (`src/lib/scenes.ts`).

## Gallery and media

`src/lib/media.ts` is the one list of posters, photos and artwork. The gallery, the past shows and
`/media.json` all come from it, newest first. To add an item, upload the image to UploadThing and add an entry (posters need
their `width` and `height`). Images
and videos are hosted there only: they are never committed or served by this site, which includes `next/image`.

Copyright 2025.
