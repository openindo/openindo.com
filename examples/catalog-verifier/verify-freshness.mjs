#!/usr/bin/env node
/**
 * OpenIndo Catalog Freshness Auditor (zero dependencies, Node 18+)
 *
 * Scans catalog/<category>/*.yml entries, reports stale verification dates (> max-age days),
 * and outputs a machine-readable queue ready for automated AI web-search verification.
 *
 * Usage:
 *   node examples/catalog-verifier/verify-freshness.mjs [--max-age=60] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const maxAgeArg = args.find((a) => a.startsWith('--max-age='));
const maxAgeDays = maxAgeArg ? Number(maxAgeArg.split('=')[1]) : 60;
const asJson = args.includes('--json');

const catalogDir = path.resolve(process.cwd(), 'catalog');
if (!fs.existsSync(catalogDir)) {
  console.error('Run this script from the repository root where catalog/ exists.');
  process.exit(1);
}

function readField(text, key) {
  const m = new RegExp(`^${key}:\\s*(.+)$`, 'm').exec(text);
  return m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
}

const dirs = fs.readdirSync(catalogDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const now = Date.now();
let total = 0;
const stale = [];

for (const cat of dirs) {
  const catPath = path.join(catalogDir, cat);
  const files = fs.readdirSync(catPath).filter((f) => f.endsWith('.yml')).sort();
  for (const file of files) {
    total += 1;
    const text = fs.readFileSync(path.join(catPath, file), 'utf8');
    const name = readField(text, 'name') || file.replace(/\.yml$/, '');
    const source = readField(text, 'source') || readField(text, 'url');
    const checked = readField(text, 'checked');
    const ts = checked ? Date.parse(checked) : NaN;
    const ageDays = Number.isFinite(ts) ? Math.floor((now - ts) / 86400000) : null;
    if (ageDays === null || ageDays > maxAgeDays) {
      stale.push({
        category: cat,
        file: `catalog/${cat}/${file}`,
        name,
        source,
        last_checked: checked || null,
        age_days: ageDays,
      });
    }
  }
}

if (asJson) {
  console.log(JSON.stringify({ total, categories: dirs.length, max_age_days: maxAgeDays, stale_count: stale.length, stale }, null, 2));
} else {
  console.log('OpenIndo Catalog Freshness Audit');
  console.log(`Total services: ${total} across ${dirs.length} categories | Threshold: ${maxAgeDays} days | Needs re-verification: ${stale.length}`);
  for (const s of stale.slice(0, 15)) {
    console.log(`- [${s.category}] ${s.name} (${s.age_days ?? 'unknown'}d) -> ${s.source}`);
  }
  if (stale.length > 15) console.log(`... and ${stale.length - 15} more. Pass --json for full queue.`);
}
