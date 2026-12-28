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

Copyright 2025.
