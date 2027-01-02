import test from 'node:test';
import assert from 'node:assert/strict';
import { domainLabel, displayPrice, matchesLookup, freeClaim } from '../lib/indo-dev.mjs';

const offer = { ok: true, domain: 'studio.indo.dev', label: 'studio', available: true, price_create_idr: 0 };

test('pasted URLs and labels resolve to the same lookup, and only a matching reply is actionable', () => {
  for (const input of [' STUDIO ', 'studio.indo.dev.', 'https://Studio.indo.dev:8080/?ref=q', 'studio.indo.dev#info']) {
    assert.equal(domainLabel(input), 'studio');
  }
  assert.equal(matchesLookup(offer, 'studio'), true);
  assert.equal(matchesLookup(offer, 'proyek'), false);
  assert.equal(matchesLookup({ ...offer, label: 'proyek' }, 'studio'), false);
  assert.equal(matchesLookup({ ...offer, available: 'false' }, 'studio'), false);
  assert.equal(matchesLookup({ ...offer, domain: [] }, 'studio'), false);
  assert.equal(matchesLookup({ ...offer, label: 123 }, 'studio'), false);
});

test('consent applies only to the currently confirmed free offer', () => {
  assert.equal(freeClaim(offer, null), null);
  assert.equal(freeClaim({ ...offer }, offer), null);
  assert.deepEqual(freeClaim(offer, offer, 'openindo'), {
    domain_name: 'studio.indo.dev', duration_years: 1, via: 'openindo',
    aup_accepted: true, aup_version: '1.1',
  });
  for (const changes of [{ available: false }, { price_create_idr: 25000 }]) {
    const result = { ...offer, ...changes };
    assert.equal(freeClaim(result, result), null);
  }
});

test('missing prices never display as free or permit registration', () => {
  for (const price of [null, undefined, '', '  ', false, -1, 'NaN']) {
    const result = { ...offer, price_create_idr: price };
    assert.equal(displayPrice(price, true), 'Unavailable');
    assert.equal(freeClaim(result, result), null);
  }
  assert.equal(displayPrice('0', false), 'Gratis');
  assert.equal(displayPrice(25000, true), 'Rp 25,000');
});
