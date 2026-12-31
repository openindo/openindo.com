#!/usr/bin/env node
/**
 * Sandbox / CI Preview DNS Helper for .indo.dev (zero dependencies, Node 18+)
 *
 * Usage:
 *   # Check availability & live WHOIS/RDAP (no API key required)
 *   node preview-dns.mjs check mypreview
 *
 *   # Point an existing .indo.dev domain to a sandbox preview target (requires INDO_DOMAINS_API_KEY)
 *   INDO_DOMAINS_API_KEY=xxx node preview-dns.mjs point mypreview CNAME preview-123.example.app
 */

const REGISTRY = 'https://registry.openindo.com';
const API = 'https://api.indo.domains';

const [, , cmd = 'check', rawSlug = '', recType = 'CNAME', recVal = ''] = process.argv;
const slug = rawSlug.trim().toLowerCase().replace(/\.indo\.dev$/, '');

if (!slug) {
  console.error('Usage: node preview-dns.mjs <check|point> <slug> [CNAME|A] [target]');
  process.exit(1);
}

const domain = `${slug}.indo.dev`;

async function run() {
  if (cmd === 'check') {
    const r = await fetch(`${REGISTRY}/api/check?name=${encodeURIComponent(domain)}`);
    const data = await r.json();
    console.log(JSON.stringify(data, null, 2));
    if (data.available) {
      const targetHint = recVal ? `&type=${encodeURIComponent(recType)}&name=@&value=${encodeURIComponent(recVal)}` : '';
      console.log(`\n1-click claim link:\nhttps://openindo.com/dev/?claim=${encodeURIComponent(slug)}${targetHint}`);
    }
    return;
  }

  if (cmd === 'point') {
    const key = process.env.INDO_DOMAINS_API_KEY;
    if (!key) {
      console.error('Set INDO_DOMAINS_API_KEY (from https://app.indo.domains/api-keys) to write DNS records.');
      process.exit(1);
    }
    if (!recVal) {
      console.error('Missing target value. Example: node preview-dns.mjs point myapp CNAME cname.vercel-dns.com');
      process.exit(1);
    }
    const res = await fetch(`${API}/domains/${encodeURIComponent(domain)}/dns`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: recType.toUpperCase(), name: '@', value: recVal, ttl: 300 }),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error(`Failed (${res.status}):`, out);
      process.exit(1);
    }
    console.log(`DNS updated for ${domain}:`, out);
    return;
  }

  console.error(`Unknown command: ${cmd}. Use "check" or "point".`);
  process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
