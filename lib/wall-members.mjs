import { rapikanKota } from './kota.mjs';

// Keep the PR profile when the same GitHub user appears in the member feed.
export function uniqueMembers(orang, anggota) {
  const seen = new Set(orang.map((o) => o.user.toLowerCase()));
  const members = [];
  for (const a of anggota) {
    const gh = String(a.gh || '').toLowerCase();
    if (gh && seen.has(gh)) continue;
    if (gh) seen.add(gh);
    members.push({ ...a, kotaRapi: rapikanKota(a.kota) });
  }
  return members;
}

// Only place people in their own public city. Aggregate city counts cannot
// provide a location for a member who did not share one.
export function mapProfiles({ orang, anggota, cities, builders = [], onlyLive, limit }) {
  const coords = new Map(cities.map((k) => [k.nama, k.ll]));
  const byGh = new Map();
  for (const b of builders) {
    if (b.github_login) byGh.set(b.github_login.toLowerCase(), b);
  }

  const profiles = [];
  function add({ user, name, city, avatar, initials, since, fromPR }) {
    const ll = coords.get(city);
    if (!ll) return;
    const gh = user.toLowerCase();
    const builder = byGh.get(gh);
    const isLive = builder?.active_sites > 0;
    if (onlyLive && !isLive) return;
    profiles.push({
      id: `gh:${gh}`, name: name || gh, handle: `@${gh}`, gh, avatar,
      initials: initials || (name || gh).slice(0, 2).toUpperCase(),
      city, ll, profileUrl: `/@${gh}/`, domains: builder?.domains || [], isLive,
      priority: fromPR ? 3 : isLive ? 2 : 1,
      since: Number(since || 0),
    });
  }
  for (const o of orang) {
    add({
      user: o.user, name: o.nama, city: o.kota, fromPR: true,
      avatar: o.foto ? `/avatars/${o.user}.png` : null,
    });
  }
  for (const a of anggota) {
    if (!a.gh || !a.gh_foto) continue;
    add({
      user: a.gh, name: a.nama || a.panggilan, city: a.kotaRapi,
      avatar: `${a.gh_foto}${a.gh_foto.includes('?') ? '&' : '?'}s=96`,
      initials: a.inisial, since: a.sejak,
    });
  }
  return profiles.sort((a, b) => b.priority - a.priority || b.since - a.since).slice(0, limit);
}
