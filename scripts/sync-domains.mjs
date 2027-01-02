#!/usr/bin/env node
// Auto-sync public .indo.dev domain directory from https://openindo.com/api/openindo/explore
// Zero secrets, public data only (domain, status, registration date, public handle).
import fs from 'node:fs';
import path from 'node:path';

const API_URL = process.env.OPENINDO_EXPLORE_URL || 'https://openindo.com/api/openindo/explore';
const TRANSPARENCY_URL = process.env.OPENINDO_TRANSPARENCY_URL || 'https://openindo.com/api/openindo/transparency';
const ROOT = process.cwd();
const OUT_JSON = path.join(ROOT, 'domains', 'index.json');
const OUT_MD = path.join(ROOT, 'DOMAINS.md');
const README_EN = path.join(ROOT, 'README.md');
const README_ID = path.join(ROOT, 'README.id.md');

function fmtDate(ms) {
  if (!ms) return '–';
  try {
    return new Date(Number(ms)).toISOString().slice(0, 10);
  } catch {
    return '–';
  }
}

function escMd(s) {
  return String(s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function replaceBlock(filePath, startTag, endTag, inner) {
  if (!fs.existsSync(filePath)) return false;
  const raw = fs.readFileSync(filePath, 'utf8');
  const sIdx = raw.indexOf(startTag);
  const eIdx = raw.indexOf(endTag);
  if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) return false;
  const next = `${raw.slice(0, sIdx + startTag.length)}\n${inner}\n${raw.slice(eIdx)}`;
  if (next !== raw) {
    fs.writeFileSync(filePath, next);
    return true;
  }
  return false;
}

function readCounts(stats, keys) {
  const counts = {};
  for (const key of keys) {
    const raw = stats?.[key];
    const value = typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : raw;
    if (!Number.isSafeInteger(value) || value < 0) throw new Error(`Invalid count: ${key}`);
    counts[key] = value;
  }
  return counts;
}

function parseDirectory(data) {
  const { domains, builders } = data;
  const stats = readCounts(data.stats, ['total_domains', 'active_sites', 'total_builders', 'active_builders']);
  if (!Array.isArray(domains) || domains.length !== stats.total_domains
      || !domains.every((d) => typeof d?.domain === 'string' && d.domain.endsWith('.indo.dev'))
      || !Array.isArray(builders)) {
    throw new Error('Incomplete directory');
  }
  return { stats, domains, builders };
}

function parseTransparency(data) {
  const { blocked_patterns, forbidden_exact, takedowns } = data;
  const stats = readCounts(data.stats, [
    'reserved_labels', 'forbidden_exact_labels', 'blocked_pattern_rules',
    'total_protected_rules', 'total_takedowns', 'total_aup_consents_logged',
  ]);
  const validList = (list, count) => Array.isArray(list) && list.length === count
    && list.every((item) => typeof item === 'string' && item.length > 0);
  if (!validList(blocked_patterns, stats.blocked_pattern_rules)
      || !validList(forbidden_exact, stats.forbidden_exact_labels)
      || !Array.isArray(takedowns) || takedowns.length !== stats.total_takedowns
      || !takedowns.every((t) => typeof t?.domain === 'string' && t.domain.length > 0)) {
    throw new Error('Incomplete transparency log');
  }
  return {
    policy_version: data.policy_version || '1.1',
    stats, blocked_patterns, forbidden_exact,
    takedowns: takedowns.map(({ domain, status, reason, date }) => ({ domain, status, reason, date })),
  };
}

// A failed feed must leave its last complete snapshot in place without blocking the other feed.
async function fetchFeed(name, url, parse) {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'OpenIndo-Domains-Sync/1.0' },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data?.ok) throw new Error('Invalid payload');
    return parse(data);
  } catch (err) {
    console.warn(`[sync-domains] ${name} sync skipped:`, err.message);
    return null;
  }
}

function writeDirectory(data) {
  const { stats } = data;

  // Public-only normalized domain entries (newest first)
  const domains = data.domains.map((d) => {
    const gh = d.owner?.github_login ? String(d.owner.github_login).trim() : null;
    const handle = gh || (d.owner?.handle ? String(d.owner.handle).trim() : null);
    return {
      domain: String(d.domain).toLowerCase(),
      status: d.is_live ? 'live' : 'parked',
      mode: d.mode === 'ns' ? 'ns' : 'hosted',
      registered_at: fmtDate(d.registered_at),
      owner: handle ? `@${handle.replace(/^@/, '')}` : null,
      github: gh || null,
    };
  });

  // Top builders with active sites
  const topBuilders = data.builders
    .filter((b) => Number(b?.active_sites || 0) > 0)
    .slice(0, 15)
    .map((b, i) => ({
      rank: i + 1,
      handle: b.github_login || b.handle || b.name || 'builder',
      github: b.github_login || null,
      active_sites: Number(b.active_sites || 0),
      total_domains: Number(b.total_domains || 0),
    }));

  // 1. Write domains/index.json (deterministic, no noisy timestamp)
  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  const jsonOut = JSON.stringify({ stats, top_builders: topBuilders, domains }, null, 2) + '\n';
  fs.writeFileSync(OUT_JSON, jsonOut);

  // 2. Write DOMAINS.md
  const topRows = topBuilders.length
    ? topBuilders
        .map((b) => {
          const link = b.github
            ? `[@${escMd(b.github)}](https://github.com/${encodeURIComponent(b.github)})`
            : `[@${escMd(b.handle)}](https://openindo.com/@${encodeURIComponent(b.handle)})`;
          return `| ${b.rank} | ${link} | **${b.active_sites}** | ${b.total_domains} |`;
        })
        .join('\n')
    : '| – | – | 0 | 0 |';

  const domRows = domains
    .map((d) => {
      const badge = d.status === 'live' ? '🟢 Live' : '⚪ Parked';
      const ownerCell = d.github
        ? `[@${escMd(d.github)}](https://github.com/${encodeURIComponent(d.github)})`
        : d.owner
          ? escMd(d.owner)
          : '–';
      return `| [\`${escMd(d.domain)}\`](https://${encodeURIComponent(d.domain)}) | ${badge} | ${ownerCell} | ${d.registered_at} | [RDAP](https://openindo.com/dev/whois/?d=${encodeURIComponent(d.domain)}) |`;
    })
    .join('\n');

  const md = `# Registered \`.indo.dev\` Domains

<p>
  <a href="https://openindo.com/explore/"><img alt=".indo.dev domains" src="https://openindo.com/api/openindo/badge/domains.svg"></a>
  <a href="https://openindo.com/dev/"><img alt="Claim free .indo.dev" src="https://img.shields.io/badge/claim-.indo.dev%20free-ef3340?style=flat-square"></a>
</p>

Auto-synced from the live public OpenIndo registry ([openindo.com/explore](https://openindo.com/explore/)). Do not edit this file manually.

- **Total registered domains:** **${stats.total_domains.toLocaleString('en-US')}**
- **Active live sites (custom DNS / NS):** **${stats.active_sites.toLocaleString('en-US')}**
- **Builders:** **${stats.total_builders.toLocaleString('en-US')}** (**${stats.active_builders.toLocaleString('en-US')}** with live sites)
- **Machine-readable JSON:** [\`domains/index.json\`](domains/index.json)

## Top Builders (Active Sites)

| Rank | Builder | Live Sites | Total Domains |
| :---: | :--- | :---: | :---: |
${topRows}

## All Registered Domains (${domains.length.toLocaleString('en-US')})

| Domain | Status | Builder | Registered | Lookup |
| :--- | :---: | :--- | :---: | :---: |
${domRows}
`;
  fs.writeFileSync(OUT_MD, md);

  // 3. Update latest 10 domains block in README.md and README.id.md
  const latest10 = domains.slice(0, 10);
  const latestEnRows = latest10
    .map((d) => {
      const badge = d.status === 'live' ? '🟢 Live' : '⚪ Parked';
      const ownerCell = d.github ? `[@${escMd(d.github)}](https://github.com/${encodeURIComponent(d.github)})` : (d.owner || '–');
      return `| [\`${escMd(d.domain)}\`](https://${encodeURIComponent(d.domain)}) | ${badge} | ${ownerCell} | ${d.registered_at} |`;
    })
    .join('\n');

  const enBlock = `**${stats.total_domains.toLocaleString('en-US')}** registered \`.indo.dev\` domains · **${stats.active_sites.toLocaleString('en-US')}** live sites · **${stats.total_builders.toLocaleString('en-US')}** builders (auto-synced by bot from [openindo.com/explore](https://openindo.com/explore/)).

| Latest Domain | Status | Builder | Registered |
| :--- | :---: | :--- | :---: |
${latestEnRows}

👉 **[Browse all ${stats.total_domains.toLocaleString('en-US')} domains in DOMAINS.md](DOMAINS.md)** · **[JSON](domains/index.json)** · **[Realtime Explore](https://openindo.com/explore/)**`;

  const idBlock = `**${stats.total_domains.toLocaleString('id-ID')}** domain \`.indo.dev\` terdaftar · **${stats.active_sites.toLocaleString('id-ID')}** situs aktif · **${stats.total_builders.toLocaleString('id-ID')}** builder (otomatis disinkronkan bot dari [openindo.com/explore](https://openindo.com/explore/)).

| Domain Terbaru | Status | Builder | Terdaftar |
| :--- | :---: | :--- | :---: |
${latestEnRows}

👉 **[Lihat semua ${stats.total_domains.toLocaleString('id-ID')} domain di DOMAINS.md](DOMAINS.md)** · **[JSON](domains/index.json)** · **[Explore Realtime](https://openindo.com/explore/)**`;

  replaceBlock(README_EN, '<!-- DOMAINS_SYNC:START -->', '<!-- DOMAINS_SYNC:END -->', enBlock);
  replaceBlock(README_ID, '<!-- DOMAINS_SYNC:START -->', '<!-- DOMAINS_SYNC:END -->', idBlock);

  console.log(`Synced ${domains.length} .indo.dev domains (${stats.active_sites} live sites, ${stats.total_builders} builders).`);
}

function writeTransparency(cleanJson) {
  const outBlockJson = path.join(ROOT, 'policies', 'blocklist.json');
  const outBlockMd = path.join(ROOT, 'policies', 'BLOCKLIST_AND_TRANSPARENCY.md');
  fs.mkdirSync(path.dirname(outBlockJson), { recursive: true });

  const tdRows = (cleanJson.takedowns.length
    ? cleanJson.takedowns.map((t) => `| \`${escMd(t.domain)}\` | \`${escMd(t.status || 'serverHold')}\` | ${escMd(t.reason || 'AUP violation')} | ${escMd(t.date || '–')} |`).join('\n')
    : '| – | – | No suspended domains recorded yet | – |');

  const patChips = cleanJson.blocked_patterns.map((p) => `\`${escMd(p)}\``).join(', ');
  const forbChips = cleanJson.forbidden_exact.map((p) => `\`${escMd(p)}\``).join(', ');

  const blockMd = `# Public Blocklist & Moderation Transparency Log

Auto-synced from the live OpenIndo registry (\`https://openindo.com/api/openindo/transparency\`). Do not edit manually.

> **Privacy Notice (UU PDP & RFC 9537):** This log contains **zero personal data** (no registrant names, emails, or IP addresses). Only aggregate counts, active pre-registration block rules, and publicly suspended (\`serverHold\`) domain labels are listed.

## Live Protection Summary (Policy v${escMd(cleanJson.policy_version)})

| Metric | Live Count |
| :--- | :---: |
| **Total Active Protection & Block Rules** | **${Number(cleanJson.stats.total_protected_rules || 0).toLocaleString('en-US')}** |
| Reserved & Protected Dictionary Labels | ${Number(cleanJson.stats.reserved_labels || 0).toLocaleString('en-US')} |
| Exact Forbidden Brand / Bank / Gov Labels | ${Number(cleanJson.stats.forbidden_exact_labels || 0).toLocaleString('en-US')} |
| Active Anti-Phishing / Judol / Illegal Pattern Rules | ${Number(cleanJson.stats.blocked_pattern_rules || 0).toLocaleString('en-US')} |
| Suspended / \`serverHold\` Domains Logged | ${Number(cleanJson.stats.total_takedowns || 0).toLocaleString('en-US')} |
| Explicit AUP Consents Logged (since v1.1) | ${Number(cleanJson.stats.total_aup_consents_logged || 0).toLocaleString('en-US')} |

- **Machine-readable JSON:** [\`policies/blocklist.json\`](blocklist.json)
- **Report an abusive domain (\`< 6h\` emergency SLA):** https://openindo.com/dev/report/ or \`abuse@openindo.com\`

## Suspended / \`serverHold\` Domains (${cleanJson.takedowns.length})

| Domain | Status | Category / Reason | Date |
| :--- | :---: | :--- | :---: |
${tdRows}

## Active Blocked Substring Patterns (${cleanJson.blocked_patterns.length})

Any registration attempt matching these anti-phishing, online gambling (judol), illegal lending (pinjol), social-aid scam (bansos), banking impersonation, or illegal content patterns is automatically rejected before registration:

${patChips}

## Exact Protected Brand, Bank & Government Labels (${cleanJson.forbidden_exact.length})

${forbChips}
`;
  fs.writeFileSync(outBlockJson, JSON.stringify(cleanJson, null, 2) + '\n');
  fs.writeFileSync(outBlockMd, blockMd);
  console.log(`Synced transparency log (${cleanJson.stats.total_protected_rules} protection rules, ${cleanJson.takedowns.length} takedowns).`);
}

async function main() {
  const [directory, transparency] = await Promise.all([
    fetchFeed('explore', API_URL, parseDirectory),
    fetchFeed('transparency', TRANSPARENCY_URL, parseTransparency),
  ]);
  if (!directory && !transparency) throw new Error('No valid snapshots to sync');
  if (directory) writeDirectory(directory);
  if (transparency) writeTransparency(transparency);
}

main().catch((err) => {
  console.error('[sync-domains]', err.message);
  process.exit(1);
});
