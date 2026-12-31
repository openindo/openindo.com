import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(ROOT, 'bin', 'openindo.mjs');

function runCli(args) {
  return execFileSync(process.execPath, [CLI, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 10000,
  });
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
