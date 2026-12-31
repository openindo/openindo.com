'use client';

import { useEffect, useState } from 'react';
import { useBahasa } from './BahasaProvider';

function fmtDate(ms, isEn) {
  if (!ms) return '';
  const d = new Date(Number(ms));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
}

export default function IndoDevShowcase() {
  const { isEn, t } = useBahasa();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetch('/api/openindo/explore', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok) setData(d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const allDomains = Array.isArray(data?.domains) ? data.domains : [];
  const liveCount = Number(data?.stats?.active_sites || 0);
  const total = Number(data?.stats?.total_domains || allDomains.length);
  const shown = (filter === 'live' ? allDomains.filter((d) => d.is_live) : allDomains).slice(0, 12);

  if (!loading && allDomains.length === 0) return null;

  return (
    <section className="dev-section dev-showcase" id="direktori">
      <div className="dev-showcase-head">
        <div>
          <span className="rs-pill" style={{ marginBottom: 12 }}>
            <span className="rs-pill-badge">{loading ? '...' : `${total}`}</span>
            {t('Direktori realtime .indo.dev', '.indo.dev realtime directory')}
          </span>
          <h2>{t('Terdaftar di .indo.dev', 'Registered on .indo.dev')}</h2>
          <p className="dev-sec-sub" style={{ marginBottom: 0 }}>
            {t(
              'Nama .indo.dev terbaru beserta pemilik dan tanggal daftarnya. Situs yang sudah terpasang DNS/NS naik ke papan Top Builders.',
              'Latest .indo.dev names with owners and registration dates. Domains with live DNS or Custom NS climb the Top Builders board.'
            )}
          </p>
        </div>

        <div className="dev-showcase-controls">
          {liveCount > 0 && (
            <div className="dev-showcase-tabs" role="tablist">
              <button
                type="button"
                className={`dev-sc-tab${filter === 'all' ? ' is-active' : ''}`}
                onClick={() => setFilter('all')}
              >
                {t('Semua', 'All')} ({total})
              </button>
              <button
                type="button"
                className={`dev-sc-tab${filter === 'live' ? ' is-active' : ''}`}
                onClick={() => setFilter('live')}
              >
                {t('Situs Aktif', 'Active Sites')} ({liveCount})
              </button>
            </div>
          )}
          <a href="/explore/" className="btn btn-outline btn-sm">
            {t('Explore Semua & Top Builders →', 'Explore All & Top Builders →')}
          </a>
        </div>
      </div>

      {loading ? (
        <div className="dev-sc-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="dev-sc-card is-skel" aria-hidden="true">
              <div className="dev-sc-skel-line" style={{ width: '62%' }} />
              <div className="dev-sc-skel-line" style={{ width: '40%', marginTop: 10 }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="dev-sc-grid">
          {shown.map((item) => {
            const label = item.label || item.domain.replace(/\.indo\.dev$/i, '');
            const modeLabel = item.mode === 'ns'
              ? 'Custom NS'
              : item.is_live
                ? (item.record_types?.length ? item.record_types.join(' · ') : 'DNS Aktif')
                : t('Parkir', 'Parked');
            return (
              <div key={item.domain} className="dev-sc-card">
                <div className="dev-sc-top">
                  <a
                    href={`https://${item.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dev-sc-domain mono"
                  >
                    <span>{label}</span>
                    <span className="dev-sc-ext">.indo.dev</span>
                  </a>
                  <span className={`dev-sc-badge${item.is_live ? ' is-live' : ''}`}>
                    {item.is_live ? t('Aktif', 'Live') : t('Parkir', 'Parked')}
                  </span>
                </div>
                <div className="dev-sc-meta">
                  <a href={item.owner?.profile_url || '/explore/'} style={{ color: 'var(--fg)', textDecoration: 'none', fontWeight: 600 }}>
                    {item.owner?.github_login ? `@${item.owner.github_login}` : (item.owner?.name || 'Builder')}
                  </a>
                  <span>· {modeLabel}</span>
                  {item.registered_at && <span>· {fmtDate(item.registered_at, isEn)}</span>}
                </div>
                <div className="dev-sc-foot">
                  <a href={`https://${item.domain}`} target="_blank" rel="noopener noreferrer">
                    {t('Kunjungi', 'Visit')} ↗
                  </a>
                  <a href={item.owner?.profile_url || '/explore/'}>
                    {t('Profil', 'Profile')}
                  </a>
                  <a href={`/dev/whois/?d=${encodeURIComponent(item.domain)}`}>
                    WHOIS
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
