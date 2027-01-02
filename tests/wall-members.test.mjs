import test from 'node:test';
import assert from 'node:assert/strict';
import { KOTA } from '../lib/kota.mjs';
import { mapProfiles, uniqueMembers } from '../lib/wall-members.mjs';

const orang = [{ user: 'ipinwizz', nama: 'Ipinwizz', kota: 'Jakarta' }];
const cities = ['Jakarta', 'Medan', 'Kupang'].map((nama) => ({ nama, ll: KOTA[nama] }));

test('Wall deduplicates GitHub accounts before counting cities but keeps anonymous members', () => {
  const members = uniqueMembers(orang, [
    { gh: 'IpinWizz', kota: 'Jakarta' },
    { gh: 'Rina', kota: 'Kota Medan' },
    { gh: 'rina', kota: 'Medan' },
    { nomor: 9, kota: 'JKT' },
    { nomor: 10 },
  ]);
  assert.deepEqual(members.map((a) => [a.gh, a.nomor, a.kotaRapi]), [
    ['Rina', undefined, 'Medan'],
    [undefined, 9, 'Jakarta'],
    [undefined, 10, ''],
  ]);
});

test('unmapped and missing cities stay in the mosaic without consuming map slots', () => {
  const anggota = uniqueMembers(orang, [
    { gh: 'alice', kota: 'London', gh_foto: 'alice.png' },
    { gh: 'ben', gh_foto: 'ben.png' },
    { gh: 'dina', kota: 'kupang', gh_foto: 'dina.png' },
  ]);
  const pins = mapProfiles({ orang, anggota, cities, limit: 2 });
  assert.equal(anggota.length, 3);
  assert.deepEqual(pins.map((p) => [p.gh, p.city, p.ll]), [
    ['ipinwizz', 'Jakarta', KOTA.Jakarta],
    ['dina', 'Kupang', KOTA.Kupang],
  ]);
});

test('live sites are matched case-insensitively and filtered before the density limit', () => {
  const anggota = uniqueMembers(orang, [{ gh: 'Rina', kota: 'Medan', gh_foto: 'rina.png' }]);
  const builders = [{ github_login: 'rina', active_sites: 1 }];
  const data = { orang, anggota, cities, builders, limit: 1 };
  assert.deepEqual(mapProfiles(data).map((p) => p.gh), ['ipinwizz']);
  assert.deepEqual(mapProfiles({ ...data, onlyLive: true }).map((p) => p.gh), ['rina']);
});
