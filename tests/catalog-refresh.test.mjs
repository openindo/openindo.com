import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildMessages, claimsOf, fillClaim, findEvidence, hideNumbers, judge, pageText, quantitiesIn,
  renderReport, selectBatch, updateEntry,
} from '../lib/catalog-refresh.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AUDITOR = path.join(ROOT, 'examples', 'catalog-verifier', 'verify-freshness.mjs');
const SCRIPT = path.join(ROOT, 'scripts', 'refresh-catalog.mjs');
const STUB = new URL('./fixtures/stub-fetch.mjs', import.meta.url).href;
const TODAY = new Date().toISOString().slice(0, 10);

function entry(name, limits, highlight) {
  const host = `https://${name.toLowerCase()}.test`;
  return [
    `name: ${name}`,
    `url: ${host}`,
    'category: ai',
    'summary: Layanan uji.',
    ...(highlight ? [`highlight: "${highlight}"`] : []),
    'limits:',
    ...limits.map((limit) => `  - ${limit}`),
    'type: free-tier',
    `source: ${host}/pricing`,
    'checked: 2026-01-01',
    'tags: [llm, api]',
    '',
  ].join('\n');
}

function createCatalog(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'catalog-refresh-'));
  t.after(() => fs.rmSync(cwd, { recursive: true }));
  fs.mkdirSync(path.join(cwd, 'catalog', 'ai'), { recursive: true });
  const files = {
    '_categories.yml': '- slug: ai\n  label: AI\n  desc: AI.\n',
    'ai/changed.yml': entry('Changed', ['10 proyek', '10.000 request per hari'], '10 proyek'),
    'ai/same.yml': entry('Same', ['5 proyek']),
    'ai/invented.yml': entry('Invented', ['5 proyek']),
    'ai/long.yml': entry('Long', ['1 proyek per akun'], '1 proyek per akun gratis'),
    'ai/blocked.yml': entry('Blocked', ['5 proyek']),
  };
  for (const [file, text] of Object.entries(files)) fs.writeFileSync(path.join(cwd, 'catalog', file), text);
  const audit = spawnSync(process.execPath, [AUDITOR, '--max-age=60', '--json'], { cwd, encoding: 'utf8' });
  fs.writeFileSync(path.join(cwd, 'queue.json'), audit.stdout);
  return { cwd, files, read: (file) => fs.readFileSync(path.join(cwd, 'catalog', file), 'utf8') };
}

function refresh(cwd, env = {}) {
  return spawnSync(process.execPath, ['--import', STUB, SCRIPT], {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      CATALOG_AI_URL: 'https://model.test/v1',
      CATALOG_AI_MODEL: 'stub',
      CATALOG_AI_KEY: 'stub',
      ...env,
    },
  });
}

test('quantitiesIn reads Indonesian and English notation as the same quantity', () => {
  for (const text of ['10.000 request', '10,000 requests', '10K requests', '10 ribu request']) {
    assert.deepEqual(quantitiesIn(text), [{ amount: 10000, unit: undefined }], text);
  }
  assert.deepEqual(quantitiesIn('1,1 juta token'), quantitiesIn('1.1M tokens'));
  assert.deepEqual(quantitiesIn('0,5 GB'), quantitiesIn('0.5GB'));
  assert.notDeepEqual(quantitiesIn('5 GB'), quantitiesIn('5 MB'));
  assert.deepEqual(quantitiesIn('2.01K requests'), quantitiesIn('2,010 requests'));
  assert.equal(quantitiesIn('setiap 5m')[0].amount, 5);
});

test('pageText keeps visible text and table rows, and drops markup, scripts and entities', () => {
  const html = '<style>p{}</style><script>var a = "500 GB";</script><p>5&nbsp;GB &amp; 10&#x20;users</p><!-- 9 GB -->';
  assert.equal(pageText(html), '5 GB & 10 users');
  assert.equal(pageText('<tr><th>Plan</th><td>Free</td></tr><tr><th>Seats</th><td>3</td></tr>'), 'Plan | Free |\nSeats | 3 |');
});

test('hideNumbers blanks quantities but keeps digits that belong to a name', () => {
  assert.equal(hideNumbers('10.000 request, 250 ribu token, 0,5 GB dan $5'), '___ request, ___ token, ___ dan $___');
  assert.equal(hideNumbers('10K search'), '___ search');
  assert.equal(hideNumbers('400.000 GB-detik'), '___ GB-detik');
  assert.equal(hideNumbers('gpt-oss-120b: 30 request'), 'gpt-oss-120b: ___ request');
  assert.equal(hideNumbers('Apache-2.0, whisper-large-v3'), 'Apache-2.0, whisper-large-v3');
});

test('buildMessages never shows the current numbers to the model', () => {
  const claims = claimsOf(entry('Neon', ['25 branch per proyek', '10.000 request']));
  const prompt = buildMessages('Neon', claims, 'page').at(-1).content;
  assert.match(prompt, /0: ___ branch per proyek\n1: ___ request/);
  assert.doesNotMatch(prompt, /25|10\.000/);
});

test('findEvidence keeps verbatim quotes and requires every number of the claim in them', () => {
  const page = 'The free plan has | **10** | branches and 100 projects.';
  assert.deepEqual(findEvidence('10 branch', ['10 branches'], page), ['10 branches']);
  assert.deepEqual(findEvidence('10 branch', ['Free | Pro | Scale', '10 branches'], page), ['10 branches']);
  assert.deepEqual(findEvidence('20 branch', ['10 branches'], page), []);
  assert.deepEqual(findEvidence('20 branch', ['20 branches'], page), []);
  assert.deepEqual(findEvidence('0 proyek', ['00 projects'], page), []);
  assert.deepEqual(findEvidence('10 GB', ['10 branches'], page), []);
  assert.deepEqual(findEvidence('100 proyek', ['   100   '], page), []);
  assert.deepEqual(findEvidence('100 proyek', [], page), []);
});

test('fillClaim keeps the wording and writes new values in Indonesian notation', () => {
  assert.equal(fillClaim('30 request per menit, 1.000 per hari', ['10', '1,500']), '10 request per menit, 1.500 per hari');
  assert.equal(fillClaim('500 MB database', ['1.5GB']), '1,5 GB database');
  assert.equal(fillClaim('500 MB database', ['750']), '750 MB database');
  assert.equal(fillClaim('10K search, 1 juta token', ['10,000', '1M']), '10K search, 1 juta token');
  assert.equal(fillClaim('Lisensi MIT', []), 'Lisensi MIT');
});

test('fillClaim rejects answers that do not fit the claim', () => {
  assert.equal(fillClaim('5 proyek', []), null);
  assert.equal(fillClaim('5 proyek', ['5', '6']), null);
  assert.equal(fillClaim('5 proyek', ['Unlimited']), null);
  assert.equal(fillClaim('5 proyek', ['5 to 10']), null);
  assert.equal(fillClaim('Lisensi MIT', ['2']), null);
});

test('a numeric highlight follows the limit it repeats', () => {
  const raw = entry('Neon', ['100 proyek', '1 GB per proyek, total 20 GB'], '20 GB');
  const claims = claimsOf(raw);
  assert.doesNotMatch(buildMessages('Neon', claims, 'page').at(-1).content, /^2:/m);

  const page = 'Free plan: 1 GB per project, 50 GB in total';
  const reply = JSON.stringify({ claims: [{ id: 1, values: ['1 GB', '50 GB'], quotes: [page] }] });
  const [, limit, highlight] = judge(claims, reply, page);
  assert.equal(limit.next, '1 GB per proyek, total 50 GB');
  assert.equal(highlight.next, '50 GB');
});

test('claimsOf asks about a highlight only when it has a number missing from limits', () => {
  const claimed = (highlight) => claimsOf(entry('Neon', ['100 proyek'], highlight)).slice(1);
  assert.deepEqual(claimed('Open source'), []);
  assert.equal(claimed('100 proyek')[0].source, 0);
  assert.equal(claimed('500 MB')[0].source, 1);
});

test('judge treats malformed model replies as unsupported', () => {
  const claims = claimsOf(entry('Neon', ['5 GB']));
  for (const reply of [undefined, '', 'not json', '{"claims":{}}', '{"claims":[null]}', '{"claims":[{"id":0,"values":null}]}', '{"claims":[{"id":0,"values":["5 GB"]}]}']) {
    assert.equal(judge(claims, reply, '5 GB storage')[0].outcome, 'unsupported', reply);
  }
});

test('renderReport escapes page text so it cannot break the table', () => {
  const findings = [{ text: '5 proyek', next: '10 proyek', outcome: 'changed', evidence: ['| Projects | `10` |\n@someone'] }];
  const report = renderReport([{ name: 'Neon', source: 'https://neon.com', file: 'neon.yml', status: 'changed', findings }]);
  assert.ok(report.includes("| `5 proyek` | `10 proyek` | `\\| Projects \\| '10' \\| @someone` |"), report);
});

test('selectBatch covers the whole queue over consecutive rounds', () => {
  const queue = Array.from({ length: 10 }, (_, index) => index);
  const seen = [0, 1, 2].flatMap((round) => selectBatch(queue, 4, round));
  assert.deepEqual([...new Set(seen)].sort((a, b) => a - b), queue);
  assert.deepEqual(selectBatch([1, 2], 4, 7).length, 2);
  assert.deepEqual(selectBatch([], 4, 1), []);
});

test('updateEntry changes nothing but the checked date when every claim is confirmed', () => {
  const catalog = path.join(ROOT, 'catalog');
  for (const file of fs.readdirSync(catalog, { recursive: true }).filter((name) => /[\\/].+\.yml$/.test(name))) {
    const raw = fs.readFileSync(path.join(catalog, file), 'utf8');
    const findings = claimsOf(raw).map((claim) => ({ ...claim, next: claim.text }));
    assert.equal(updateEntry(raw, findings, '2030-01-01'), raw.replace(/^checked: .+$/m, 'checked: 2030-01-01'), file);
  }
});

test('refresh-catalog writes grounded updates and leaves everything else untouched', (t) => {
  const { cwd, files, read } = createCatalog(t);
  const run = refresh(cwd);
  assert.equal(run.status, 0, run.stderr);

  assert.equal(read('ai/changed.yml'), files['ai/changed.yml'].replaceAll('10 proyek', '20 proyek').replace('2026-01-01', TODAY));
  assert.equal(read('ai/same.yml'), files['ai/same.yml'].replace('2026-01-01', TODAY));
  for (const file of ['ai/invented.yml', 'ai/long.yml', 'ai/blocked.yml']) assert.equal(read(file), files[file], file);

  const report = fs.readFileSync(path.join(cwd, 'report.md'), 'utf8');
  assert.match(report, /^Checked 5 entries .+: 1 changed, 1 confirmed, 3 left for manual review\./);
  assert.match(report, /\| `10 proyek` \| `20 proyek` \| `Includes 20 projects` \|/);
  assert.match(report, /invented\.yml`: no evidence for `5 proyek`/);
  assert.match(report, /long\.yml`: highlight maksimal 24 karakter/);
  assert.match(report, /blocked\.yml`: source returned HTTP 403/);
});

test('refresh-catalog fails without touching the catalog when the model is unavailable', (t) => {
  const { cwd, files, read } = createCatalog(t);
  const run = refresh(cwd, { STUB_MODEL_STATUS: '401' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /model returned HTTP 401/);
  for (const file of Object.keys(files)) assert.equal(read(file), files[file], file);
});

test('refresh-catalog names the missing configuration', (t) => {
  const { cwd } = createCatalog(t);
  const run = refresh(cwd, { CATALOG_AI_KEY: '' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /Set CATALOG_AI_URL, CATALOG_AI_MODEL and CATALOG_AI_KEY/);
});
