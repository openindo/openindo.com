// Kontributor openindo.com. Data manusia dari scripts/fetch-contributors.mjs (GitHub API, saat build).
// Claude (Opus) dan Cursor selalu disertakan sebagai co-author AI.
import fs from 'node:fs';
import path from 'node:path';

let ORANG = [];
try { ORANG = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'contributors.json'), 'utf8')); } catch {}

const AI_LOGINS = new Set(['claude', 'cursor', 'cursoragent', 'cursor[bot]']);
const CLAUDE = { nama: 'Claude', peran: 'Co-author AI (Opus)', url: 'https://claude.com/claude-code', avatar: '/claude-mark.svg', ai: true };
const CURSOR = { nama: 'Cursor', peran: 'Co-author AI', url: 'https://github.com/cursoragent', avatar: '/brands/cursor.png', ai: true };

export function loadContributors() {
  const manusia = ORANG
    .filter((c) => c?.login && !AI_LOGINS.has(String(c.login).toLowerCase()))
    .map((c) => ({ nama: c.login, url: c.url, commits: c.commits, avatar: c.avatar }))
    .sort((a, b) => (a.nama === 'kwkuh' ? -1 : b.nama === 'kwkuh' ? 1 : (b.commits || 0) - (a.commits || 0)));
  return [...manusia, CLAUDE, CURSOR];
}
