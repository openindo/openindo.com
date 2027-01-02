# OpenIndo Catalog Freshness Auditor (`verify-freshness.mjs`)

Zero-dependency Node 18+ script that scans all 259+ YAML entries under `catalog/<category>/*.yml` and reports entries whose `checked` date exceeds the threshold.

## Usage

```bash
# Human-readable report (default threshold: 60 days)
node examples/catalog-verifier/verify-freshness.mjs

# Custom threshold in days
node examples/catalog-verifier/verify-freshness.mjs --max-age=14

# Machine-readable JSON queue of stale entries
node examples/catalog-verifier/verify-freshness.mjs --max-age=30 --json
```

## Scheduled refresh

[`refresh-catalog.yml`](../../.github/workflows/refresh-catalog.yml) feeds the JSON queue to [`scripts/refresh-catalog.mjs`](../../scripts/refresh-catalog.mjs) every Monday and opens one pull request with the result. For each stale entry it reads the official `source` page, asks a language model for the current free-plan values, and sorts the entry into one of three groups:

| Result | Catalog file | Meaning |
| :--- | :--- | :--- |
| Changed | New values, new `checked` date | The page states different values. The PR shows before, after, and the quoted source text. |
| Confirmed | New `checked` date | The page still supports every entry in `limits`. |
| Manual review | Not touched | The page was unreachable, or at least one claim had no evidence. |

Three rules keep model mistakes out of the catalog or in plain sight:

1. The model never sees the current numbers. It gets `___ branch per proyek` and has to look the value up, so it cannot simply agree with an outdated entry.
2. The model returns values and quotes, not text. The script puts the values into the existing sentence, and a `highlight` that repeats a limit follows it.
3. A value counts only when a quote that appears word for word on the page contains it. Anything else goes to manual review.

A model can still read the wrong column of a pricing table. That shows up as a proposed change next to its quote, so compare the two before merging.

### Setup

The workflow stays off until `CATALOG_AI_URL` is set. It works with any OpenAI-compatible chat completions API that supports JSON output and `temperature: 0`, including several providers from [`catalog/ai/`](../../catalog/ai). Use a model with a context window of at least 32K tokens.

| Name | Kind | Example |
| :--- | :--- | :--- |
| `CATALOG_AI_URL` | Repository variable | `https://openrouter.ai/api/v1` |
| `CATALOG_AI_MODEL` | Repository variable | The model ID from your provider |
| `CATALOG_AI_KEY` | Repository secret | The API key from your provider |

Also turn on **Settings > Actions > General > Allow GitHub Actions to create and approve pull requests**.

A run checks up to 40 entries and is skipped while an earlier refresh PR is still open. The workflow runs `npm run check` and `npm test` before it opens a PR, because GitHub holds CI on bot PRs until a maintainer selects **Approve workflows to run**.

### Run it locally

```bash
export CATALOG_AI_URL=... CATALOG_AI_MODEL=... CATALOG_AI_KEY=...
node examples/catalog-verifier/verify-freshness.mjs --max-age=60 --json > /tmp/queue.json
node scripts/refresh-catalog.mjs --queue=/tmp/queue.json --report=/tmp/report.md --batch=5
```
