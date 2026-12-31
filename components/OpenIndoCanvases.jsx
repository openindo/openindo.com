'use client';

import { useEffect, useRef } from 'react';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Pixel-LED Rotating Domain Globe emblem (bahasa visual a-i.sh, palet merah OpenIndo #ef3340).
 */
export function OpenIndoEmblem({
  width = 340,
  height = 280,
  className = 'rs-fire-canvas',
  pillLabel = '.indo.dev  ·  OpenIndo',
  ariaLabel = 'Animasi globe pixel-LED ekstensi .indo.dev OpenIndo',
}) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !cv.getContext) return undefined;
    const ctx = cv.getContext('2d');
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const w = cv.width;
    const h = cv.height;
    const isLarge = w > 200;
    const cx = w / 2;
    const cy = isLarge ? h * 0.42 : h / 2;
    const R = isLarge ? Math.min(w, h) * 0.31 : Math.min(w, h) * 0.36;
    const cell = isLarge ? 7 : 4;
    // Palet Crimson Merah OpenIndo (selaras titik #ef3340 pada logo)
    const palette = ['#3b0a0e', '#7f1d1d', '#991b1b', '#b91c1c', '#dc2626', '#ef3340', '#f87171', '#fff1f2'];
    let rafId = 0;

    function render(t) {
      ctx.clearRect(0, 0, w, h);
      const rot = reduceMotion ? 0.65 : t * 0.00055;
      const boxR = isLarge ? R * 1.24 : R * 1.22;

      // Cangkang luar metalik gelap
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, boxR, 0, Math.PI * 2);
      const shellGrad = ctx.createLinearGradient(cx - boxR, cy - boxR, cx + boxR, cy + boxR);
      shellGrad.addColorStop(0, '#2a2427');
      shellGrad.addColorStop(0.5, '#141215');
      shellGrad.addColorStop(1, '#0b0b0e');
      ctx.fillStyle = shellGrad;
      ctx.fill();

      const rimGrad = ctx.createLinearGradient(cx, cy - boxR, cx, cy + boxR);
      rimGrad.addColorStop(0, 'rgba(255,255,255,0.38)');
      rimGrad.addColorStop(0.5, 'rgba(255,255,255,0.06)');
      rimGrad.addColorStop(1, 'rgba(239,51,64,0.52)');
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = isLarge ? 1.8 : 1.2;
      ctx.stroke();
      ctx.restore();

      // Sumur dalam + matriks pixel-LED globe berputar
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const wellGrad = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.25, R * 0.1, cx, cy, R);
      wellGrad.addColorStop(0, '#241519');
      wellGrad.addColorStop(1, '#09090c');
      ctx.fillStyle = wellGrad;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      for (let py = -R; py <= R; py += cell) {
        for (let px = -R; px <= R; px += cell) {
          const nx = px / R;
          const ny = py / R;
          const d2 = nx * nx + ny * ny;
          if (d2 > 0.96) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2));
          const lon = Math.atan2(nx, nz) + rot;
          const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
          const onMeridian = Math.abs(Math.sin(lon * 4)) < 0.14;
          const onParallel = Math.abs(Math.sin(lat * 4)) < 0.14;
          const cluster =
            Math.sin(lon * 2.2 + 0.4) * Math.cos(lat * 2.5 - 0.3) +
            Math.cos(lon * 3.7 - lat * 1.9) * 0.55;

          if (cluster > 0.42 || onMeridian || onParallel) {
            const heat = (ny + 1) * 0.5;
            const pulse = Math.sin(lon * 3 - t * 0.002 + lat * 2) * 0.12;
            const ci = Math.min(palette.length - 1, Math.max(0, Math.floor((heat + pulse) * palette.length)));
            ctx.fillStyle = cluster > 0.42 ? palette[ci] : 'rgba(255, 255, 255, 0.14)';
            const sz = cluster > 0.42 ? cell - 1.5 : cell - 2.5;
            ctx.fillRect(cx + px - sz / 2, cy + py - sz / 2, Math.max(1.5, sz), Math.max(1.5, sz));
          }
        }
      }
      ctx.restore();

      // Cincin orbit miring + satelit putih & merah OpenIndo
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.32);
      ctx.beginPath();
      ctx.ellipse(0, 0, boxR * 1.12, boxR * 0.36, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.38)';
      ctx.lineWidth = isLarge ? 1.4 : 1;
      ctx.stroke();

      const a1 = rot * 1.9;
      const a2 = a1 + Math.PI;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(Math.cos(a1) * boxR * 1.12, Math.sin(a1) * boxR * 0.36, isLarge ? 4.5 : 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ef3340';
      ctx.beginPath();
      ctx.arc(Math.cos(a2) * boxR * 1.12, Math.sin(a2) * boxR * 0.36, isLarge ? 4.5 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Pill status bawah
      if (isLarge) {
        const pw = 204;
        const ph = 30;
        const px0 = Math.round(cx - pw / 2);
        const py0 = Math.round(h - ph - 6);
        ctx.save();
        drawRoundedRect(ctx, px0, py0, pw, ph, ph / 2);
        ctx.fillStyle = 'rgba(18, 18, 22, 0.96)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#ef3340';
        ctx.beginPath();
        ctx.arc(px0 + 18, py0 + ph / 2, 3.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '500 12px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = '#fafafa';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(pillLabel, px0 + 30, py0 + ph / 2 + 0.5);
        ctx.restore();
      }

      if (!reduceMotion) rafId = requestAnimationFrame(render);
    }

    render(900);
    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }, [pillLabel]);

  return <canvas ref={ref} className={className} width={width} height={height} aria-label={ariaLabel} />;
}

/**
 * Globe Anycast Edge DNS dengan aksen merah OpenIndo & putih untuk bento showcase /dev/.
 */
export function AnycastGlobe({ width = 320, height = 220 }) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !cv.getContext) return undefined;
    const ctx = cv.getContext('2d');
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const w = cv.width;
    const h = cv.height;
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) * 0.4;
    const pts = [];
    for (let lat = -72; lat <= 72; lat += 12) {
      const latR = (lat * Math.PI) / 180;
      const count = Math.max(6, Math.round(Math.cos(latR) * 28));
      for (let i = 0; i < count; i++) {
        pts.push({ lat: latR, lon: (i / count) * Math.PI * 2 });
      }
    }
    const hubs = [
      { lat: -0.1, lon: 1.86 }, // Jakarta
      { lat: 0.02, lon: 1.81 }, // Singapura
      { lat: 0.62, lon: 2.44 }, // Tokyo
      { lat: 0.65, lon: -2.13 }, // US West
      { lat: 0.89, lon: 0.15 }, // Eropa
    ];
    let rafId = 0;

    function render(t) {
      ctx.clearRect(0, 0, w, h);
      const rot = reduceMotion ? 0.4 : t * 0.00035;

      // Halo tipis
      const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.15);
      glow.addColorStop(0, 'rgba(239, 51, 64, 0.16)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      for (const p of pts) {
        const lon = p.lon + rot;
        const x = Math.cos(p.lat) * Math.sin(lon);
        const y = Math.sin(p.lat);
        const z = Math.cos(p.lat) * Math.cos(lon);
        if (z < -0.15) continue;
        const alpha = Math.max(0.08, (z + 0.15) * 0.48);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx + x * R, cy + y * R, z > 0.5 ? 1.55 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Node Edge menyala merah OpenIndo
      for (const hPt of hubs) {
        const lon = hPt.lon + rot;
        const x = Math.cos(hPt.lat) * Math.sin(lon);
        const y = Math.sin(hPt.lat);
        const z = Math.cos(hPt.lat) * Math.cos(lon);
        if (z < 0) continue;
        const sx = cx + x * R;
        const sy = cy + y * R;
        ctx.fillStyle = 'rgba(239, 51, 64, 0.28)';
        ctx.beginPath();
        ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef3340';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) rafId = requestAnimationFrame(render);
    }

    render(0);
    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }, []);

  return <canvas ref={ref} width={width} height={height} style={{ width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto' }} aria-label="Visualisasi jaringan Anycast Edge DNS" />;
}
