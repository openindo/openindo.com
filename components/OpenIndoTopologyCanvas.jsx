'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useBahasa } from './BahasaProvider';

function buildRoundedOrthoPath(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.abs(dy) < 2) {
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  const midX = x1 + dx * 0.5;
  const r = Math.min(8, Math.abs(dy) / 2, Math.abs(dx) / 2);
  const sy = dy > 0 ? 1 : -1;
  return [
    `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    `H ${(midX - r).toFixed(1)}`,
    `Q ${midX.toFixed(1)} ${y1.toFixed(1)} ${midX.toFixed(1)} ${(y1 + sy * r).toFixed(1)}`,
    `V ${(y2 - sy * r).toFixed(1)}`,
    `Q ${midX.toFixed(1)} ${y2.toFixed(1)} ${(midX + r).toFixed(1)} ${y2.toFixed(1)}`,
    `H ${x2.toFixed(1)}`,
  ].join(' ');
}

function OpenIndoMiniMark() {
  return (
    <svg width="16" height="16" viewBox="-60 -1570 1650 1650" aria-hidden="true" style={{ flexShrink: 0 }}>
      <g transform="scale(1 -1)" fill="currentColor">
        <path d="M1112.3 1426.6L1088.8 1438.1L1064.8 1448.8L1040.6 1458.6L1016.0 1467.7L991.1 1475.8L965.9 1483.2L940.5 1489.6L914.9 1495.2L889.1 1499.9L863.2 1503.7L837.2 1506.6L811.0 1508.6L784.9 1509.7L758.7 1510.0L732.5 1509.3L706.3 1507.7L680.2 1505.3L654.2 1501.9L628.4 1497.7L602.7 1492.6L577.2 1486.6L551.9 1479.7L526.9 1472.0L502.1 1463.4L477.7 1454.0L453.5 1443.7L429.8 1432.7L406.4 1420.8L383.5 1408.1L361.0 1394.6L339.0 1380.4L317.5 1365.5L296.5 1349.8L276.1 1333.4L256.2 1316.3L237.0 1298.5L218.3 1280.1L200.3 1261.1L183.0 1241.4L166.3 1221.2L150.3 1200.4L135.1 1179.1L120.6 1157.3L106.9 1135.0L93.9 1112.2L81.7 1089.0L70.3 1065.4L59.8 1041.4L50.0 1017.1L41.1 992.5L33.1 967.5L25.9 942.4L19.6 916.9L14.1 891.3L9.5 865.5L5.9 839.6L3.1 813.5L1.2 787.4L0.2 761.2L0.1 735.0L0.9 708.8L2.5 682.6L5.1 656.6L8.6 630.6L13.0 604.8L18.2 579.1L24.3 553.6L31.3 528.4L39.2 503.4L47.9 478.7L57.4 454.3L67.8 430.2L79.0 406.5L91.0 383.2L103.7 360.3L117.3 337.9L131.6 316.0L146.7 294.5L162.5 273.6L179.0 253.3L196.2 233.5L214.0 214.3L232.5 195.7L251.6 177.8L271.4 160.6L291.7 144.0L312.5 128.2L333.9 113.0L355.8 98.6L378.2 85.0L401.0 72.1L424.3 60.1L447.9 48.8L471.9 38.4L496.3 28.7L521.0 20.0L546.0 12.0L571.2 5.0L596.7 -1.2L622.3 -6.6L648.1 -11.0L674.1 -14.6L700.2 -17.2L726.3 -19.0L752.5 -19.9L778.7 -19.9L804.9 -19.0L831.0 -17.1L857.1 -14.4L883.0 -10.8L908.8 -6.4L934.5 -1.0L959.9 5.3L985.2 12.4L1010.1 20.3L1034.8 29.1L1059.1 38.8L1083.2 49.3L1106.8 60.6L1130.0 72.7L1152.8 85.6L1175.2 99.3L1197.1 113.7L1218.4 128.9L1239.3 144.7L1259.5 161.3L1279.2 178.6L1298.3 196.6L1316.8 215.1L1334.6 234.4L1351.8 254.2L1368.2 274.5L1384.0 295.5L1399.0 316.9L1413.3 338.9L1426.8 361.3L1439.6 384.2L1451.5 407.5L1462.7 431.3L1473.0 455.3L1482.5 479.8L1491.2 504.5L1499.0 529.5L1506.0 554.8L1512.0 580.2L1517.3 605.9L1521.6 631.8L1525.0 657.7L1527.5 683.8L1529.2 710.0L1529.9 736.2L1529.8 762.4L1528.8 788.5L1526.8 814.7L1524.0 840.7L1520.3 866.7L1515.7 892.4L1510.2 918.1L1503.8 943.5L1496.6 968.7L1236.1 889.0L1240.8 872.8L1244.9 856.5L1248.4 840.0L1251.4 823.3L1253.8 806.6L1255.6 789.9L1256.9 773.0L1257.5 756.2L1257.6 739.3L1257.1 722.4L1256.1 705.6L1254.4 688.8L1252.2 672.1L1249.4 655.4L1246.1 638.9L1242.2 622.5L1237.7 606.2L1232.7 590.1L1227.1 574.2L1221.0 558.5L1214.3 542.9L1207.1 527.7L1199.4 512.7L1191.2 497.9L1182.5 483.5L1173.3 469.3L1163.6 455.5L1153.5 442.0L1142.9 428.9L1131.8 416.1L1120.4 403.8L1108.5 391.8L1096.2 380.3L1083.5 369.1L1070.4 358.4L1057.0 348.2L1043.2 338.4L1029.2 329.1L1014.8 320.3L1000.1 312.0L985.1 304.2L969.9 297.0L954.4 290.2L938.7 284.0L922.9 278.3L906.8 273.2L890.5 268.6L874.1 264.6L857.6 261.1L841.0 258.2L824.3 255.9L807.5 254.2L790.7 253.0L773.8 252.4L756.9 252.4L740.1 253.0L723.2 254.1L706.5 255.8L689.7 258.1L673.1 261.0L656.6 264.4L640.2 268.4L623.9 273.0L607.9 278.1L592.0 283.7L576.3 289.9L560.8 296.7L545.6 303.9L530.6 311.7L515.9 320.0L501.5 328.7L487.4 338.0L473.6 347.8L460.2 358.0L447.1 368.6L434.4 379.7L422.1 391.3L410.2 403.2L398.7 415.6L387.6 428.3L377.0 441.4L366.8 454.9L357.1 468.7L347.9 482.8L339.2 497.3L330.9 512.0L323.2 527.0L316.0 542.3L309.3 557.8L303.2 573.5L297.6 589.4L292.5 605.5L288.0 621.8L284.1 638.2L280.7 654.7L277.9 671.3L275.6 688.1L274.0 704.8L272.9 721.7L272.4 738.6L272.5 755.4L273.1 772.3L274.3 789.1L276.1 805.9L278.5 822.6L281.4 839.2L284.9 855.7L289.0 872.1L293.6 888.3L298.8 904.4L304.6 920.2L310.8 935.9L317.6 951.4L325.0 966.6L332.8 981.5L341.2 996.2L350.0 1010.5L359.4 1024.6L369.2 1038.3L379.4 1051.7L390.2 1064.7L401.3 1077.4L412.9 1089.6L424.9 1101.5L437.3 1112.9L450.1 1123.9L463.3 1134.5L476.8 1144.6L490.7 1154.2L504.8 1163.4L519.3 1172.0L534.1 1180.2L549.1 1187.8L564.4 1195.0L579.9 1201.6L595.7 1207.7L611.6 1213.2L627.8 1218.2L644.0 1222.6L660.5 1226.4L677.0 1229.7L693.7 1232.5L710.4 1234.6L727.2 1236.2L744.0 1237.2L760.9 1237.6L777.8 1237.5L794.6 1236.8L811.5 1235.5L828.2 1233.6L844.9 1231.1L861.5 1228.1L878.0 1224.5L894.4 1220.4L910.6 1215.7L926.6 1210.4L942.5 1204.6L958.1 1198.2L973.5 1191.4L988.7 1184.0Z" />
        <circle cx="1246.7" cy="1149.2" r="136.2" fill="#ef3340" />
      </g>
    </svg>
  );
}

/**
 * Peta koneksi akun & domain OpenIndo (gaya dot-grid + aliran SVG halus, bahasa produk yang bersih tanpa jargon dapur).
 */
export default function OpenIndoTopologyCanvas({
  me,
  domains = [],
  sisaStarterPack = 0,
  expiringCount = 0,
  onNavigate,
  onSync,
}) {
  const { isEn, t } = useBahasa();
  const [hoveredNode, setHoveredNode] = useState(null);
  const [burstActive, setBurstActive] = useState(false);

  const canvasRef = useRef(null);
  const nodeRefs = useRef({});
  const [edges, setEdges] = useState([]);
  const [canvasSize, setCanvasSize] = useState({ w: 0, h: 0 });

  const setNodeRef = useCallback(
    (id) => (el) => {
      nodeRefs.current[id] = el;
    },
    []
  );

  const activeDoms = useMemo(() => domains.filter((d) => d.status === 'active'), [domains]);
  const indoDevDoms = useMemo(() => activeDoms.filter((d) => d.domain_name.endsWith('.indo.dev')), [activeDoms]);
  const connectedDoms = useMemo(
    () => activeDoms.filter((d) => Number(d.jumlah_record || 0) > 0).length,
    [activeDoms]
  );
  const connectedPct = activeDoms.length ? Math.round((connectedDoms / activeDoms.length) * 100) : 0;
  const hasActive = activeDoms.length > 0;
  const primaryDom = indoDevDoms[0] || activeDoms[0] || null;

  const edgeDefs = useMemo(
    () => [
      { id: 'akun-indo', from: 'akun', to: 'indo', mode: 'flowing', tone: 'green' },
      { id: 'pack-indo', from: 'pack', to: 'indo', mode: sisaStarterPack > 0 ? 'flowing' : 'idle', tone: 'red' },
      { id: 'akun-indodev', from: 'akun', to: 'indodev', mode: indoDevDoms.length > 0 || !hasActive ? 'flowing' : 'idle', tone: 'red' },
      { id: 'indo-web', from: 'indo', to: 'web', mode: hasActive ? 'flowing' : 'idle', tone: 'green' },
      { id: 'indodev-web', from: 'indodev', to: 'web', mode: indoDevDoms.length > 0 ? 'flowing' : 'idle', tone: 'red' },
      { id: 'indo-agent', from: 'indo', to: 'agent', mode: hasActive ? 'flowing' : 'standby', tone: 'green' },
    ],
    [hasActive, sisaStarterPack, indoDevDoms.length]
  );

  const recomputeEdges = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    setCanvasSize({ w: rect.width, h: rect.height });
    if (rect.width < 680) {
      setEdges([]);
      return;
    }
    const next = [];
    for (const def of edgeDefs) {
      const a = nodeRefs.current[def.from];
      const b = nodeRefs.current[def.to];
      if (!a || !b) continue;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const x1 = ra.right - rect.left;
      const y1 = ra.top - rect.top + ra.height / 2;
      const x2 = rb.left - rect.left;
      const y2 = rb.top - rect.top + rb.height / 2;
      if (x2 > x1 + 4) {
        next.push({ ...def, d: buildRoundedOrthoPath(x1, y1, x2, y2) });
      }
    }
    setEdges(next);
  }, [edgeDefs]);

  useLayoutEffect(() => {
    recomputeEdges();
    const el = canvasRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => recomputeEdges());
    ro.observe(el);
    window.addEventListener('resize', recomputeEdges);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recomputeEdges);
    };
  }, [recomputeEdges]);

  useEffect(() => {
    const t = setTimeout(recomputeEdges, 140);
    return () => clearTimeout(t);
  }, [domains.length, recomputeEdges]);

  function triggerBurst() {
    setBurstActive(true);
    setTimeout(() => setBurstActive(false), 2000);
  }

  return (
    <section className="tp-wrap" aria-label={t('Peta akun dan domain kamu', 'Your account and domain map')}>
      {/* Strip Status Ringkas */}
      <div className="tp-status-bar">
        <div className="tp-status-left">
          <span className={`tp-dot${hasActive ? ' is-live' : ''}`} />
          <strong>
            {hasActive
              ? isEn
                ? `${activeDoms.length} active domains synced to your account`
                : `${activeDoms.length} domain aktif tersinkron ke akunmu`
              : t('Akun OpenIndo terhubung dengan indo.domains', 'OpenIndo account connected with indo.domains')}
          </strong>
        </div>

        <div className="tp-status-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { triggerBurst(); onSync(); }}>
            {t('Sinkronkan', 'Sync now')}
          </button>
          <button type="button" className="rs-btn-chrome rs-btn-sm" onClick={() => onNavigate('register')}>
            {t('+ Daftar .indo.dev', '+ Register .indo.dev')}
          </button>
        </div>
      </div>

      {/* Main Split: Peta Koneksi + Rail Kanan */}
      <div className="tp-grid">
        <div className="tp-panel">
          <div className="tp-panel-head">
            <div className="tp-panel-title-group">
              <h2>{t('Ringkasan Ekosistem Kamu', 'Your Ecosystem Overview')}</h2>
              <span className="mono">
                {activeDoms.length} {t('domain', 'domains')} · {sisaStarterPack} {t('slot Starter Pack', 'Starter Pack slots')}
              </span>
            </div>

            <div className="tp-legend">
              <button type="button" className="tp-legend-btn" onClick={triggerBurst}>
                <span className="tp-leg-line is-flow"><i /></span>
                {t('Tersinkron', 'Synced')}
              </button>
              <span className="tp-legend-item">
                <span className="tp-leg-line" />
                {t('Siap pakai', 'Ready')}
              </span>
            </div>
          </div>

          {/* 4-Column Quiet Numeric KPI Row */}
          <div className="tp-kpi-row">
            <div className="tp-kpi-cell">
              <div className="tp-kpi-lbl">{t('Domain aktif', 'Active domains')}</div>
              <div className="tp-kpi-val mono">{activeDoms.length}</div>
              <div className="tp-kpi-sub">{indoDevDoms.length} {t('domain .indo.dev', '.indo.dev domains')}</div>
            </div>
            <div className="tp-kpi-cell">
              <div className="tp-kpi-lbl">{t('Sudah terpasang', 'Connected')}</div>
              <div className="tp-kpi-val mono">{connectedDoms}</div>
              <div className="tp-kpi-sub">{t('Terhubung ke website / app', 'Pointed to website / app')}</div>
            </div>
            <div className="tp-kpi-cell">
              <div className="tp-kpi-lbl">Starter Pack</div>
              <div className="tp-kpi-val mono">{sisaStarterPack}</div>
              <div className="tp-kpi-sub">{t('Jatah gratis Vol. 2', 'Vol. 2 free slots')}</div>
            </div>
            <div className="tp-kpi-cell">
              <div className="tp-kpi-lbl">{t('Privasi data', 'Privacy')}</div>
              <div className="tp-kpi-val mono" style={{ color: 'var(--ok)' }}>{t('Aktif', 'Active')}</div>
              <div className="tp-kpi-sub">{t('Data pribadi tidak dipublikasikan', 'Personal details kept private')}</div>
            </div>
          </div>

          {/* Dot-Grid Interactive Flow Canvas (3 Kolom Rapi, Nol Jargon Dapur) */}
          <div className="tp-canvas" ref={canvasRef}>
            {canvasSize.w > 0 && edges.length > 0 && (
              <svg
                className="tp-svg"
                width={canvasSize.w}
                height={canvasSize.h}
                viewBox={`0 0 ${canvasSize.w} ${canvasSize.h}`}
                aria-hidden="true"
              >
                {edges.map((e) => {
                  const hi = hoveredNode === e.from || hoveredNode === e.to;
                  const dimmed = hoveredNode && !hi;
                  const accentColor = e.tone === 'green' ? '#46d089' : '#ef3340';
                  const baseStroke = hi
                    ? accentColor
                    : e.mode === 'flowing'
                      ? (e.tone === 'green' ? 'rgba(70, 208, 137, 0.36)' : 'rgba(239, 51, 64, 0.36)')
                      : 'rgba(161, 161, 170, 0.22)';
                  return (
                    <g key={e.id} style={{ opacity: dimmed ? 0.28 : 1, transition: 'opacity 160ms ease' }}>
                      <path
                        d={e.d}
                        fill="none"
                        stroke={baseStroke}
                        strokeWidth={hi ? 1.6 : 1.25}
                        strokeDasharray={e.mode === 'standby' ? '4 4' : undefined}
                      />
                      {(e.mode === 'flowing' || hi || burstActive) && e.mode !== 'standby' && (
                        <path
                          d={e.d}
                          fill="none"
                          stroke={accentColor}
                          strokeWidth={hi ? 2.1 : 1.75}
                          strokeLinecap="round"
                          className={burstActive || hi ? 'tp-edge-pulse-fast' : 'tp-edge-pulse'}
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
            )}

            <div className="tp-cols tp-cols-3">
              {/* Col 1: Akun Kamu */}
              <div className="tp-col">
                <div className="tp-col-lbl">{t('Akun Kamu', 'Your Account')}</div>

                <div
                  ref={setNodeRef('akun')}
                  className={`tp-node${hoveredNode === 'akun' ? ' is-hi' : ''}`}
                  onMouseEnter={() => setHoveredNode('akun')}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => onNavigate('domains')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('domains'); }}
                >
                  <div className="tp-node-top">
                    <span className="tp-node-name"><OpenIndoMiniMark />{t('Akun OpenIndo', 'OpenIndo Account')}</span>
                    <span className="tp-node-dot is-red" />
                  </div>
                  <div className="tp-node-meta mono">{me?.email || t('Terhubung', 'Connected')}</div>
                </div>

                <div
                  ref={setNodeRef('pack')}
                  className={`tp-node${hoveredNode === 'pack' ? ' is-hi' : ''}`}
                  onMouseEnter={() => setHoveredNode('pack')}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => onNavigate('starterpack')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('starterpack'); }}
                >
                  <div className="tp-node-top">
                    <span className="tp-node-name">Starter Pack</span>
                    <span className="tp-node-badge mono">{sisaStarterPack} {t('slot', 'slots')}</span>
                  </div>
                  <div className="tp-node-meta">{t('Perk produk lokal · Vol. 2', 'Local product perks · Vol. 2')}</div>
                </div>
              </div>

              {/* Col 2: Domain Kamu */}
              <div className="tp-col">
                <div className="tp-col-lbl">{t('Sinkronisasi Domain', 'Domain Sync')}</div>

                <div
                  ref={setNodeRef('indo')}
                  className={`tp-node is-accent-green${hoveredNode === 'indo' ? ' is-hi' : ''}`}
                  onMouseEnter={() => setHoveredNode('indo')}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => { triggerBurst(); onSync(); }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') { triggerBurst(); onSync(); } }}
                >
                  <div className="tp-node-top">
                    <span className="tp-node-name">
                      <img src="/aset/indo-domains-ikon.svg" alt="" width={16} height={16} style={{ borderRadius: 4, flexShrink: 0 }} />
                      indo.domains
                    </span>
                    <span className="tp-node-dot is-green" />
                  </div>
                  <div className="tp-node-row">
                    <span>{t('Tersinkron otomatis', 'Auto-synced')}</span>
                    <span className="mono">{activeDoms.length} {t('domain', 'domains')}</span>
                  </div>
                </div>

                <div
                  ref={setNodeRef('indodev')}
                  className={`tp-node is-accent-red${hoveredNode === 'indodev' ? ' is-hi' : ''}`}
                  onMouseEnter={() => setHoveredNode('indodev')}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => onNavigate('register')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('register'); }}
                >
                  <div className="tp-node-top">
                    <span className="tp-node-name"><OpenIndoMiniMark />{t('Nama .indo.dev', '.indo.dev Names')}</span>
                    <span className="tp-node-badge mono">{indoDevDoms.length} {t('aktif', 'active')}</span>
                  </div>
                  <div className="tp-node-row">
                    <span>{t('Gratis tahun pertama', 'Free first year')}</span>
                    <span className="mono">{t('Min. 5 huruf', 'Min. 5 chars')}</span>
                  </div>
                </div>
              </div>

              {/* Col 3: Siap Pakai */}
              <div className="tp-col">
                <div className="tp-col-lbl">{t('Siap Dipakai', 'Ready to Use')}</div>

                <div
                  ref={setNodeRef('web')}
                  className={`tp-node is-primary${hoveredNode === 'web' ? ' is-hi' : ''}`}
                  onMouseEnter={() => setHoveredNode('web')}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => onNavigate('domains')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('domains'); }}
                >
                  <div className="tp-node-top">
                    <span className="tp-node-name">{t('Website & Aplikasi', 'Websites & Apps')}</span>
                    <span className="tp-node-live"><i />{hasActive ? t('Aktif', 'Active') : t('Siap', 'Ready')}</span>
                  </div>
                  <div className="tp-node-domain mono">
                    {primaryDom ? primaryDom.domain_name : t('Belum ada domain', 'No domains yet')}
                  </div>
                  <div className="tp-node-meta">
                    {t('Hubungkan ke Vercel, Pages, atau server sendiri', 'Point to Vercel, Pages, or your own server')}
                  </div>
                  <div className="tp-bar-wrap">
                    <div className="tp-bar-head">
                      <span>{t('Domain terpasang', 'Connected domains')}</span>
                      <span className="mono">{connectedPct}%</span>
                    </div>
                    <div className="tp-bar"><span style={{ width: `${Math.max(hasActive ? 12 : 0, connectedPct)}%` }} /></div>
                  </div>
                </div>

                <div
                  ref={setNodeRef('agent')}
                  className={`tp-node${!hasActive ? ' is-standby' : ''}${hoveredNode === 'agent' ? ' is-hi' : ''}`}
                  onMouseEnter={() => setHoveredNode('agent')}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => onNavigate('agent')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('agent'); }}
                >
                  <div className="tp-node-top">
                    <span className="tp-node-name">AI Agent</span>
                    <span className="tp-node-badge mono">{t('Siap', 'Ready')}</span>
                  </div>
                  <div className="tp-node-meta">Claude, Codex, Cursor, Antigravity</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Companion Rail Kanan */}
        <aside className="tp-rail">
          <div className="tp-rail-card">
            <div className="tp-rail-title">{t('Status Akun', 'Account Status')}</div>
            <div className="tp-rail-kv">
              <span>Email</span>
              <b className="mono">{me?.email || '–'}</b>
            </div>
            <div className="tp-rail-kv">
              <span>{t('Masa aktif', 'Renewals')}</span>
              <b>{expiringCount > 0 ? (isEn ? `${expiringCount} expiring soon` : `${expiringCount} perlu diperpanjang`) : t('Aman 30 hari', 'Safe for 30 days')}</b>
            </div>
            <div className="tp-rail-kv">
              <span>{t('Tagihan & Saldo', 'Billing & Balance')}</span>
              <a href="https://app.indo.domains/billing/" target="_blank" rel="noopener">indo.domains -&gt;</a>
            </div>
          </div>

          <div className="tp-rail-card">
            <div className="tp-rail-title">{t('Pintasan Cepat', 'Quick Shortcuts')}</div>
            <div className="tp-rail-btns">
              <button type="button" className="tp-rail-btn" onClick={() => onNavigate('domains')}>
                <span>{t('Kelola Domain & DNS', 'Manage Domains & DNS')}</span>
                <span>-&gt;</span>
              </button>
              <button type="button" className="tp-rail-btn" onClick={() => onNavigate('starterpack')}>
                <span>Starter Pack Vol. 2</span>
                <span>-&gt;</span>
              </button>
              <button type="button" className="tp-rail-btn" onClick={() => onNavigate('agent')}>
                <span>{t('Hubungkan AI Agent', 'Connect AI Agent')}</span>
                <span>-&gt;</span>
              </button>
              <a className="tp-rail-btn" href="/card/">
                <span>{t('Kartu Anggota & Peta', 'Member Card & Map')}</span>
                <span>-&gt;</span>
              </a>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
