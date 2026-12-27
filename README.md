# The Custard Screams Website

Website for band marketing etc.
https://thecustardscreams.com

Built and maintained by Dave @ https://d4v3w.com in partnership with https://fragile-media.co.uk

## Development

Needs Node 26 (see `.nvmrc`) and the pnpm version named in `package.json`.

```bash
pnpm install --frozen-lockfile
pnpm check        # lint and types
pnpm test         # unit tests
pnpm build
pnpm test:e2e     # browser tests (first run: pnpm playwright:install)
```

Copyright 2025.
