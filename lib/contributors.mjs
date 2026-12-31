// Kontributor openindo.com. Data manusia dari scripts/fetch-contributors.mjs (GitHub API, saat build).
// Claude (Opus) selalu disertakan sebagai co-author: ikut membangun banyak bagian situs ini.
import fs from 'node:fs';
import path from 'node:path';

let ORANG = [];
try { ORANG = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'contributors.json'), 'utf8')); } catch {}

const CLAUDE = { nama: 'Claude', peran: 'Co-author AI (Opus)', url: 'https://claude.com/claude-code', avatar: '/claude-mark.svg', ai: true };

export function loadContributors() {
  const manusia = ORANG
    .map((c) => ({ nama: c.login, url: c.url, commits: c.commits, avatar: c.avatar }))
    .sort((a, b) => (a.nama === 'kwkuh' ? -1 : b.nama === 'kwkuh' ? 1 : (b.commits || 0) - (a.commits || 0)));
  return [...manusia, CLAUDE];
}
