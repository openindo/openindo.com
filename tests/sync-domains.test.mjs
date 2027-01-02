import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/sync-domains.mjs', import.meta.url));
const explore = {
  ok: true,
  stats: { total_domains: 1, active_sites: 1, total_builders: 1, active_builders: 1 },
  domains: [{ domain: 'sample.indo.dev', is_live: true, registered_at: 1798848000000 }],
  builders: [{ handle: 'sample', active_sites: 1, total_domains: 1 }],
};
const transparency = {
  ok: true,
  policy_version: '1.1',
  stats: {
    total_protected_rules: 2, reserved_labels: 0, forbidden_exact_labels: 1,
    blocked_pattern_rules: 1, total_takedowns: 0, total_aup_consents_logged: 1,
  },
  blocked_patterns: ['blocked'],
  forbidden_exact: ['reserved'],
  takedowns: [],
};

function sync(t, directory, policies) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'openindo-sync-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const read = (name) => fs.readFileSync(path.join(cwd, name), 'utf8');
  const write = (name, content) => fs.writeFileSync(path.join(cwd, name), content);
  for (const dir of ['domains', 'policies']) fs.mkdirSync(path.join(cwd, dir));
  for (const file of ['domains/index.json', 'DOMAINS.md', 'policies/blocklist.json', 'policies/BLOCKLIST_AND_TRANSPARENCY.md']) {
    write(file, 'previous');
  }
  for (const file of ['README.md', 'README.id.md']) {
    write(file, '<!-- DOMAINS_SYNC:START -->previous<!-- DOMAINS_SYNC:END -->');
  }
  const asUrl = (payload) => 'data:application/json,' + encodeURIComponent(JSON.stringify(payload));
  const result = spawnSync(process.execPath, [script], {
    cwd, encoding: 'utf8', timeout: 10000,
    env: { ...process.env, OPENINDO_EXPLORE_URL: asUrl(directory), OPENINDO_TRANSPARENCY_URL: asUrl(policies) },
  });
  assert.ifError(result.error);
  return { ...result, read };
}

test('a complete sync publishes counts and only the public takedown fields', (t) => {
  const takedown = { domain: 'example.indo.dev', status: 'serverHold', reason: 'AUP', date: '2027-01-02' };
  const { status, stderr, read } = sync(t, {
    ...explore, stats: { ...explore.stats, total_domains: '1' },
  }, {
    ...transparency, stats: { ...transparency.stats, total_takedowns: 1 },
    takedowns: [{ ...takedown, extra: 'not part of the public log' }],
  });
  assert.equal(status, 0, stderr);
  assert.equal(stderr, '');
  assert.deepEqual(JSON.parse(read('domains/index.json')).stats, explore.stats);
  assert.deepEqual(JSON.parse(read('policies/blocklist.json')).takedowns, [takedown]);
  assert.match(read('policies/BLOCKLIST_AND_TRANSPARENCY.md'), /example\.indo\.dev/);
});

test('a partial directory keeps the last snapshot and still refreshes both policy files', (t) => {
  const { status, stderr, read } = sync(t, { ...explore, domains: [] }, transparency);
  assert.equal(status, 0, stderr);
  assert.match(stderr, /explore/i);
  assert.equal(read('domains/index.json'), 'previous');
  assert.equal(read('DOMAINS.md'), 'previous');
  for (const file of ['README.md', 'README.id.md']) assert.match(read(file), /previous/);
  assert.deepEqual(JSON.parse(read('policies/blocklist.json')).stats, transparency.stats);
  assert.match(read('policies/BLOCKLIST_AND_TRANSPARENCY.md'), /`blocked`/);
});

test('malformed transparency data cannot replace the previous JSON while leaving stale Markdown', (t) => {
  const { status, stderr, read } = sync(t, explore, { ...transparency, forbidden_exact: {} });
  assert.equal(status, 0, stderr);
  assert.match(stderr, /transparency/i);
  assert.equal(read('policies/blocklist.json'), 'previous');
  assert.equal(read('policies/BLOCKLIST_AND_TRANSPARENCY.md'), 'previous');
  assert.equal(JSON.parse(read('domains/index.json')).domains[0].domain, 'sample.indo.dev');
  for (const file of ['DOMAINS.md', 'README.md', 'README.id.md']) assert.match(read(file), /sample\.indo\.dev/);
});

test('a sync with no usable feed reports failure and preserves both snapshots', (t) => {
  const { status, read } = sync(t, { ok: false }, { ...transparency, blocked_patterns: [] });
  assert.equal(status, 1);
  assert.equal(read('domains/index.json'), 'previous');
  assert.equal(read('policies/blocklist.json'), 'previous');
});
