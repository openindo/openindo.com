// Contributor list for openindo.com. Human entries come from lib/contributors.json.
import fs from 'node:fs';
import path from 'node:path';

let ORANG = [];
try { ORANG = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'lib', 'contributors.json'), 'utf8')); } catch {}

const AI_LOGINS = new Set(['claude', 'cursor', 'cursoragent', 'cursor[bot]', 'gemini-code-assist', 'gemini-cli', 'gemini', 'antigravity']);
const CLAUDE = { nama: 'Claude', url: 'https://claude.com/claude-code', avatar: '/claude-mark.svg', ai: true };
const CURSOR = { nama: 'Cursor', url: 'https://github.com/cursoragent', avatar: '/brands/cursor.png', ai: true };
const GEMINI = { nama: 'Gemini', url: 'https://github.com/gemini-code-assist', avatar: '/brands/gemini.png', ai: true };
const ANTIGRAVITY = { nama: 'Antigravity', url: 'https://antigravity.google', avatar: '/brands/antigravity.png', ai: true };

export function loadContributors() {
  const manusia = ORANG
    .filter((c) => c?.login && !AI_LOGINS.has(String(c.login).toLowerCase()))
    .map((c) => ({ nama: c.login, url: c.url, commits: c.commits, avatar: c.avatar }))
    .sort((a, b) => (a.nama === 'kwkuh' ? -1 : b.nama === 'kwkuh' ? 1 : (b.commits || 0) - (a.commits || 0)));
  return [...manusia, CLAUDE, CURSOR, GEMINI, ANTIGRAVITY];
}
