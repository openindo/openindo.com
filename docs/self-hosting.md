# Local Development & Static Export

OpenIndo is a Next.js App Router application configured for static export (`output: 'export'`).

## Prerequisites

- Node.js 20+ (see `.nvmrc`)
- npm 10+

## Quick Start

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Validate Community Data

Run all schema validators before opening a pull request:

```bash
make check
```

Or individually:

```bash
node scripts/check-catalog.mjs
node scripts/check-wall.mjs
node scripts/check-open-source.mjs
```

## Production Static Build

```bash
NEXT_PUBLIC_REPO_PUBLIC=1 npm run build
```

The static bundle is generated in `out/` and can be hosted on any static web server or CDN.
