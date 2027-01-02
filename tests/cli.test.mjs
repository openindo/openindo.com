import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(ROOT, 'bin', 'openindo.mjs');

function runCli(args, nodeArgs = []) {
  return execFileSync(process.execPath, [...nodeArgs, CLI, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 10000,
  });
}

function runLookup(command, input, expectedUrl, response) {
  // Run the real entry point while keeping every registry lookup offline.
  const body = typeof response === 'string' ? response : JSON.stringify(response);
  return runCli([command, input], ['--input-type=module', '--eval', `
    import assert from 'node:assert/strict';
    globalThis.fetch = async (url) => {
      assert.equal(url, ${JSON.stringify(expectedUrl)});
      return new Response(${JSON.stringify(body)});
    };
    await import('./bin/openindo.mjs');
  `]);
}

test('CLI --help prints usage and subcommands', () => {
  const out = runCli(['--help']);
  assert.match(out, /OpenIndo CLI/);
  assert.match(out, /openindo check/);
  assert.match(out, /openindo free/);
  assert.match(out, /openindo mcp/);
});

test('CLI free postgres returns verified database entries', () => {
  const out = runCli(['free', 'postgres']);
  assert.match(out, /Found \d+ free-tier services matching "postgres"/);
  assert.match(out, /Neon/i);
});

test('CLI free searches quotas beyond the first limit, including quoted values', () => {
  assert.match(runCli(['free', '100', 'CU-jam']), /\[database\] Neon/);
  assert.match(runCli(['free', 'whisper-large-v3']), /\[ai\] Groq/);
});

test('CLI lookups strip ports, query strings, fragments and DNS root dots', () => {
  const domain = 'project.indo.dev';
  const input = 'https://Project.indo.dev.:8443?ref=dev#home';
  const result = { ok: true, domain, available: true, price_create_idr: 0 };
  const out = runLookup('check', input, `https://registry.openindo.com/api/check?name=${domain}`, result);
  assert.match(out, /Year 1\s+: FREE/);
  assert.match(out, /claim=project/);
  const whois = runLookup('whois', 'Project.indo.dev#home', `https://whois.indo.dev/${domain}`, domain);
  const rdap = runLookup('rdap', 'Project.indo.dev.', `https://rdap.indo.dev/domain/${domain}`, { domain });
  assert.equal(whois, domain);
  assert.deepEqual(JSON.parse(rdap), { domain });
});

test('CLI check distinguishes missing pricing from free and paid offers', () => {
  const url = 'https://registry.openindo.com/api/check?name=12345.indo.dev';
  const result = { ok: true, domain: '12345.indo.dev', available: true };
  for (const price of [null, undefined, '', 'invalid']) {
    const out = runLookup('check', '12345', url, { ...result, price_create_idr: price });
    assert.match(out, /Year 1\s+: Unavailable/);
  }
  assert.match(runLookup('check', '12345', url, { ...result, price_create_idr: '0' }), /Year 1\s+: FREE/);
  assert.match(runLookup('check', '12345', url, { ...result, price_create_idr: 25000 }), /Year 1\s+: Rp 25\.000/);
});

test('CLI preset vercel returns apex CNAME and verification TXT', () => {
  const out = runCli(['preset', 'vercel']);
  assert.match(out, /cname\.vercel-dns\.com/);
  assert.match(out, /_vercel/);
});

test('CLI mcp prints commands for claude and codex', () => {
  const claude = runCli(['mcp', 'claude']);
  const codex = runCli(['mcp', 'codex']);
  assert.match(claude, /claude mcp add --transport http indo-domains https:\/\/mcp\.indo\.domains\/mcp/);
  assert.match(codex, /codex mcp add indo-domains --url https:\/\/mcp\.indo\.domains\/mcp/);
});

test('CLI mcp prints Cursor mcp.json', () => {
  const cursor = runCli(['mcp', 'cursor']);
  const parsed = JSON.parse(cursor);
  assert.equal(parsed.mcpServers['indo-domains'].url, 'https://mcp.indo.domains/mcp');
});

test('catalog freshness auditor outputs valid JSON for all 259+ services', () => {
  const out = execFileSync(
    process.execPath,
    [path.join(ROOT, 'examples', 'catalog-verifier', 'verify-freshness.mjs'), '--max-age=60', '--json'],
    { cwd: ROOT, encoding: 'utf8', timeout: 10000 }
  );
  const parsed = JSON.parse(out);
  assert.ok(parsed.total >= 250, `Expected >= 250 services, got ${parsed.total}`);
  assert.ok(parsed.categories >= 20, `Expected >= 20 categories, got ${parsed.categories}`);
  assert.ok(Array.isArray(parsed.stale));
});

test('all .github/assets SVG files have no unescaped XML ampersands', () => {
  const dir = path.join(ROOT, '.github', 'assets');
  const svgs = fs.readdirSync(dir).filter((f) => f.endsWith('.svg'));
  assert.ok(svgs.length >= 6, 'Expected at least 6 SVG assets');
  const badAmp = /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/;
  for (const file of svgs) {
    const content = fs.readFileSync(path.join(dir, file), 'utf8');
    assert.equal(badAmp.test(content), false, `Unescaped & found in .github/assets/${file}`);
  }
});
