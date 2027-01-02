// Cek open-source/*.yml + validasi GitOps domains/*.json. Gagal (exit 1) kalau ada berkas yang salah.
import { execFileSync } from 'node:child_process';
import { loadOpenSource } from '../lib/open-source.mjs';
const { proyek, errors } = loadOpenSource();
for (const e of errors) console.error(e);
if (errors.length) { console.error(`\n${errors.length} galat di open-source/`); process.exit(1); }
console.log(`${proyek.length} proyek open source`);
execFileSync(process.execPath, ['scripts/validate-domain-pr.mjs'], { stdio: 'inherit' });
