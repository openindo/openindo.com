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
  const shown = (filter === 'live' ? allDomains.filter((d) => d.is_live) : allDomains).slice(0, 9);

  if (!loading && allDomains.length === 0) return null;

  return (
    <section className="dev-section dev-showcase" id="direktori">
      <div className="dev-showcase-head">
        <div>
          <div className="exp-live-meta mono" style={{ marginBottom: 8 }}>
            <span className="exp-live-dot" aria-hidden="true" />
            <span>{loading ? '...' : `${total.toLocaleString('id-ID')} ${t('domain terdaftar', 'registered domains')}`}</span>
          </div>
          <h2>{t('Terbaru di .indo.dev', 'Latest on .indo.dev')}</h2>
          <p className="dev-sec-sub" style={{ marginBottom: 0 }}>
            {t(
              'Nama terbaru yang baru saja diklaim developer. Situs yang aktif naik ke Top Builders.',
              'Fresh names claimed by developers. Live configured sites climb Top Builders.'
            )}
          </p>
        </div>

        <div className="dev-showcase-controls">
          {liveCount > 0 && (
            <div className="exp-seg-control is-compact" role="tablist">
              <button
                type="button"
                className={`exp-seg-btn${filter === 'all' ? ' is-active' : ''}`}
                onClick={() => setFilter('all')}
              >
                {t('Semua', 'All')}
              </button>
              <button
                type="button"
                className={`exp-seg-btn${filter === 'live' ? ' is-active' : ''}`}
                onClick={() => setFilter('live')}
              >
                <span className="exp-dot-sm is-live" aria-hidden="true" />
                {t('Aktif', 'Live')}
                <span className="exp-seg-count mono">{liveCount}</span>
              </button>
            </div>
          )}
          <a href="/explore/" className="exp-text-btn">
            {t('Explore semua', 'Explore all')} →
          </a>
        </div>
      </div>

      {loading ? (
        <div className="dev-sc-grid">
          {[1, 2, 3].map((n) => (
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
                ? (item.record_types?.length ? item.record_types.slice(0, 2).join(' · ') : 'DNS')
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
                    <span className={`exp-dot-sm${item.is_live ? ' is-live' : ''}`} aria-hidden="true" />
                    <span>{label}</span>
                    <span className="dev-sc-ext">.indo.dev</span>
                  </a>
                  <span className="exp-dns-tag mono">{modeLabel}</span>
                </div>
                <div className="dev-sc-meta">
                  <a href={item.owner?.profile_url || '/explore/'} className="exp-owner-name">
                    {item.owner?.github_login ? `@${item.owner.github_login}` : (item.owner?.name || 'Builder')}
                  </a>
                  {item.registered_at && <span className="mono">{fmtDate(item.registered_at, isEn)}</span>}
                </div>
                <div className="dev-sc-foot">
                  <a href={`https://${item.domain}`} target="_blank" rel="noopener noreferrer">
                    {t('Kunjungi', 'Visit')} ↗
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
