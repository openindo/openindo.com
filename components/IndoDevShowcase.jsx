'use client';

import { useEffect, useState } from 'react';
import { useBahasa } from './BahasaProvider';

const REGISTRY_API = 'https://registry.openindo.com';

function fmtDate(ms, isEn) {
  if (!ms) return '';
  const d = new Date(Number(ms));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(isEn ? 'en-US' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function IndoDevShowcase() {
  const { isEn, t } = useBahasa();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetch(`${REGISTRY_API}/api/showcase`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok) setData(d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const allDomains = Array.isArray(data?.domains) ? data.domains : [];
  const liveCount = Number(data?.live_count || 0);
  const total = Number(data?.total || allDomains.length);
  const shown = filter === 'live' ? allDomains.filter((d) => d.has_dns) : allDomains;

  if (!loading && allDomains.length === 0) return null;

  return (
    <section className="dev-section dev-showcase" id="direktori">
      <div className="dev-showcase-head">
        <div>
          <span className="rs-pill" style={{ marginBottom: 12 }}>
            <span className="rs-pill-badge">{loading ? '...' : `${total}`}</span>
            {t('Direktori komunitas .indo.dev', '.indo.dev community directory')}
          </span>
          <h2>{t('Aktif di .indo.dev', 'Active on .indo.dev')}</h2>
          <p className="dev-sec-sub" style={{ marginBottom: 0 }}>
            {t(
              'Nama .indo.dev yang sudah diklaim developer Indonesia. Domain yang baru terdaftar otomatis punya halaman parkir resmi sampai DNS diatur.',
              'Live .indo.dev names claimed by Indonesian developers. Newly claimed names get an automatic OpenIndo parked page until custom DNS is configured.'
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
                {t('DNS Aktif', 'Live DNS')} ({liveCount})
              </button>
            </div>
          )}
          <a href="#top" className="btn btn-outline btn-sm" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            {t('+ Klaim namamu', '+ Claim yours')}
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
              : item.has_dns
                ? (item.record_types?.length ? item.record_types.join(' · ') : 'DNS Aktif')
                : t('Siap diarahkan', 'Ready for DNS');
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
                  <span className={`dev-sc-badge${item.has_dns ? ' is-live' : ''}`}>
                    {item.has_dns ? 'Live' : t('Terdaftar', 'Registered')}
                  </span>
                </div>
                <div className="dev-sc-meta">
                  <span>{modeLabel}</span>
                  {item.created_at && <span>· {fmtDate(item.created_at, isEn)}</span>}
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
