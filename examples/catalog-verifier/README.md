# OpenIndo Catalog Freshness Auditor (`verify-freshness.mjs`)

Zero-dependency Node 18+ script that scans all 259+ YAML entries under `catalog/<category>/*.yml` and reports entries whose `checked` date exceeds the threshold.

## Usage

```bash
# Human-readable report (default threshold: 60 days)
node examples/catalog-verifier/verify-freshness.mjs

# Custom threshold in days
node examples/catalog-verifier/verify-freshness.mjs --max-age=14

# Machine-readable JSON queue for AI web-search verification pipelines
node examples/catalog-verifier/verify-freshness.mjs --max-age=30 --json
```
