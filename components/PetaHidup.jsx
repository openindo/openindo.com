'use client';

import { useEffect, useMemo, useState } from 'react';
import PETA from '@/lib/peta-titik.json';
import { KOTA } from '@/lib/kota.mjs';
import { useBahasa } from './BahasaProvider';
import './wall-super.css';

// Map [lat, lon] -> percentage [leftPct, topPct] matching PETA viewBox (-1 .. cols+1, -1 .. rows+1)
const VB_X0 = -1;
const VB_Y0 = -1;
const VB_W = PETA.cols + 2;
const VB_H = PETA.rows + 2;
const TITIK = PETA.titik.map(([k, r]) => `M${k} ${r}h0`).join('');

function llToSvg([lat, lon]) {
  return [(lon - PETA.lon0) / PETA.step, (PETA.lat1 - lat) / PETA.step];
}

function svgToPct(sx, sy) {
  return [((sx - VB_X0) / VB_W) * 100, ((sy - VB_Y0) / VB_H) * 100];
}

// Deterministic hash for stable organic phyllotaxis jitter per developer
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function timeAgo(ms, isEn) {
  if (!ms) return isEn ? 'recently' : 'baru saja';
  const diff = Math.max(0, Date.now() - Number(ms));
  const mins = Math.floor(diff / 60000);
  if (mins < 2) return isEn ? 'just now' : 'baru saja';
  if (mins < 60) return isEn ? `${mins}m ago` : `${mins} mnt lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return isEn ? `${hrs}h ago` : `${hrs} jam lalu`;
  const days = Math.floor(hrs / 24);
  return isEn ? `${days}d ago` : `${days} hari lalu`;
}

// Spread Indonesian hub cities so even developers without explicit city fill the real weighted archipelago
const FALLBACK_HUBS = [
  'Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Semarang', 'Tangerang',
  'Bekasi', 'Depok', 'Bogor', 'Medan', 'Makassar', 'Denpasar', 'Malang',
  'Palembang', 'Balikpapan', 'Batam', 'Pekanbaru', 'Manado', 'Samarinda',
  'Pontianak', 'Banjarmasin', 'Padang', 'Bandar Lampung', 'Solo', 'Jayapura',
];

export default function PetaHidup({
  orang = [],
  anggota = [],
  kotaSemua = [],
  explore = null,
  totalAnggota = 0,
  totalGithub = 0,
  pilihKota = null,
  onPilihKota,
}) {
  const { isEn, t } = useBahasa();
  const [dense, setDense] = useState(true);
  const [onlyLive, setOnlyLive] = useState(false);
  const [radarOn, setRadarOn] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [radarIdx, setRadarIdx] = useState(0);

  // Map github login -> builder domain info from explore API
  const builderByGh = useMemo(() => {
    const m = new Map();
    for (const b of (explore?.builders || [])) {
      if (b?.github_login) m.set(String(b.github_login).toLowerCase(), b);
    }
    return m;
  }, [explore]);

  // Weighted city list with valid coordinates
  const weightedCities = useMemo(() => {
    const valid = kotaSemua.filter((k) => k.ll && Array.isArray(k.ll));
    if (valid.length >= 6) return valid;
    return FALLBACK_HUBS.filter((n) => KOTA[n]).map((nama, i) => ({
      nama,
      n: Math.max(1, 20 - i),
      ll: KOTA[nama],
    }));
  }, [kotaSemua]);

  // Build real-avatar pins across the Nusantara archipelago (organic overlapping avatars)
  const pins = useMemo(() => {
    const maxPins = dense ? 84 : 42;
    const seen = new Set();
    const rawList = [];

    // 1. Explicit PR wall developers (guaranteed real city + avatar)
    for (const o of orang) {
      const gh = String(o.user || '').toLowerCase();
      if (!gh || seen.has(gh)) continue;
      seen.add(gh);
      const b = builderByGh.get(gh);
      rawList.push({
        id: `gh:${gh}`,
        name: o.nama || gh,
        handle: `@${gh}`,
        gh,
        avatar: o.foto ? `/avatars/${o.user}.png` : null,
        initials: (o.nama || gh).slice(0, 2).toUpperCase(),
        city: o.kota || 'Jakarta',
        ll: KOTA[o.kota] || null,
        profileUrl: `/@${gh}/`,
        domains: b?.domains || [],
        isLive: Boolean(b?.active_sites > 0),
        activeSites: Number(b?.active_sites || 0),
        sejak: null,
        priority: 3,
      });
    }

    // 2. Members from /api/openindo/dinding with real GitHub photos (1,200+ real faces!)
    const withPhoto = anggota.filter((a) => a.gh && a.gh_foto);
    // Prioritize: (a) those with live .indo.dev sites, (b) those with explicit city, (c) newest real GitHub faces
    const ranked = [...withPhoto].sort((a, b) => {
      const ba = builderByGh.get(String(a.gh).toLowerCase());
      const bb = builderByGh.get(String(b.gh).toLowerCase());
      const la = ba?.active_sites > 0 ? 2 : 0;
      const lb = bb?.active_sites > 0 ? 2 : 0;
      const ca = a.kotaRapi ? 1 : 0;
      const cb = b.kotaRapi ? 1 : 0;
      return (lb + cb) - (la + ca) || (Number(b.sejak || 0) - Number(a.sejak || 0));
    });

    for (const a of ranked) {
      if (rawList.length >= maxPins) break;
      const gh = String(a.gh).toLowerCase();
      if (seen.has(gh)) continue;
      seen.add(gh);
      const b = builderByGh.get(gh);
      const city = a.kotaRapi || null;
      rawList.push({
        id: `gh:${gh}`,
        name: a.nama || a.panggilan || gh,
        handle: `@${gh}`,
        gh,
        avatar: `${a.gh_foto}${a.gh_foto.includes('?') ? '&' : '?'}s=96`,
        initials: a.inisial || gh.slice(0, 2).toUpperCase(),
        city,
        ll: city ? (KOTA[city] || null) : null,
        profileUrl: `/@${gh}/`,
        domains: b?.domains || [],
        isLive: Boolean(b?.active_sites > 0),
        activeSites: Number(b?.active_sites || 0),
        sejak: a.sejak || null,
        priority: b?.active_sites > 0 ? 2 : 1,
      });
    }

    // Build weighted pool of Indonesian cities so avatars without explicit city fill the real archipelago naturally
    const cityPool = [];
    const topCities = weightedCities.slice(0, 32);
    for (const c of topCities) {
      const weight = Math.max(1, Math.min(8, Math.round(Math.sqrt(c.n))));
      for (let w = 0; w < weight; w++) cityPool.push(c);
    }

    // Count per-city occupancy for golden-angle phyllotaxis spiral spread (prevents stacking into 1 blob!)
    const citySlot = new Map();
    const out = [];
    const GOLDEN_ANGLE = 2.399963229728653;

    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i];
      let cityName = item.city;
      let ll = item.ll;
      if (!ll && cityPool.length > 0) {
        const h = hashStr(item.id);
        const picked = cityPool[h % cityPool.length];
        cityName = picked.nama;
        ll = picked.ll;
      }
      if (!ll) continue;

      const slot = citySlot.get(cityName) || 0;
      citySlot.set(cityName, slot + 1);

      const [baseX, baseY] = llToSvg(ll);
      // Organic golden-angle spiral around city center (in SVG grid units)
      const rad = slot === 0 ? 0 : Math.min(3.8, 0.92 * Math.sqrt(slot));
      const ang = slot * GOLDEN_ANGLE + (hashStr(cityName) % 6);
      const sx = Math.max(1, Math.min(PETA.cols - 1, baseX + Math.cos(ang) * rad * 1.15));
      const sy = Math.max(1, Math.min(PETA.rows - 1, baseY + Math.sin(ang) * rad * 0.92));
      const [leftPct, topPct] = svgToPct(sx, sy);

      // Slight size variation: live builders & featured faces slightly larger
      const sizePx = item.isLive ? 36 : (slot < 2 ? 32 : 27);

      out.push({
        ...item,
        city: cityName,
        leftPct,
        topPct,
        sizePx,
        delayMs: Math.min(900, (i % 24) * 32),
      });
    }
    return out;
  }, [orang, anggota, weightedCities, builderByGh, dense]);

  const visiblePins = useMemo(() => {
    return onlyLive ? pins.filter((p) => p.isLive) : pins;
  }, [pins, onlyLive]);

  // Periodic live radar spotlight cycling through real pins on the map
  useEffect(() => {
    if (!radarOn || visiblePins.length === 0) return;
    const iv = setInterval(() => {
      setRadarIdx((prev) => (prev + 1) % visiblePins.length);
    }, 2600);
    return () => clearInterval(iv);
  }, [radarOn, visiblePins.length]);

  const selectedPin = useMemo(
    () => visiblePins.find((p) => p.id === selectedId) || null,
    [visiblePins, selectedId]
  );

  // Top 6 landmark city labels on the SVG map
  const mapLabels = useMemo(() => {
    const picked = [];
    for (const k of weightedCities) {
      if (picked.length >= 7) break;
      const [x, y] = llToSvg(k.ll);
      const w = 2.5 + k.nama.length * 0.9;
      if (picked.every((p) => x + w < p.x - 1.5 || x > p.x + p.w + 1.5 || Math.abs(y - p.y) > 3.2)) {
        picked.push({ nama: k.nama, x, y, w });
      }
    }
    return picked;
  }, [weightedCities]);

  // Live bottom activity feed combining latest registered .indo.dev domains + newest builders
  const feedItems = useMemo(() => {
    const items = [];
    const doms = Array.isArray(explore?.domains) ? explore.domains.slice(0, 5) : [];
    for (const d of doms) {
      const gh = d.owner?.github_login;
      const member = gh ? anggota.find((a) => String(a.gh || '').toLowerCase() === String(gh).toLowerCase()) : null;
      items.push({
        key: `dom:${d.domain}`,
        user: gh ? `@${gh}` : (d.owner?.handle || 'builder'),
        profileUrl: gh ? `/@${gh}/` : '/wall/',
        avatar: member?.gh_foto ? `${member.gh_foto}${member.gh_foto.includes('?') ? '&' : '?'}s=64` : null,
        action: d.is_live ? t('menayangkan situs', 'launched live site') : t('mengklaim domain', 'claimed domain'),
        pill: d.domain,
        pillHref: `https://${d.domain}`,
        isLive: Boolean(d.is_live),
        time: timeAgo(d.registered_at, isEn),
      });
    }
    return items;
  }, [explore, anggota, isEn, t]);

  const liveDomainsCount = explore?.stats?.active_sites || 0;
  const totalDomainsCount = explore?.stats?.total_domains || 0;

  return (
    <section className="ws-stage" aria-label={t('Peta Hidup Developer Nusantara', 'Live Nusantara Developer Map')}>
      {/* 1. Top Telemetry Bar */}
      <div className="ws-top">
        <div className="ws-top-row">
          <div className="ws-live-line">
            <span className="ws-live-dot" aria-hidden="true" />
            <strong>{(totalAnggota || anggota.length).toLocaleString('id-ID')}</strong>
            <span className="ws-muted">{t('developer di', 'builders on')}</span>
            <strong>openindo.com</strong>
            {totalDomainsCount > 0 && (
              <span className="ws-green mono">
                ({totalDomainsCount.toLocaleString('id-ID')} .indo.dev · {liveDomainsCount.toLocaleString('id-ID')} {t('aktif', 'live')})
              </span>
            )}
          </div>

          <div className="ws-tools">
            <button
              type="button"
              className={`ws-tool-btn${onlyLive ? ' is-active' : ''}`}
              onClick={() => setOnlyLive((v) => !v)}
              title={t('Tampilkan builder dengan situs .indo.dev aktif', 'Show builders with live .indo.dev sites')}
            >
              <span>●</span> {t('Situs Aktif', 'Live Sites')}
            </button>
            <button
              type="button"
              className={`ws-tool-btn${dense ? ' is-active' : ''}`}
              onClick={() => setDense((v) => !v)}
              title={t('Atur kepadatan avatar di peta', 'Toggle avatar density on map')}
            >
              {dense ? t('Penuh', 'Dense') : t('Ringkas', 'Clean')} ({visiblePins.length})
            </button>
            <button
              type="button"
              className={`ws-tool-btn${radarOn ? ' is-active' : ''}`}
              onClick={() => setRadarOn((v) => !v)}
              title={t('Nyalakan / jeda pulse radar', 'Toggle live radar pulse')}
            >
              {radarOn ? t('Radar ON', 'Radar ON') : t('Radar OFF', 'Radar OFF')}
            </button>
          </div>
        </div>

        {/* Faceted City Filter Pills */}
        <div className="ws-facets">
          <span className="ws-facet-label">{t('Kota', 'Cities')}</span>
          <button
            type="button"
            className={`ws-chip${!pilihKota ? ' is-on' : ''}`}
            onClick={() => { onPilihKota?.(null); setSelectedId(null); }}
          >
            <span>🇮🇩 {t('Semua', 'All')}</span>
            <span className="ws-cnt">({kotaSemua.length})</span>
          </button>
          {kotaSemua.slice(0, 9).map((k) => (
            <button
              key={k.nama}
              type="button"
              className={`ws-chip${pilihKota === k.nama ? ' is-on' : ''}`}
              onClick={() => { onPilihKota?.(pilihKota === k.nama ? null : k.nama); setSelectedId(null); }}
            >
              <span>{k.nama}</span>
              <span className="ws-cnt">({k.n})</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Midnight Nusantara Live Map Canvas with Real Developer Avatars */}
      <div className="ws-canvas" onClick={(e) => { if (e.target === e.currentTarget) setSelectedId(null); }}>
        <div className="ws-stars" aria-hidden="true" />

        <svg className="ws-svg" viewBox={`${VB_X0} ${VB_Y0} ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d={TITIK} className="ws-land" />
          {weightedCities.slice(0, 14).map((k) => {
            const [cx, cy] = llToSvg(k.ll);
            return <circle key={`g-${k.nama}`} cx={cx} cy={cy} r={2.2} className="ws-city-glow" />;
          })}
          {mapLabels.map((lb) => (
            <text key={lb.nama} x={lb.x} y={lb.y + 3.2} textAnchor="middle" className="ws-city-label">
              {lb.nama}
            </text>
          ))}
        </svg>

        {/* Real Avatar Pins Layer */}
        <div className="ws-pins">
          {visiblePins.map((pin, idx) => {
            const isSelected = selectedId === pin.id;
            const isRadar = radarOn && !selectedId && idx === radarIdx;
            const isDim = Boolean(pilihKota && pin.city !== pilihKota);
            return (
              <button
                key={pin.id}
                type="button"
                className={`ws-pin${pin.isLive ? ' is-live' : ''}${isSelected ? ' is-selected' : ''}${isRadar ? ' is-radar' : ''}${isDim ? ' is-dim' : ''}`}
                style={{
                  left: `${pin.leftPct.toFixed(2)}%`,
                  top: `${pin.topPct.toFixed(2)}%`,
                  '--sz': `${pin.sizePx}px`,
                  '--d': `${pin.delayMs}ms`,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(isSelected ? null : pin.id);
                }}
                aria-label={`${pin.name} (${pin.handle}) · ${pin.city}`}
                title={`${pin.name} (${pin.handle}) · ${pin.city}`}
              >
                {(isRadar || isSelected) && <span className="ws-pin-ripple" aria-hidden="true" />}
                <span className="ws-pin-img-wrap">
                  {pin.avatar ? (
                    <img src={pin.avatar} alt={pin.name} loading="lazy" />
                  ) : (
                    <span className="ws-pin-init">{pin.initials}</span>
                  )}
                </span>
                <span className="ws-pin-dot" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {/* Floating Developer Telemetry Card */}
        {selectedPin && (
          <div className="ws-popover" role="dialog" aria-label={selectedPin.name}>
            <div className="ws-pop-head">
              <div className="ws-pop-ava">
                {selectedPin.avatar ? <img src={selectedPin.avatar} alt="" /> : <span>{selectedPin.initials}</span>}
              </div>
              <div className="ws-pop-id">
                <div className="ws-pop-name">{selectedPin.name}</div>
                <div className="ws-pop-sub mono">
                  {selectedPin.handle} · 🇮🇩 {selectedPin.city}
                </div>
              </div>
              <button type="button" className="ws-pop-close" onClick={() => setSelectedId(null)} aria-label="Tutup">×</button>
            </div>

            {selectedPin.domains.length > 0 && (
              <div className="ws-pop-domains">
                {selectedPin.domains.slice(0, 4).map((d) => (
                  <a
                    key={d.domain}
                    href={`https://${d.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`ws-pop-dom mono${d.is_live ? ' is-live' : ''}`}
                  >
                    <i aria-hidden="true" />
                    <span>{d.domain}</span>
                  </a>
                ))}
              </div>
            )}

            <div className="ws-pop-actions">
              <a className="ws-pop-primary" href={selectedPin.profileUrl}>
                {t('Lihat Profil →', 'View Profile →')}
              </a>
              {selectedPin.gh && (
                <a className="ws-pop-ghost" href={`https://github.com/${encodeURIComponent(selectedPin.gh)}`} target="_blank" rel="noopener noreferrer">
                  GitHub ↗
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. Bottom Live Activity Stream */}
      {feedItems.length > 0 && (
        <div className="ws-feed" aria-label={t('Aktivitas terbaru', 'Recent activity')}>
          {feedItems.map((it) => (
            <div key={it.key} className="ws-feed-row">
              <div className="ws-feed-left">
                {it.avatar && <img className="ws-feed-ava" src={it.avatar} alt="" loading="lazy" />}
                <a className="ws-feed-user" href={it.profileUrl}>{it.user}</a>
                <span>{it.action}</span>
                <a
                  className={`ws-feed-pill${it.isLive ? ' is-live' : ''}`}
                  href={it.pillHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {it.pill}
                </a>
              </div>
              <span className="ws-feed-time mono">{it.time}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
