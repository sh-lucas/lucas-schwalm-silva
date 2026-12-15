# Lucas Schwalm Silva

Personal site and live infrastructure monitor.

## Run locally

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

## Cloudflare Pages

Build with `pnpm run build` and publish `dist` as a static site.

## Check

```sh
pnpm run check
pnpm run build
```

`check` runs [Vite+](https://viteplus.dev) format, lint (Oxlint) and type checks; `pnpm exec vp check --fix` fixes formatting. `build` runs the same checks except format, bundles the site, and prerenders the static routes.
