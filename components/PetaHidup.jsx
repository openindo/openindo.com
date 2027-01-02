'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// Deterministic hash for stable organic layout per developer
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

// Indonesian hub cities for balanced archipelago distribution
const FALLBACK_HUBS = [
  'Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Semarang', 'Tangerang',
  'Bekasi', 'Depok', 'Bogor', 'Medan', 'Makassar', 'Denpasar', 'Malang',
  'Palembang', 'Balikpapan', 'Batam', 'Pekanbaru', 'Manado', 'Samarinda',
  'Pontianak', 'Banjarmasin', 'Padang', 'Bandar Lampung', 'Solo', 'Jayapura',
];

const DEFAULT_CAM = { tx: 0, ty: 0, zoom: 1.08, pitch: 38, yaw: -4 };

export default function PetaHidup({
  orang = [],
  anggota = [],
  kotaSemua = [],
  explore = null,
  totalAnggota = 0,
  totalJoined = 0,
  pilihKota = null,
  onPilihKota,
  onBukaDaftar,
}) {
  const { isEn, t } = useBahasa();
  const [onlyLive, setOnlyLive] = useState(false);
  const [radarOn, setRadarOn] = useState(true);
  const [is3D, setIs3D] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [radarIdx, setRadarIdx] = useState(0);
  const [zoomTier, setZoomTier] = useState(1); // 1 = overview, 2 = regional (>=1.85), 3 = city (>=3.0)
  const [zoomDisplay, setZoomDisplay] = useState('1.1x');
  const [dragging, setDragging] = useState(false);

  const canvasRef = useRef(null);
  const worldRef = useRef(null);
  const camCur = useRef({ ...DEFAULT_CAM });
  const camTgt = useRef({ ...DEFAULT_CAM });
  const dragState = useRef(null);
  const pinchState = useRef(null);
  const rafRef = useRef(0);
  const lastTierRef = useRef(1);
  const lastZoomLabelRef = useRef('1.1x');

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

  // Build up to 140 real-avatar pins across Nusantara with anti-overlap tiering:
  // tier 1 (slot 0..2 per city): visible at overview zoom (no pile-up!)
  // tier 2 (slot 3..7 per city): blooms smoothly when zoomed >= 1.85x or city selected
  // tier 3 (slot 8+ per city): blooms smoothly when zoomed >= 3.0x or city selected
  const { pins, cityClusters } = useMemo(() => {
    const maxPins = 140;
    const seen = new Set();
    const rawList = [];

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

    const withPhoto = anggota.filter((a) => a.gh && a.gh_foto);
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

    // Build geographically balanced Indonesian hub pool (min 4.2 SVG units apart so Jabodetabek suburbs don't swallow the whole pool!)
    const allGeoCities = [];
    const seenGeo = new Set();
    for (const c of weightedCities) {
      if (!c.ll) continue;
      seenGeo.add(c.nama);
      allGeoCities.push(c);
    }
    for (const nama of FALLBACK_HUBS) {
      if (!seenGeo.has(nama) && KOTA[nama]) {
        seenGeo.add(nama);
        allGeoCities.push({ nama, n: 4, ll: KOTA[nama] });
      }
    }

    const regionalHubs = [];
    for (const c of allGeoCities) {
      const [cx, cy] = llToSvg(c.ll);
      if (regionalHubs.every((h) => Math.hypot(h.sx - cx, h.sy - cy) >= 4.2)) {
        regionalHubs.push({ ...c, sx: cx, sy: cy });
      }
    }

    // Balanced round-robin pool across all distinct Nusantara regions (Sumatra, Java, Bali, Kalimantan, Sulawesi, Maluku, Papua)
    const cityPool = [];
    for (const h of regionalHubs.slice(0, 26)) {
      const weight = Math.max(1, Math.min(3, Math.round(Math.log2((h.n || 1) + 1))));
      for (let w = 0; w < weight; w++) cityPool.push(h);
    }

    // Place pins with REAL geographic spatial collision avoidance!
    // Every pin gets an exact [sx, sy] that is guaranteed not to overlap existing pins in the same zoom tier.
    const citySlot = new Map();
    const out = [];
    const tier1Placed = [];
    const tier2Placed = [];
    const GOLDEN_ANGLE = 2.399963229728653;

    // Sort rawList so explicit diverse cities come first, then live builders, then newest faces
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
      const rad = slot === 0 ? 0 : Math.min(6.2, 1.35 * Math.sqrt(slot));
      const ang = slot * GOLDEN_ANGLE + (hashStr(cityName) % 6);
      const sx = clamp(baseX + Math.cos(ang) * rad * 1.15, 1.5, PETA.cols - 1.5);
      const sy = clamp(baseY + Math.sin(ang) * rad * 0.92, 1.5, PETA.rows - 1.5);
      const [leftPct, topPct] = svgToPct(sx, sy);

      // True spatial separation check:
      // - Tier 1 (overview 1x): MUST be >= 4.4 SVG units from EVERY other Tier 1 pin (mathematically zero pile-up!)
      // - Tier 2 (regional >=1.75x): MUST be >= 2.2 SVG units from other Tier 1/2 pins
      // - Tier 3 (city zoom >=2.85x): all remaining local pins bloom out smoothly!
      let minTier = 3;
      if (tier1Placed.every((p) => Math.hypot(p.sx - sx, p.sy - sy) >= 4.4)) {
        minTier = 1;
        tier1Placed.push({ sx, sy });
        tier2Placed.push({ sx, sy });
      } else if (tier2Placed.every((p) => Math.hypot(p.sx - sx, p.sy - sy) >= 2.1)) {
        minTier = 2;
        tier2Placed.push({ sx, sy });
      }

      const sizePx = item.isLive ? 35 : (minTier === 1 ? 32 : 28);

      out.push({
        ...item,
        city: cityName,
        slot,
        minTier,
        leftPct,
        topPct,
        sizePx,
        delayMs: Math.min(650, (i % 18) * 24),
      });
    }

    // Build spatially separated clickable city cluster pills (min 10.5 SVG units apart so Jabodetabek NEVER stacks 5 labels on 1 pixel!)
    const clusters = [];
    for (const c of allGeoCities) {
      if (clusters.length >= 9) break;
      const [cx, cy] = llToSvg(c.ll);
      if (clusters.some((ex) => Math.hypot(ex.cx - cx, ex.cy - cy) < 10.5)) continue;
      const [leftPct, topPct] = svgToPct(cx, cy);
      clusters.push({
        nama: c.nama,
        n: c.n,
        ll: c.ll,
        cx,
        cy,
        leftPct,
        topPct,
      });
    }

    return { pins: out, cityClusters: clusters };
  }, [orang, anggota, weightedCities, builderByGh]);

  // Visible pins adapt dynamically to zoom level and selected city (zero clutter at 1x, full detail when zoomed in!)
  const visiblePins = useMemo(() => {
    return pins.filter((p) => {
      if (onlyLive && !p.isLive) return false;
      if (pilihKota) {
        // When focused on a city, show ALL pins for that city, plus minimal background context
        return p.city === pilihKota || p.minTier === 1;
      }
      return p.minTier <= zoomTier;
    });
  }, [pins, onlyLive, pilihKota, zoomTier]);

  // Smooth 60fps damped spring loop for 3D camera transforms
  useEffect(() => {
    let alive = true;
    const step = () => {
      if (!alive) return;
      const cur = camCur.current;
      const tgt = camTgt.current;
      const ease = 0.14;

      cur.tx += (tgt.tx - cur.tx) * ease;
      cur.ty += (tgt.ty - cur.ty) * ease;
      cur.zoom += (tgt.zoom - cur.zoom) * ease;
      cur.pitch += (tgt.pitch - cur.pitch) * ease;
      cur.yaw += (tgt.yaw - cur.yaw) * ease;

      const el = worldRef.current;
      if (el) {
        // Compensate avatar pin size as zoom increases so zoomed-in faces stay crisp & well-spaced
        const pinScale = 1 / Math.pow(Math.max(1, cur.zoom), 0.72);
        el.style.setProperty('--tx', `${cur.tx.toFixed(2)}px`);
        el.style.setProperty('--ty', `${cur.ty.toFixed(2)}px`);
        el.style.setProperty('--zoom', cur.zoom.toFixed(4));
        el.style.setProperty('--pitch', `${cur.pitch.toFixed(2)}deg`);
        el.style.setProperty('--yaw', `${cur.yaw.toFixed(2)}deg`);
        el.style.setProperty('--pin-scale', pinScale.toFixed(4));
      }

      const nextTier = cur.zoom >= 2.85 ? 3 : (cur.zoom >= 1.75 ? 2 : 1);
      if (nextTier !== lastTierRef.current) {
        lastTierRef.current = nextTier;
        setZoomTier(nextTier);
      }

      const zLabel = `${cur.zoom.toFixed(1)}x`;
      if (zLabel !== lastZoomLabelRef.current) {
        lastZoomLabelRef.current = zLabel;
        setZoomDisplay(zLabel);
      }

      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      alive = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Fly camera smoothly to a specific Indonesian city [lat, lon]
  const flyToCity = useCallback((ll, targetZoom = 3.35) => {
    const canvas = canvasRef.current;
    if (!canvas || !ll) return;
    const rect = canvas.getBoundingClientRect();
    const worldW = Math.min(rect.width * 0.94, 1160);
    const worldH = worldW * (46 / 118);
    const [sx, sy] = llToSvg(ll);
    const [leftPct, topPct] = svgToPct(sx, sy);
    const offsetX = ((50 - leftPct) / 100) * worldW;
    const offsetY = ((50 - topPct) / 100) * worldH;
    camTgt.current = {
      ...camTgt.current,
      tx: offsetX * targetZoom,
      ty: offsetY * targetZoom * 0.85,
      zoom: targetZoom,
    };
  }, []);

  const resetCamera = useCallback(() => {
    camTgt.current = {
      ...DEFAULT_CAM,
      pitch: is3D ? DEFAULT_CAM.pitch : 0,
      yaw: is3D ? DEFAULT_CAM.yaw : 0,
    };
  }, [is3D]);

  // Fly smoothly whenever selected city filter changes
  useEffect(() => {
    if (!pilihKota) {
      resetCamera();
      return;
    }
    const found = weightedCities.find((c) => c.nama === pilihKota);
    if (found?.ll) flyToCity(found.ll, 3.4);
  }, [pilihKota, weightedCities, flyToCity, resetCamera]);

  // Toggle 3D / 2D tilt smoothly
  const toggle3D = () => {
    setIs3D((prev) => {
      const next = !prev;
      camTgt.current = {
        ...camTgt.current,
        pitch: next ? 38 : 0,
        yaw: next ? -4 : 0,
      };
      return next;
    });
  };

  const adjustZoom = (factor) => {
    const t = camTgt.current;
    const nextZoom = clamp(t.zoom * factor, 0.85, 6.8);
    const ratio = nextZoom / t.zoom;
    camTgt.current = {
      ...t,
      zoom: nextZoom,
      tx: clamp(t.tx * ratio, -1400, 1400),
      ty: clamp(t.ty * ratio, -900, 900),
    };
  };

  const orbitStep = (deltaYaw) => {
    setIs3D(true);
    camTgt.current = {
      ...camTgt.current,
      pitch: Math.max(24, camTgt.current.pitch),
      yaw: clamp(camTgt.current.yaw + deltaYaw, -38, 38),
    };
  };

  // Non-passive wheel zoom listener so scrolling over map zooms smoothly toward cursor
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left - rect.width / 2;
      const my = e.clientY - rect.top - rect.height / 2;
      const t = camTgt.current;
      const delta = -e.deltaY * (e.ctrlKey ? 0.008 : 0.0022);
      const nextZoom = clamp(t.zoom * Math.exp(delta), 0.85, 6.8);
      const ratio = nextZoom / t.zoom;
      camTgt.current = {
        ...t,
        zoom: nextZoom,
        tx: clamp(mx - (mx - t.tx) * ratio, -1600, 1600),
        ty: clamp(my - (my - t.ty) * ratio, -1000, 1000),
      };
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Pointer drag: normal drag = smooth pan; Shift+drag or Right-drag = 3D orbit & tilt
  const onPointerDown = (e) => {
    if (e.target.closest('button, a, .ws-popover, .ws-hud')) return;
    if (e.button !== 0 && e.button !== 2) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const orbitMode = e.shiftKey || e.button === 2;
    dragState.current = {
      id: e.pointerId,
      orbitMode,
      startX: e.clientX,
      startY: e.clientY,
      origTx: camTgt.current.tx,
      origTy: camTgt.current.ty,
      origYaw: camTgt.current.yaw,
      origPitch: camTgt.current.pitch,
      moved: false,
    };
    setDragging(true);
  };

  const onPointerMove = (e) => {
    const d = dragState.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) d.moved = true;

    if (d.orbitMode) {
      setIs3D(true);
      camTgt.current = {
        ...camTgt.current,
        yaw: clamp(d.origYaw + dx * 0.16, -42, 42),
        pitch: clamp(d.origPitch - dy * 0.16, 0, 58),
      };
    } else {
      const boundX = 520 * camTgt.current.zoom;
      const boundY = 340 * camTgt.current.zoom;
      camTgt.current = {
        ...camTgt.current,
        tx: clamp(d.origTx + dx, -boundX, boundX),
        ty: clamp(d.origTy + dy, -boundY, boundY),
      };
    }
  };

  const onPointerUp = (e) => {
    const d = dragState.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) setSelectedId(null);
    dragState.current = null;
    setDragging(false);
  };

  // Two-finger pinch zoom on mobile touch screens
  const onTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchState.current = {
        dist: Math.hypot(dx, dy),
        zoom: camTgt.current.zoom,
      };
    }
  };

  const onTouchMove = (e) => {
    if (e.touches.length === 2 && pinchState.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchState.current.dist > 10) {
        camTgt.current = {
          ...camTgt.current,
          zoom: clamp(pinchState.current.zoom * (dist / pinchState.current.dist), 0.85, 6.8),
        };
      }
    }
  };

  const onTouchEnd = () => {
    pinchState.current = null;
  };

  // Periodic live radar spotlight cycling through visible pins
  useEffect(() => {
    if (!radarOn || visiblePins.length === 0) return;
    const iv = setInterval(() => {
      setRadarIdx((prev) => (prev + 1) % visiblePins.length);
    }, 2800);
    return () => clearInterval(iv);
  }, [radarOn, visiblePins.length]);

  const selectedPin = useMemo(
    () => visiblePins.find((p) => p.id === selectedId) || pins.find((p) => p.id === selectedId) || null,
    [visiblePins, pins, selectedId]
  );

  // Subtle decorative 3D network arcs connecting major Nusantara developer hubs
  const hubArcs = useMemo(() => {
    const pairs = [
      ['Jakarta', 'Surabaya'],
      ['Jakarta', 'Medan'],
      ['Bandung', 'Yogyakarta'],
      ['Surabaya', 'Makassar'],
      ['Surabaya', 'Denpasar'],
      ['Makassar', 'Jayapura'],
      ['Jakarta', 'Balikpapan'],
    ];
    return pairs.map(([a, b]) => {
      if (!KOTA[a] || !KOTA[b]) return null;
      const [x1, y1] = llToSvg(KOTA[a]);
      const [x2, y2] = llToSvg(KOTA[b]);
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.14;
      return { key: `${a}-${b}`, d: `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}` };
    }).filter(Boolean);
  }, []);

  // Compact live ticker at bottom
  const feedItems = useMemo(() => {
    const items = [];
    const doms = Array.isArray(explore?.domains) ? explore.domains.slice(0, 3) : [];
    for (const d of doms) {
      const gh = d.owner?.github_login;
      const member = gh ? anggota.find((a) => String(a.gh || '').toLowerCase() === String(gh).toLowerCase()) : null;
      items.push({
        key: `dom:${d.domain}`,
        user: gh ? `@${gh}` : (d.owner?.handle || 'builder'),
        profileUrl: gh ? `/@${gh}/` : '/wall/',
        avatar: member?.gh_foto ? `${member.gh_foto}${member.gh_foto.includes('?') ? '&' : '?'}s=64` : null,
        action: d.is_live ? t('menayangkan', 'launched') : t('mengklaim', 'claimed'),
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
    <section className="ws-stage ws-stage-full" aria-label={t('Peta 3D Developer Nusantara', '3D Nusantara Developer Map')}>
      {/* 1. Top Telemetry & Faceted City Bar */}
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
              className={`ws-tool-btn${is3D ? ' is-active' : ''}`}
              onClick={toggle3D}
              title={t('Ubah sudut pandang 3D / 2D', 'Switch 3D / 2D perspective')}
            >
              {is3D ? '3D' : '2D'}
            </button>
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
              className={`ws-tool-btn${radarOn ? ' is-active' : ''}`}
              onClick={() => setRadarOn((v) => !v)}
              title={t('Nyalakan / jeda pulse radar', 'Toggle live radar pulse')}
            >
              {radarOn ? 'Radar ON' : 'Radar OFF'}
            </button>
          </div>
        </div>

        {/* City Fly-To Chips */}
        <div className="ws-facets">
          <span className="ws-facet-label">{t('Terbang ke', 'Fly to')}</span>
          <button
            type="button"
            className={`ws-chip${!pilihKota ? ' is-on' : ''}`}
            onClick={() => { onPilihKota?.(null); setSelectedId(null); resetCamera(); }}
          >
            <span>🇮🇩 {t('Nusantara', 'All')}</span>
            <span className="ws-cnt">({kotaSemua.length})</span>
          </button>
          {kotaSemua.slice(0, 9).map((k) => (
            <button
              key={k.nama}
              type="button"
              className={`ws-chip${pilihKota === k.nama ? ' is-on' : ''}`}
              onClick={() => {
                const next = pilihKota === k.nama ? null : k.nama;
                onPilihKota?.(next);
                setSelectedId(null);
              }}
            >
              <span>{k.nama}</span>
              <span className="ws-cnt">({k.n})</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Interactive Full-Height 3D Nusantara Stage */}
      <div
        ref={canvasRef}
        className={`ws-canvas ws-canvas-full${dragging ? ' is-dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={(e) => e.preventDefault()}
        onDoubleClick={() => adjustZoom(1.55)}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="ws-stars" aria-hidden="true" />
        <div className="ws-horizon-glow" aria-hidden="true" />

        {/* 3D Perspective Viewport */}
        <div className="ws-viewport">
          <div ref={worldRef} className="ws-world">
            {/* Layer A: Deep 3D Ocean Grid & Extruded Island Shadow Slab */}
            <div className="ws-layer-depth" aria-hidden="true">
              <div className="ws-grid-plane" />
              <svg className="ws-svg" viewBox={`${VB_X0} ${VB_Y0} ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet">
                <path d={TITIK} className="ws-land-extrude" />
              </svg>
            </div>

            {/* Layer B: Luminous Nusantara Relief Surface + Hub Arcs */}
            <div className="ws-layer-surface" aria-hidden="true">
              <svg className="ws-svg" viewBox={`${VB_X0} ${VB_Y0} ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet">
                <path d={TITIK} className="ws-land" />
                {hubArcs.map((arc) => (
                  <path key={arc.key} d={arc.d} className="ws-arc" />
                ))}
                {weightedCities.slice(0, 16).map((k) => {
                  const [cx, cy] = llToSvg(k.ll);
                  return <circle key={`g-${k.nama}`} cx={cx} cy={cy} r={2.3} className="ws-city-glow" />;
                })}
              </svg>
            </div>

            {/* Layer C: Clickable City Cluster Badges (visible at overview zoom to prevent pile-up; click to zoom in!) */}
            {zoomTier < 3 && (
              <div className="ws-clusters">
                {cityClusters.slice(0, 10).map((c) => {
                  const isFocused = pilihKota === c.nama;
                  if (isFocused) return null;
                  return (
                    <button
                      key={`cl-${c.nama}`}
                      type="button"
                      className="ws-cluster-pill"
                      style={{ left: `${c.leftPct.toFixed(2)}%`, top: `${c.topPct.toFixed(2)}%` }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPilihKota?.(c.nama);
                        setSelectedId(null);
                      }}
                      title={t(`Zoom ke ${c.nama} (${c.n} developer)`, `Zoom into ${c.nama} (${c.n} builders)`)}
                    >
                      <span className="ws-cluster-name">{c.nama}</span>
                      <span className="ws-cluster-num mono">{c.n}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Layer D: Standing 3D Billboard Developer Avatar Pins */}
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
                    <span className="ws-pin-stem" aria-hidden="true" />
                    <span className="ws-pin-billboard">
                      {(isRadar || isSelected) && <span className="ws-pin-ripple" aria-hidden="true" />}
                      <span className="ws-pin-img-wrap">
                        {pin.avatar ? (
                          <img src={pin.avatar} alt={pin.name} loading="lazy" />
                        ) : (
                          <span className="ws-pin-init">{pin.initials}</span>
                        )}
                      </span>
                      <span className="ws-pin-dot" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom-Left Gesture Hint */}
        <div className="ws-hint mono" aria-hidden="true">
          {t('Geser: drag · Zoom: scroll / cubit · Putar 3D: Shift+drag', 'Pan: drag · Zoom: scroll / pinch · 3D Orbit: Shift+drag')}
        </div>

        {/* Bottom-Right Floating 3D Navigation HUD */}
        <div className="ws-hud" role="toolbar" aria-label={t('Kontrol peta 3D', '3D map controls')}>
          <button type="button" className="ws-hud-btn" onClick={() => adjustZoom(1.42)} aria-label="Zoom in" title="Zoom in">+</button>
          <span className="ws-hud-zoom mono">{zoomDisplay}</span>
          <button type="button" className="ws-hud-btn" onClick={() => adjustZoom(1 / 1.42)} aria-label="Zoom out" title="Zoom out">−</button>
          <span className="ws-hud-sep" aria-hidden="true" />
          <button type="button" className="ws-hud-btn" onClick={() => orbitStep(-14)} aria-label="Putar kiri" title={t('Putar 3D ke kiri', 'Orbit left')}>↺</button>
          <button type="button" className="ws-hud-btn" onClick={() => orbitStep(14)} aria-label="Putar kanan" title={t('Putar 3D ke kanan', 'Orbit right')}>↻</button>
          <button type="button" className={`ws-hud-btn ws-hud-txt${is3D ? ' is-on' : ''}`} onClick={toggle3D} title={t('Ubah 3D / 2D', 'Toggle 3D / 2D')}>
            {is3D ? '3D' : '2D'}
          </button>
          <button
            type="button"
            className="ws-hud-btn ws-hud-txt"
            onClick={() => { onPilihKota?.(null); setSelectedId(null); resetCamera(); }}
            title={t('Reset tampilan Nusantara', 'Reset map view')}
          >
            {t('Reset', 'Reset')}
          </button>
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

      {/* 3. Compact Bottom Bar: Live Activity + Quick Switch to Avatar List */}
      <div className="ws-foot-bar">
        <div className="ws-feed-inline" aria-label={t('Aktivitas terbaru', 'Recent activity')}>
          {feedItems.map((it) => (
            <div key={it.key} className="ws-feed-chip">
              {it.avatar && <img className="ws-feed-ava" src={it.avatar} alt="" loading="lazy" />}
              <a className="ws-feed-user" href={it.profileUrl}>{it.user}</a>
              <span className="ws-feed-act">{it.action}</span>
              <a
                className={`ws-feed-pill${it.isLive ? ' is-live' : ''}`}
                href={it.pillHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {it.pill}
              </a>
              <span className="ws-feed-time mono">{it.time}</span>
            </div>
          ))}
        </div>

        {onBukaDaftar && (
          <button type="button" className="ws-switch-cta" onClick={onBukaDaftar}>
            <span>{totalJoined.toLocaleString('id-ID')} {t('developer sudah gabung', 'developers joined')}</span>
            <span className="ws-switch-arrow">→</span>
          </button>
        )}
      </div>
    </section>
  );
}
