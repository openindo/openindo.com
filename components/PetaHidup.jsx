'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PETA from '@/lib/peta-titik.json';
import { KOTA } from '@/lib/kota.mjs';
import { useBahasa } from './BahasaProvider';
import './wall-super.css';

const DEG = Math.PI / 180;

// Convert every Nusantara land dot from grid [col, row] to real spherical [lat, lon] in radians
const LAND_POINTS = PETA.titik.map(([k, r]) => {
  const lon = (PETA.lon0 + k * PETA.step) * DEG;
  const lat = (PETA.lat1 - r * PETA.step) * DEG;
  const cosLat = Math.cos(lat);
  return {
    x: cosLat * Math.sin(lon),
    y: Math.sin(lat),
    z: cosLat * Math.cos(lon),
  };
});

// Precompute 3D unit vector for any [latDeg, lonDeg]
function llToVec3(latDeg, lonDeg) {
  const lat = latDeg * DEG;
  const lon = lonDeg * DEG;
  const cosLat = Math.cos(lat);
  return {
    x: cosLat * Math.sin(lon),
    y: Math.sin(lat),
    z: cosLat * Math.cos(lon),
  };
}

// Precompute full-sphere 3D graticule polylines once at module load (zero trig allocations per frame!)
const GRATICULE_LINES = (() => {
  const lines = [];
  for (let lonDeg = -180; lonDeg < 180; lonDeg += 15) {
    const pts = [];
    for (let latDeg = -75; latDeg <= 75; latDeg += 5) pts.push(llToVec3(latDeg, lonDeg));
    lines.push({ pts, equator: false });
  }
  for (let latDeg = -60; latDeg <= 60; latDeg += 15) {
    const pts = [];
    for (let lonDeg = -180; lonDeg <= 180; lonDeg += 5) pts.push(llToVec3(latDeg, lonDeg));
    lines.push({ pts, equator: latDeg === 0 });
  }
  return lines;
})();

// Orthographic 3D projection rotated so (rotLon, rotLat) faces the camera (+Z)
function projectPoint(v, cosLon, sinLon, cosLat, sinLat, cx, cy, R) {
  // Rotate around Y by -rotLon
  const x1 = v.x * cosLon - v.z * sinLon;
  const z1 = v.x * sinLon + v.z * cosLon;
  // Rotate around X by +rotLat
  const y2 = v.y * cosLat - z1 * sinLat;
  const z2 = v.y * sinLat + z1 * cosLat;
  return {
    sx: cx + x1 * R,
    sy: cy - y2 * R,
    z: z2,
    visible: z2 > 0.04,
  };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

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

// Balanced Indonesian hubs covering Sumatra -> Papua
const FALLBACK_HUBS = [
  'Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Semarang', 'Medan',
  'Makassar', 'Denpasar', 'Malang', 'Palembang', 'Balikpapan', 'Batam',
  'Pekanbaru', 'Manado', 'Samarinda', 'Pontianak', 'Banjarmasin', 'Padang',
  'Bandar Lampung', 'Solo', 'Ambon', 'Jayapura', 'Sorong', 'Kupang', 'Mataram',
];

// Default 3D Globe view: centered on Indonesia (117.5°E, -2.5°S), zoomed nicely to showcase the archipelago
const DEFAULT_GLOBE = { lon: 117.5, lat: -2.5, zoom: 1.95 };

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
  const [selectedId, setSelectedId] = useState(null);
  const [zoomLabel, setZoomLabel] = useState('2.0x');
  const [dragging, setDragging] = useState(false);
  const [hoverCursor, setHoverCursor] = useState(false);

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const camCur = useRef({ ...DEFAULT_GLOBE });
  const camTgt = useRef({ ...DEFAULT_GLOBE });
  const dragRef = useRef(null);
  const pinchRef = useRef(null);
  const imgCacheRef = useRef(new Map());
  const hitPinsRef = useRef([]); // Screen-space hit targets updated each render
  const hitClustersRef = useRef([]);
  const hoveredIdRef = useRef(null);
  const lastZoomStrRef = useRef('2.0x');
  const radarStartRef = useRef(Date.now());
  const selectedIdRef = useRef(null);
  const pilihKotaRef = useRef(null);
  const radarOnRef = useRef(true);

  selectedIdRef.current = selectedId;
  pilihKotaRef.current = pilihKota;
  radarOnRef.current = radarOn;

  // Map github login -> builder domain info
  const builderByGh = useMemo(() => {
    const m = new Map();
    for (const b of (explore?.builders || [])) {
      if (b?.github_login) m.set(String(b.github_login).toLowerCase(), b);
    }
    return m;
  }, [explore]);

  // Weighted cities with valid [lat, lon]
  const weightedCities = useMemo(() => {
    const valid = kotaSemua.filter((k) => k.ll && Array.isArray(k.ll));
    if (valid.length >= 6) return valid;
    return FALLBACK_HUBS.filter((n) => KOTA[n]).map((nama, i) => ({
      nama,
      n: Math.max(1, 20 - i),
      ll: KOTA[nama],
    }));
  }, [kotaSemua]);

  // Build pins with real [lat, lon] + 3D unit vector + regional anti-stacking distribution
  const { pins, cityClusters, arcs } = useMemo(() => {
    const maxPins = 150;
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
        sejak: null,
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
        avatar: `${a.gh_foto}${a.gh_foto.includes('?') ? '&' : '?'}s=80`,
        initials: a.inisial || gh.slice(0, 2).toUpperCase(),
        city,
        ll: city ? (KOTA[city] || null) : null,
        profileUrl: `/@${gh}/`,
        domains: b?.domains || [],
        isLive: Boolean(b?.active_sites > 0),
        sejak: a.sejak || null,
      });
    }

    // Build spatially separated hub pool (min 2.2 degrees apart so Jabodetabek doesn't dominate)
    const allCities = [];
    const seenCity = new Set();
    for (const c of weightedCities) {
      if (!c.ll) continue;
      seenCity.add(c.nama);
      allCities.push(c);
    }
    for (const nama of FALLBACK_HUBS) {
      if (!seenCity.has(nama) && KOTA[nama]) {
        seenCity.add(nama);
        allCities.push({ nama, n: 3, ll: KOTA[nama] });
      }
    }

    const regionalHubs = [];
    for (const c of allCities) {
      if (regionalHubs.every((h) => Math.hypot(h.ll[0] - c.ll[0], h.ll[1] - c.ll[1]) >= 2.2)) {
        regionalHubs.push(c);
      }
    }

    const cityPool = [];
    for (const h of regionalHubs.slice(0, 26)) {
      const w = Math.max(1, Math.min(3, Math.round(Math.log2((h.n || 1) + 1))));
      for (let k = 0; k < w; k++) cityPool.push(h);
    }

    const citySlot = new Map();
    const out = [];
    const GOLDEN_ANGLE = 2.399963229728653;

    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i];
      let cityName = item.city;
      let ll = item.ll;
      if (!ll && cityPool.length > 0) {
        const picked = cityPool[hashStr(item.id) % cityPool.length];
        cityName = picked.nama;
        ll = picked.ll;
      }
      if (!ll) continue;

      const slot = citySlot.get(cityName) || 0;
      citySlot.set(cityName, slot + 1);

      // Golden-angle spiral offset in degrees so zoomed-in cities fan out cleanly on the globe
      const radDeg = slot === 0 ? 0 : Math.min(1.65, 0.34 * Math.sqrt(slot));
      const ang = slot * GOLDEN_ANGLE + (hashStr(cityName) % 6);
      const lat = clamp(ll[0] + Math.sin(ang) * radDeg * 0.82, -11.2, 6.2);
      const lon = clamp(ll[1] + Math.cos(ang) * radDeg * 1.05, 94.8, 141.2);

      out.push({
        ...item,
        city: cityName,
        lat,
        lon,
        vec: llToVec3(lat, lon),
        baseRadius: item.isLive ? 17 : 14.5,
      });
    }

    // Spatially separated city cluster pills (min 4.8 degrees apart across Indonesia)
    const clusters = [];
    for (const c of allCities) {
      if (clusters.length >= 10) break;
      if (clusters.some((ex) => Math.hypot(ex.ll[0] - c.ll[0], ex.ll[1] - c.ll[1]) < 4.8)) continue;
      clusters.push({
        nama: c.nama,
        n: c.n,
        ll: c.ll,
        vec: llToVec3(c.ll[0], c.ll[1]),
      });
    }

    // Precompute 3D great-circle arc sample points connecting Indonesian hubs
    const arcPairs = [
      ['Jakarta', 'Surabaya'],
      ['Jakarta', 'Medan'],
      ['Jakarta', 'Balikpapan'],
      ['Surabaya', 'Makassar'],
      ['Surabaya', 'Denpasar'],
      ['Makassar', 'Jayapura'],
      ['Balikpapan', 'Manado'],
    ];
    const arcList = [];
    for (const [a, b] of arcPairs) {
      if (!KOTA[a] || !KOTA[b]) continue;
      const va = llToVec3(KOTA[a][0], KOTA[a][1]);
      const vb = llToVec3(KOTA[b][0], KOTA[b][1]);
      const pts = [];
      const steps = 22;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = va.x * (1 - u) + vb.x * u;
        const y = va.y * (1 - u) + vb.y * u;
        const z = va.z * (1 - u) + vb.z * u;
        const len = Math.hypot(x, y, z) || 1;
        const lift = 1 + Math.sin(u * Math.PI) * 0.045;
        pts.push({ x: (x / len) * lift, y: (y / len) * lift, z: (z / len) * lift });
      }
      arcList.push(pts);
    }

    return { pins: out, cityClusters: clusters, arcs: arcList };
  }, [orang, anggota, weightedCities, builderByGh]);

  const filteredPins = useMemo(
    () => (onlyLive ? pins.filter((p) => p.isLive) : pins),
    [pins, onlyLive]
  );

  // Preload avatar images lazily into cache map (drawn directly onto canvas with zero CORS taint)
  useEffect(() => {
    const cache = imgCacheRef.current;
    for (const p of filteredPins) {
      if (!p.avatar || cache.has(p.avatar)) continue;
      const img = new Image();
      img.decoding = 'async';
      const entry = { img, loaded: false, error: false };
      img.onload = () => { entry.loaded = true; };
      img.onerror = () => { entry.error = true; };
      img.src = p.avatar;
      cache.set(p.avatar, entry);
    }
  }, [filteredPins]);

  // Smoothly fly 3D globe to a specific Indonesian city [lat, lon]
  const flyToCity = useCallback((ll, targetZoom = 4.1) => {
    if (!ll) return;
    camTgt.current = {
      lon: clamp(ll[1], 92, 143),
      lat: clamp(ll[0], -14, 10),
      zoom: targetZoom,
    };
  }, []);

  const resetGlobe = useCallback(() => {
    camTgt.current = { ...DEFAULT_GLOBE };
  }, []);

  useEffect(() => {
    if (!pilihKota) {
      resetGlobe();
      return;
    }
    const found = weightedCities.find((c) => c.nama === pilihKota) || (KOTA[pilihKota] ? { ll: KOTA[pilihKota] } : null);
    if (found?.ll) flyToCity(found.ll, 4.15);
  }, [pilihKota, weightedCities, flyToCity, resetGlobe]);

  const adjustZoom = (factor) => {
    camTgt.current = {
      ...camTgt.current,
      zoom: clamp(camTgt.current.zoom * factor, 1.0, 6.0),
    };
  };

  // Non-passive wheel zoom on canvas
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const delta = -e.deltaY * (e.ctrlKey ? 0.008 : 0.0022);
      camTgt.current = {
        ...camTgt.current,
        zoom: clamp(camTgt.current.zoom * Math.exp(delta), 1.0, 6.0),
      };
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Main lightweight 60fps Canvas 3D Globe renderer (zero DOM layout thrash!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId = 0;
    let alive = true;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (now) => {
      if (!alive) return;

      // Damped spring camera interpolation
      const cur = camCur.current;
      const tgt = camTgt.current;
      const ease = 0.14;
      cur.lon += (tgt.lon - cur.lon) * ease;
      cur.lat += (tgt.lat - cur.lat) * ease;
      cur.zoom += (tgt.zoom - cur.zoom) * ease;

      const zStr = `${cur.zoom.toFixed(1)}x`;
      if (zStr !== lastZoomStrRef.current) {
        lastZoomStrRef.current = zStr;
        setZoomLabel(zStr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Deep space midnight backdrop
      const bg = ctx.createRadialGradient(width * 0.5, height * 0.52, 20, width * 0.5, height * 0.52, Math.max(width, height) * 0.72);
      bg.addColorStop(0, '#101935');
      bg.addColorStop(0.55, '#0a0f1f');
      bg.addColorStop(1, '#06080f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Globe radius & center
      const baseR = Math.min(width, height) * 0.44;
      const R = baseR * cur.zoom;
      const cx = width * 0.5;
      const cy = height * 0.51;

      const rotLon = cur.lon * DEG;
      const rotLat = cur.lat * DEG;
      const cosLon = Math.cos(rotLon);
      const sinLon = Math.sin(rotLon);
      const cosLat = Math.cos(rotLat);
      const sinLat = Math.sin(rotLat);

      // 2. 3D Earth Sphere Ocean Body + Atmospheric Rim Glow
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);

      const ocean = ctx.createRadialGradient(cx - R * 0.24, cy - R * 0.28, R * 0.08, cx, cy, R);
      ocean.addColorStop(0, '#192a52');
      ocean.addColorStop(0.58, '#0e1730');
      ocean.addColorStop(0.92, '#091021');
      ocean.addColorStop(1, '#1d3566');
      ctx.fillStyle = ocean;
      ctx.fill();

      // Outer atmospheric horizon ring
      ctx.lineWidth = Math.max(1.5, 2.2);
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.34)';
      ctx.stroke();

      // Clip inside globe for graticule, land dots, and arcs
      ctx.clip();

      // 3. Subtle 3D Graticule (precomputed Indo-Pacific latitude / longitude grid lines)
      ctx.lineWidth = 1;
      for (let l = 0; l < GRATICULE_LINES.length; l++) {
        const line = GRATICULE_LINES[l];
        ctx.beginPath();
        ctx.strokeStyle = line.equator ? 'rgba(239, 51, 64, 0.24)' : 'rgba(148, 163, 184, 0.09)';
        let started = false;
        for (let i = 0; i < line.pts.length; i++) {
          const p = projectPoint(line.pts[i], cosLon, sinLon, cosLat, sinLat, cx, cy, R);
          if (p.visible) {
            if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
            else ctx.lineTo(p.sx, p.sy);
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // 4. 3D Projected Indonesia Dot-Matrix Archipelago
      const dotR = clamp(R * 0.0046, 1.35, 4.2);
      ctx.fillStyle = 'rgba(203, 213, 225, 0.62)';
      ctx.beginPath();
      for (let i = 0; i < LAND_POINTS.length; i++) {
        const p = projectPoint(LAND_POINTS[i], cosLon, sinLon, cosLat, sinLat, cx, cy, R);
        if (!p.visible) continue;
        if (p.sx < -8 || p.sx > width + 8 || p.sy < -8 || p.sy > height + 8) continue;
        ctx.moveTo(p.sx + dotR, p.sy);
        ctx.arc(p.sx, p.sy, dotR, 0, Math.PI * 2);
      }
      ctx.fill();

      // 5. 3D Great-Circle Network Arcs between Indonesian Hubs
      const dashOffset = -(now * 0.015) % 24;
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 51, 64, 0.40)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 5]);
      ctx.lineDashOffset = dashOffset;
      for (const arcPts of arcs) {
        ctx.beginPath();
        let started = false;
        for (let s = 0; s < arcPts.length; s++) {
          const p = projectPoint(arcPts[s], cosLon, sinLon, cosLat, sinLat, cx, cy, R);
          if (p.visible) {
            if (!started) { ctx.moveTo(p.sx, p.sy); started = true; }
            else ctx.lineTo(p.sx, p.sy);
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore(); // End globe clip

      // 6. Real-Time Screen-Space Anti-Overlap Avatar Pins (ZERO pile-up at any zoom!)
      const activeCity = pilihKotaRef.current;
      const selId = selectedIdRef.current;
      const hovId = hoveredIdRef.current;
      const minSpacingPx = cur.zoom >= 3.4 ? 26 : (cur.zoom >= 2.4 ? 34 : 42);
      const placedPins = [];
      const drawnPins = [];

      // Prioritize selected/hovered/activeCity pins first so they never get culled
      for (let i = 0; i < filteredPins.length; i++) {
        const pin = filteredPins[i];
        const p = projectPoint(pin.vec, cosLon, sinLon, cosLat, sinLat, cx, cy, R);
        if (!p.visible) continue;
        if (p.sx < -24 || p.sx > width + 24 || p.sy < -24 || p.sy > height + 24) continue;

        const isPriority = pin.id === selId || pin.id === hovId || (activeCity && pin.city === activeCity);
        const spacing = isPriority ? minSpacingPx * 0.72 : minSpacingPx;
        let overlaps = false;
        for (let j = 0; j < placedPins.length; j++) {
          const dx = placedPins[j].sx - p.sx;
          const dy = placedPins[j].sy - p.sy;
          if (dx * dx + dy * dy < spacing * spacing) {
            overlaps = true;
            break;
          }
        }
        if (overlaps && pin.id !== selId && pin.id !== hovId) continue;

        const r = (pin.id === selId || pin.id === hovId) ? pin.baseRadius * 1.24 : pin.baseRadius;
        const dim = Boolean(activeCity && pin.city !== activeCity);
        const item = { pin, sx: p.sx, sy: p.sy, r, dim };
        placedPins.push(item);
        drawnPins.push(item);
      }

      // Active radar spotlight pin index (use monotonic rAF timestamp `now`, always >= 0)
      const radarElapsed = Math.max(0, now) / 2600;
      const radarIdx = drawnPins.length > 0 ? Math.floor(radarElapsed) % drawnPins.length : -1;
      const radarPhase = radarElapsed - Math.floor(radarElapsed);

      const cache = imgCacheRef.current;
      for (let i = 0; i < drawnPins.length; i++) {
        const { pin, sx, sy, r, dim } = drawnPins[i];
        const isSel = pin.id === selId;
        const isHov = pin.id === hovId;
        const isRadar = radarOnRef.current && !selId && i === radarIdx;

        ctx.save();
        if (dim) ctx.globalAlpha = 0.22;

        // Radar / selected pulse ring
        if (isRadar || isSel) {
          const pulseR = Math.max(1, r + 3 + radarPhase * 18);
          ctx.beginPath();
          ctx.arc(sx, sy, pulseR, 0, Math.PI * 2);
          ctx.strokeStyle = pin.isLive
            ? `rgba(52, 211, 153, ${(1 - radarPhase) * 0.85})`
            : `rgba(239, 51, 64, ${(1 - radarPhase) * 0.85})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Subtle drop shadow + dark base disc
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#181a22';
        ctx.fill();

        // Circular avatar photo or crisp initials fallback
        const cached = pin.avatar ? cache.get(pin.avatar) : null;
        if (cached && cached.loaded && !cached.error) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(sx, sy, r - 1.5, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(cached.img, sx - r, sy - r, r * 2, r * 2);
          ctx.restore();
        } else {
          ctx.fillStyle = '#e4e4e7';
          ctx.font = '700 10px ui-sans-serif, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(pin.initials, sx, sy + 0.5);
        }

        // Crisp ring border
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.lineWidth = isSel || isHov ? 2.4 : 1.75;
        ctx.strokeStyle = isSel || isHov
          ? '#ffffff'
          : (pin.isLive ? 'rgba(52, 211, 153, 0.9)' : 'rgba(255, 255, 255, 0.34)');
        ctx.stroke();

        // Top-right live status dot
        const dotX = sx + r * 0.72;
        const dotY = sy - r * 0.72;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = pin.isLive ? '#22c55e' : '#ef3340';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#0e1118';
        ctx.stroke();

        ctx.restore();
      }
      hitPinsRef.current = drawnPins;

      // 7. Clickable City Cluster Pills (shown when zoomed out < 3.4x, offset cleanly below pin)
      const drawnClusters = [];
      if (cur.zoom < 3.5) {
        ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
        for (const cl of cityClusters) {
          if (activeCity === cl.nama) continue;
          const p = projectPoint(cl.vec, cosLon, sinLon, cosLat, sinLat, cx, cy, R);
          if (!p.visible) continue;
          if (p.sx < 40 || p.sx > width - 40 || p.sy < 30 || p.sy > height - 48) continue;

          const label = `${cl.nama}`;
          const num = `${cl.n}`;
          const wName = ctx.measureText(label).width;
          const wNum = ctx.measureText(num).width;
          const pillW = wName + wNum + 20;
          const pillH = 22;
          const px = p.sx - pillW / 2;
          const py = p.sy + 21;

          // Skip if colliding with another cluster pill
          if (drawnClusters.some((ex) => !(px + pillW + 6 < ex.x || px > ex.x + ex.w + 6 || py + pillH + 4 < ex.y || py > ex.y + ex.h + 4))) {
            continue;
          }

          // Rounded dark glass pill
          ctx.beginPath();
          ctx.roundRect(px, py, pillW, pillH, 11);
          ctx.fillStyle = 'rgba(13, 16, 24, 0.88)';
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#f4f4f5';
          ctx.fillText(label, px + 8, py + pillH / 2 + 0.5);
          ctx.fillStyle = '#fda4af';
          ctx.fillText(num, px + 8 + wName + 5, py + pillH / 2 + 0.5);

          drawnClusters.push({ cl, x: px, y: py, w: pillW, h: pillH });
        }
      }
      hitClustersRef.current = drawnClusters;

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [filteredPins, cityClusters, arcs]);

  // Hit-test helper for canvas pointer events
  const hitTest = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Check pins top-to-bottom (last drawn = top)
    const pinsList = hitPinsRef.current;
    for (let i = pinsList.length - 1; i >= 0; i--) {
      const it = pinsList[i];
      const dx = x - it.sx;
      const dy = y - it.sy;
      if (dx * dx + dy * dy <= (it.r + 4) * (it.r + 4)) {
        return { type: 'pin', pin: it.pin };
      }
    }
    // Check city cluster pills
    const clList = hitClustersRef.current;
    for (let i = clList.length - 1; i >= 0; i--) {
      const it = clList[i];
      if (x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) {
        return { type: 'cluster', cl: it.cl };
      }
    }
    return null;
  };

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origLon: camTgt.current.lon,
      origLat: camTgt.current.lat,
      moved: false,
    };
    setDragging(true);
  };

  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (d && d.id === e.pointerId) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) d.moved = true;
      const sens = 0.22 / Math.max(0.9, camTgt.current.zoom * 0.72);
      camTgt.current = {
        ...camTgt.current,
        lon: clamp(d.origLon - dx * sens, 86, 150),
        lat: clamp(d.origLat + dy * sens, -20, 16),
      };
      return;
    }

    const hit = hitTest(e.clientX, e.clientY);
    hoveredIdRef.current = hit?.type === 'pin' ? hit.pin.id : null;
    setHoverCursor(Boolean(hit));
  };

  const onPointerUp = (e) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const wasClick = !d.moved;
    dragRef.current = null;
    setDragging(false);

    if (wasClick) {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit?.type === 'pin') {
        setSelectedId((prev) => (prev === hit.pin.id ? null : hit.pin.id));
      } else if (hit?.type === 'cluster') {
        onPilihKota?.(hit.cl.nama);
        setSelectedId(null);
      } else {
        setSelectedId(null);
      }
    }
  };

  const onTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), zoom: camTgt.current.zoom };
    }
  };

  const onTouchMove = (e) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchRef.current.dist > 10) {
        camTgt.current = {
          ...camTgt.current,
          zoom: clamp(pinchRef.current.zoom * (dist / pinchRef.current.dist), 1.0, 6.0),
        };
      }
    }
  };

  const selectedPin = useMemo(
    () => pins.find((p) => p.id === selectedId) || null,
    [pins, selectedId]
  );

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
    <section className="ws-stage ws-stage-full" aria-label={t('Globe 3D Developer Indonesia', '3D Indonesia Developer Globe')}>
      {/* 1. Top Telemetry & City Fly-To Bar */}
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
              className={`ws-tool-btn${radarOn ? ' is-active' : ''}`}
              onClick={() => setRadarOn((v) => !v)}
              title={t('Nyalakan / jeda pulse radar', 'Toggle live radar pulse')}
            >
              {radarOn ? 'Radar ON' : 'Radar OFF'}
            </button>
          </div>
        </div>

        {/* Single-row scrollable Fly-To Chips */}
        <div className="ws-facets">
          <span className="ws-facet-label">{t('Terbang ke', 'Fly to')}</span>
          <button
            type="button"
            className={`ws-chip${!pilihKota ? ' is-on' : ''}`}
            onClick={() => { onPilihKota?.(null); setSelectedId(null); resetGlobe(); }}
          >
            <span>🇮🇩 {t('Indonesia', 'Indonesia')}</span>
            <span className="ws-cnt">({kotaSemua.length})</span>
          </button>
          {kotaSemua.slice(0, 7).map((k) => (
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

      {/* 2. Ultra-Light 60fps Canvas 3D Globe (Focused on Indonesia) */}
      <div
        ref={stageRef}
        className={`ws-canvas${dragging ? ' is-dragging' : ''}${hoverCursor ? ' is-pointer' : ''}`}
      >
        <canvas
          ref={canvasRef}
          className="ws-globe-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={() => adjustZoom(1.45)}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={() => { pinchRef.current = null; }}
        />

        {/* Bottom-Left Gesture Hint */}
        <div className="ws-hint mono" aria-hidden="true">
          {t('Putar globe: drag · Zoom: scroll / cubit · Klik foto untuk profil', 'Rotate globe: drag · Zoom: scroll / pinch · Click avatar for profile')}
        </div>

        {/* Bottom-Right Floating Zoom & Reset HUD */}
        <div className="ws-hud" role="toolbar" aria-label={t('Kontrol globe 3D', '3D globe controls')}>
          <button type="button" className="ws-hud-btn" onClick={() => adjustZoom(1.38)} aria-label="Zoom in" title="Zoom in">+</button>
          <span className="ws-hud-zoom mono">{zoomLabel}</span>
          <button type="button" className="ws-hud-btn" onClick={() => adjustZoom(1 / 1.38)} aria-label="Zoom out" title="Zoom out">−</button>
          <span className="ws-hud-sep" aria-hidden="true" />
          <button
            type="button"
            className="ws-hud-btn ws-hud-txt"
            onClick={() => { onPilihKota?.(null); setSelectedId(null); resetGlobe(); }}
            title={t('Reset tampilan Indonesia', 'Reset Indonesia view')}
          >
            Reset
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
              <button type="button" className="ws-pop-close" onClick={() => setSelectedId(null)} aria-label={t('Tutup', 'Close')}>×</button>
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
