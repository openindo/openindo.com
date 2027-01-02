import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPreset, mxPriority, selectedDomain } from '../lib/dashboard-domains.mjs';

test('a missing handoff domain never opens an unrelated DNS editor', () => {
  const list = [{ domain_name: 'alpha.indo.dev' }, { domain_name: 'bravo.indo.dev' }];
  assert.equal(selectedDomain(list, 'missing.indo.dev'), null);
  assert.equal(selectedDomain(list, 'BRAVO.indo.dev'), list[1]);
  assert.equal(selectedDomain(list, ''), list[0]);
  assert.equal(selectedDomain([], ''), null);
});

test('MX priority zero is preserved and only a blank priority defaults to ten', () => {
  assert.equal(mxPriority('0'), 0);
  assert.equal(mxPriority(' '), 10);
  assert.equal(mxPriority('65535'), 65535);
  for (const value of ['-1', '3.5', 'bad', '65536']) assert.equal(mxPriority(value), null);
});

test('partial presets report failure and can be retried without duplicate writes', async () => {
  const preset = [1, 2, 3, 4].map((i) => ({ type: 'A', name: '@', value: '192.0.2.' + i }));
  const saved = [preset[0]];
  const first = await applyPreset(saved, preset, async (rec) => {
    if (rec === preset[1]) return { ok: false, message: 'try again' };
    saved.push(rec);
    return { ok: true };
  });
  assert.deepEqual(first, { ready: 3, complete: false, error: 'try again' });
  const writes = [];
  const retry = await applyPreset(saved, preset, async (rec) => {
    writes.push(rec);
    return { ok: true };
  });
  assert.deepEqual(writes, [preset[1]]);
  assert.equal(retry.complete, true);
  const interrupted = await applyPreset([], preset, async () => { throw new Error('offline'); });
  assert.equal(interrupted.complete, false);
});
