#!/usr/bin/env node
/**
 * OpenIndo CLI (zero dependencies, Node 18+)
 *
 * Commands:
 *   openindo check <slug>         Check .indo.dev availability & 1-click claim link
 *   openindo whois <domain>       Query terminal-friendly WHOIS via whois.indo.dev
 *   openindo rdap <domain>        Query RFC 9083 RDAP JSON via rdap.indo.dev
 *   openindo showcase             List active .indo.dev community domains
 *   openindo free [query]         Search 259+ verified developer free tiers offline
 *   openindo preset [provider]    Print ready-to-use DNS records for popular hosts
 *   openindo mcp [agent]          Print MCP setup command for AI coding agents
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REGISTRY_API = 'https://registry.openindo.com';
const WHOIS_BASE = 'https://whois.indo.dev';
const RDAP_BASE = 'https://rdap.indo.dev';
const MCP_URL = 'https://mcp.indo.domains/mcp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const PRESETS = {
  vercel: [
    { type: 'CNAME', name: '@', value: 'cname.vercel-dns.com', note: 'Apex domain CNAME flattening' },
    { type: 'TXT', name: '_vercel', value: 'vc-domain-verify=<token>', note: 'Domain ownership verification (if requested)' },
  ],
  cloudflare: [
    { type: 'CNAME', name: '@', value: '<project>.pages.dev', note: 'Cloudflare Pages custom domain' },
  ],
  github: [
    { type: 'A', name: '@', value: '185.199.108.153', note: 'GitHub Pages apex IP (optional: .109/.110/.111)' },
    { type: 'CNAME', name: 'www', value: '<username>.github.io', note: 'GitHub Pages www subdomain' },
  ],
  netlify: [
    { type: 'CNAME', name: '@', value: 'apex-loadbalancer.netlify.com', note: 'Netlify apex load balancer' },
  ],
  railway: [
    { type: 'CNAME', name: '@', value: '<project>.up.railway.app', note: 'Railway custom domain target' },
  ],
  render: [
    { type: 'CNAME', name: '@', value: '<service>.onrender.com', note: 'Render web service target' },
  ],
  fly: [
    { type: 'A', name: '@', value: '137.66.x.x', note: 'Fly.io IPv4 from fly ips list (replace with your app IP)' },
    { type: 'AAAA', name: '@', value: '2a09:8280:1::x', note: 'Fly.io IPv6 from fly ips list (replace with your app IP)' },
    { type: 'CNAME', name: '_acme-challenge', value: 'example.com.<hash>.flydns.net', note: 'DNS-01 validation target from fly certs setup' },
  ],
  coolify: [
    { type: 'A', name: '@', value: '203.0.113.10', note: 'Coolify server public IPv4 (replace with your server IP)' },
    { type: 'A', name: '*', value: '203.0.113.10', note: 'Wildcard subdomains on the same Coolify server' },
  ],
};

const PRESET_ALIASES = {
  flyio: 'fly',
  'fly.io': 'fly',
  'fly-io': 'fly',
};

const MCP_GUIDES = {
  claude: `claude mcp add --transport http indo-domains ${MCP_URL}`,
  codex: `codex mcp add indo-domains --url ${MCP_URL}`,
  gemini: `gemini mcp add --transport http indo-domains ${MCP_URL}`,
  opencode: `npx -y @indodomains/mcp`,
  openclaw: `openclaw mcp add indo-domains ${MCP_URL}`,
  cursor: JSON.stringify({ mcpServers: { 'indo-domains': { url: MCP_URL } } }, null, 2),
  antigravity: JSON.stringify({ mcpServers: { 'indo-domains': { serverUrl: MCP_URL } } }, null, 2),
};

function printHelp() {
  console.log(`
OpenIndo CLI (.indo.dev + 259+ Developer Free Tiers)

Usage:
  openindo check <slug>         Check .indo.dev availability & claim URL
  openindo whois <domain>       Fetch plain-text WHOIS from whois.indo.dev
  openindo rdap <domain>        Fetch RFC 9083 RDAP JSON from rdap.indo.dev
  openindo showcase             Show active .indo.dev community domains
  openindo free [query]         Search 259+ developer free tiers (e.g. "ai", "postgres")
  openindo preset [provider]    Print DNS presets (vercel|cloudflare|github|netlify|railway|render|fly|coolify)
  openindo mcp [agent]          Print MCP setup (claude|codex|cursor|antigravity|gemini|opencode|openclaw)

Links:
  Portal   https://openindo.com/dev/
  Docs     https://openindo.com/llms.txt
  GitHub   https://github.com/openindo/openindo.com
`.trim());
}

function normalizeDomain(raw) {
  const clean = String(raw || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  if (!clean) return '';
  return clean.includes('.') ? clean : `${clean}.indo.dev`;
}

function readYamlField(text, key) {
  const m = new RegExp(`^${key}:\\s*(.+)$`, 'm').exec(text);
  return m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
}

function loadCatalog() {
  const dir = path.join(REPO_ROOT, 'catalog');
  if (!fs.existsSync(dir)) return [];
  const cats = fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const items = [];
  for (const cat of cats) {
    const catDir = path.join(dir, cat);
    for (const file of fs.readdirSync(catDir).filter((f) => f.endsWith('.yml')).sort()) {
      const text = fs.readFileSync(path.join(catDir, file), 'utf8');
      items.push({
        category: cat,
        name: readYamlField(text, 'name') || file.replace(/\.yml$/, ''),
        url: readYamlField(text, 'url'),
        highlight: readYamlField(text, 'highlight'),
        summary: readYamlField(text, 'summary'),
        tags: readYamlField(text, 'tags'),
      });
    }
  }
  return items;
}

async function cmdCheck(arg) {
  const domain = normalizeDomain(arg);
  if (!domain) {
    console.error('Usage: openindo check <slug>');
    process.exit(1);
  }
  const r = await fetch(`${REGISTRY_API}/api/check?name=${encodeURIComponent(domain)}`);
  const d = await r.json();
  if (!r.ok || !d.ok) {
    console.error(d.error || `Check failed (HTTP ${r.status})`);
    process.exit(1);
  }
  const slug = d.label || domain.replace(/\.indo\.dev$/, '');
  console.log(`Domain   : ${d.domain}`);
  console.log(`Status   : ${d.available ? 'AVAILABLE' : String(d.status || 'taken').toUpperCase()}`);
  console.log(`Year 1   : ${Number(d.price_create_idr) === 0 ? 'FREE' : `Rp ${Number(d.price_create_idr).toLocaleString('id-ID')}`}`);
  if (d.available) {
    console.log(`Claim    : https://openindo.com/dev/?claim=${encodeURIComponent(slug)}`);
  } else {
    console.log(`WHOIS    : https://whois.indo.dev/${encodeURIComponent(d.domain)}`);
  }
}

async function cmdWhois(arg) {
  const domain = normalizeDomain(arg);
  if (!domain) {
    console.error('Usage: openindo whois <domain>');
    process.exit(1);
  }
  const r = await fetch(`${WHOIS_BASE}/${encodeURIComponent(domain)}`, { headers: { Accept: 'text/plain' } });
  const text = await r.text();
  if (!r.ok) {
    console.error(text.trim() || `WHOIS error (HTTP ${r.status})`);
    process.exit(1);
  }
  process.stdout.write(text);
}

async function cmdRdap(arg) {
  const domain = normalizeDomain(arg);
  if (!domain) {
    console.error('Usage: openindo rdap <domain>');
    process.exit(1);
  }
  const r = await fetch(`${RDAP_BASE}/domain/${encodeURIComponent(domain)}`, { headers: { Accept: 'application/rdap+json' } });
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) {
    console.error(`RDAP error (HTTP ${r.status})`);
    process.exit(1);
  }
  console.log(JSON.stringify(d, null, 2));
}

async function cmdShowcase() {
  const r = await fetch(`${REGISTRY_API}/api/showcase`);
  const d = await r.json();
  if (!r.ok || !d.ok) {
    console.error(`Showcase error (HTTP ${r.status})`);
    process.exit(1);
  }
  console.log(`Active .indo.dev domains (${d.total} total, ${d.live_count} custom DNS):\n`);
  for (const item of d.domains || []) {
    const tag = item.has_dns ? (item.mode === 'ns' ? 'Custom NS' : (item.record_types || []).join(',')) : 'Parked';
    console.log(`- https://${item.domain}  [${tag}]`);
  }
}

function cmdFree(queryArgs) {
  const q = queryArgs.join(' ').trim().toLowerCase();
  const items = loadCatalog();
  if (!items.length) {
    console.error('Catalog directory not found. Visit https://openindo.com/free/');
    process.exit(1);
  }
  const matches = q
    ? items.filter((x) => `${x.category} ${x.name} ${x.highlight} ${x.summary} ${x.tags}`.toLowerCase().includes(q))
    : items;

  console.log(q ? `Found ${matches.length} free-tier services matching "${q}":\n` : `OpenIndo Free-Tier Catalog (${items.length} services):\n`);
  for (const m of matches.slice(0, 20)) {
    const hl = m.highlight ? ` (${m.highlight})` : '';
    console.log(`- [${m.category}] ${m.name}${hl}`);
    console.log(`  ${m.url}`);
  }
  if (matches.length > 20) {
    console.log(`\n... and ${matches.length - 20} more. Browse all at https://openindo.com/free/`);
  }
}

function cmdPreset(provider) {
  const rawKey = String(provider || '').trim().toLowerCase();
  const key = PRESET_ALIASES[rawKey] || rawKey;
  if (!key || !PRESETS[key]) {
    console.log(`Available DNS presets: ${Object.keys(PRESETS).join(', ')}`);
    console.log('Example: openindo preset vercel');
    return;
  }
  console.log(`DNS preset for ${rawKey} (apply in https://openindo.com/dashboard/):\n`);
  for (const rec of PRESETS[key]) {
    console.log(`${rec.type.padEnd(6)} ${rec.name.padEnd(10)} ${rec.value}   # ${rec.note}`);
  }
}

function cmdMcp(agent) {
  const key = String(agent || '').trim().toLowerCase();
  if (!key || !MCP_GUIDES[key]) {
    console.log(`Available AI coding agents: ${Object.keys(MCP_GUIDES).join(', ')}`);
    console.log('Example: openindo mcp claude');
    return;
  }
  console.log(MCP_GUIDES[key]);
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || ['-h', '--help', 'help'].includes(cmd)) {
    printHelp();
    return;
  }
  if (cmd === 'check') return cmdCheck(rest[0]);
  if (cmd === 'whois') return cmdWhois(rest[0]);
  if (cmd === 'rdap') return cmdRdap(rest[0]);
  if (cmd === 'showcase') return cmdShowcase();
  if (cmd === 'free') return cmdFree(rest);
  if (cmd === 'preset') return cmdPreset(rest[0]);
  if (cmd === 'mcp') return cmdMcp(rest[0]);

  console.error(`Unknown command: ${cmd}\n`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
