# Contributing to OpenIndo

Thank you for helping build open developer infrastructure and directories for Indonesia.

You can contribute in five ways:
1. **`.indo.dev` Subdomain via Pull Request (`domains/<name>.json`)**: register or manage your `.indo.dev` DNS records via GitOps PR. See [domains/README.md](domains/README.md).
2. **Code, CLI & Docs**: improve `bin/openindo.mjs`, `components/`, `docs/`, `examples/`, or `tests/`.
3. **Free-Tier Catalog (`catalog/`)**: add or update verified developer services at [openindo.com/free](https://openindo.com/free/).
4. **Nusantara Developer Wall (`wall/`)**: add your profile at [openindo.com/wall](https://openindo.com/wall/).
5. **Indonesian Open-Source Directory (`open-source/`)**: submit active Indonesian OSS repos at [openindo.com/open-source](https://openindo.com/open-source/).

> [!TIP]
> No time for a PR? [Propose a service](https://github.com/openindo/openindo.com/issues/new?template=add-service.yml), [report stale data](https://github.com/openindo/openindo.com/issues/new?template=stale-data.yml), or [report a bug](https://github.com/openindo/openindo.com/issues/new?template=bug_report.yml) via GitHub Issues.

---

## Quick Workflow

```bash
npm ci
npm test        # run CLI, freshness auditor & SVG XML tests
npm run check   # validate catalog/, wall/ & open-source/ YAML files
```

Both `npm test` and `npm run check` run automatically in GitHub Actions CI on every pull request.

---

## Adding or Updating a Free-Tier Entry (`catalog/`)

1. Create or edit `catalog/<category>/<id>.yml` (`<id>` uses lowercase letters, numbers, and hyphens).
2. Copy limits directly from the **official pricing/docs page** (no affiliate links, no blog summaries).
3. Set `checked` to today's date (`YYYY-MM-DD`).
4. Add the official square icon at `public/logos/<id>.png` (min 64px) or `.svg`.

```yaml
name: Service Name
url: https://official-site.com
category: database            # slug from catalog/_categories.yml
summary: One-sentence factual summary of what is free.
highlight: 500 MB             # optional key figure, max 24 chars
limits:                       # 1 to 5 concrete limits
  - 500 MB storage
  - 1 project
requires: No credit card      # optional requirement note
type: free-tier               # free-tier | credits | open-source | free | trial
source: https://official-site.com/pricing
checked: 2026-12-31           # YYYY-MM-DD
tags: [postgres, serverless]  # optional
local: false                  # true if built in Indonesia
```

## Adding Yourself to the Nusantara Wall or Open-Source Directory

- Nusantara Wall: see [wall/README.md](wall/README.md)
- Indonesian Open Source: see [open-source/README.md](open-source/README.md)

## Writing Style

Keep descriptions concise, factual, and free of promotional superlatives or affiliate links. Avoid em-dashes (`—`).
