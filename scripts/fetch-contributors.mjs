// Ambil daftar kontributor repo dari GitHub API ke lib/contributors.json + foto ke public/avatars/.
// Dijalankan saat build. Pakai GITHUB_TOKEN kalau ada (batas API lebih longgar).
// Gagal = tidak apa-apa: data lama dipakai, Claude dan Cursor tetap disertakan lewat loader.
import fs from 'node:fs';
import path from 'node:path';

const REPO = 'openindo/openindo.com';
const OUT = path.join(process.cwd(), 'lib', 'contributors.json');
const AV = path.join(process.cwd(), 'public', 'avatars');
fs.mkdirSync(AV, { recursive: true });
const H = { 'User-Agent': 'openindo-build', Accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };

let orang = [];
try { orang = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch {}
try {
  const r = await fetch(`https://api.github.com/repos/${REPO}/contributors?per_page=100`, { headers: H, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(String(r.status));
  const j = await r.json();
  const AI = new Set(['claude', 'cursor', 'cursoragent', 'cursor[bot]']);
  orang = j.filter((c) => c && c.type === 'User' && c.login && !AI.has(String(c.login).toLowerCase())).map((c) => ({ login: c.login, url: c.html_url, commits: c.contributions, avatar: `/avatars/${c.login.toLowerCase()}.png` }));
  for (const c of orang) {
    const fo = path.join(AV, `${c.login.toLowerCase()}.png`);
    try { if (Date.now() - fs.statSync(fo).mtimeMs < 7 * 864e5) continue; } catch {}
    try {
      const a = await fetch(`https://github.com/${c.login}.png?size=160`, { signal: AbortSignal.timeout(10000), redirect: 'follow' });
      if (a.ok && (a.headers.get('content-type') || '').startsWith('image/')) fs.writeFileSync(fo, Buffer.from(await a.arrayBuffer()));
    } catch {}
  }
  fs.writeFileSync(OUT, JSON.stringify(orang, null, 1) + '\n');
  console.log(`kontributor: ${orang.length} orang`);
} catch (e) {
  console.warn(`kontributor: gagal (${e.message}), pakai data lama (${orang.length})`);
}
