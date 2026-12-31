'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useBahasa } from './BahasaProvider';
import './indodev.css';

function fmtDateTimeSec(ms, isEn) {
  if (!ms) return '–';
  const d = new Date(Number(ms));
  if (Number.isNaN(d.getTime())) return '–';
  const tgl = d.toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
  const jam = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).replace(/\./g, ':');
  return `${tgl} · ${jam} WIB`;
}

function fmtClock(ms) {
  if (!ms) return '';
  const d = new Date(Number(ms));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).replace(/\./g, ':') + ' WIB';
}

function ViaBadge({ via }) {
  if (via === 'tanpacoding') {
    return (
      <span className="exp-via-badge exp-via-tc" title="Terdaftar lewat tanpacoding.com">
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="4" width="10" height="8" fill="#22c55e" />
          <rect x="5" y="2" width="2" height="2" fill="#22c55e" />
          <rect x="9" y="2" width="2" height="2" fill="#22c55e" />
          <rect x="5" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="9" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="6" y="7" width="1" height="1" fill="#09090b" />
          <rect x="10" y="7" width="1" height="1" fill="#09090b" />
        </svg>
        <span>via tanpacoding</span>
      </span>
    );
  }
  if (via === 'indodomains') {
    return (
      <span className="exp-via-badge exp-via-id" title="Terdaftar lewat indo.domains">
        <img src="/aset/indo-domains-ikon.svg" alt="" width="13" height="13" />
        <span>via indo.domains</span>
      </span>
    );
  }
  return (
    <span className="exp-via-badge exp-via-oi" title="Terdaftar lewat openindo.com">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2.4" />
        <circle cx="17.2" cy="6.8" r="2.6" fill="#ef3340" />
      </svg>
      <span>via OpenIndo</span>
    </span>
  );
}

function OwnerAvatar({ owner, size = 28 }) {
  const [err, setErr] = useState(false);
  if (owner?.avatar && !err) {
    return (
      <img
        src={`${owner.avatar}${owner.avatar.includes('?') ? '&' : '?'}s=96`}
        alt=""
        width={size}
        height={size}
        className="exp-avatar"
        loading="lazy"
        onError={() => setErr(true)}
      />
    );
  }
  return (
    <span className="exp-avatar exp-avatar-init" style={{ width: size, height: size }}>
      {owner?.inisial || '?'}
    </span>
  );
}

export default function ExploreDomains() {
  const { isEn, t } = useBahasa();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | live | parked
  const [viaFilter, setViaFilter] = useState('all'); // all | openindo | tanpacoding | indodomains
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('all'); // all | builders
  const [clockMs, setClockMs] = useState(() => Date.now());
  const [newSet, setNewSet] = useState(() => new Set());
  const seenRef = useRef(null);

  const load = useCallback(async (force = false) => {
    try {
      const r = await fetch(`/api/openindo/explore${force ? '?refresh=1' : ''}`, { cache: 'no-store' });
      const d = await r.json().catch(() => null);
      if (r.ok && d?.ok) {
        const incoming = Array.isArray(d.domains) ? d.domains : [];
        if (seenRef.current) {
          const fresh = [];
          for (const item of incoming) {
            if (!seenRef.current.has(item.domain)) {
              fresh.push(item.domain);
              seenRef.current.add(item.domain);
            }
          }
          if (fresh.length > 0) {
            setNewSet((prev) => {
              const next = new Set(prev);
              for (const dom of fresh) next.add(dom);
              return next;
            });
            setTimeout(() => {
              setNewSet((prev) => {
                const next = new Set(prev);
                for (const dom of fresh) next.delete(dom);
                return next;
              });
            }, 12000);
          }
        } else {
          seenRef.current = new Set(incoming.map((x) => x.domain));
        }
        setData(d);
      }
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  }, []);

  // Realtime auto-poll tiap 5 detik tanpa refresh + jam hidup tiap 1 detik
  useEffect(() => {
    load(true);
    const pollId = setInterval(() => load(false), 5000);
    const clkId = setInterval(() => setClockMs(Date.now()), 1000);
    return () => {
      clearInterval(pollId);
      clearInterval(clkId);
    };
  }, [load]);

  const domains = useMemo(() => (Array.isArray(data?.domains) ? data.domains : []), [data]);
  const builders = useMemo(() => (Array.isArray(data?.builders) ? data.builders : []), [data]);
  const topBuilders = useMemo(() => builders.filter((b) => b.is_top), [builders]);
  const parkedOnlyBuilders = useMemo(() => builders.filter((b) => !b.is_top), [builders]);
  const stats = data?.stats || { total_domains: 0, active_sites: 0, parked_domains: 0, total_builders: 0, active_builders: 0 };

  const filteredDomains = useMemo(() => {
    const q = query.trim().toLowerCase();
    return domains.filter((item) => {
      if (filter === 'live' && !item.is_live) return false;
      if (filter === 'parked' && item.is_live) return false;
      if (viaFilter !== 'all' && (item.via || 'openindo') !== viaFilter) return false;
      if (!q) return true;
      const hay = [
        item.domain,
        item.label,
        item.via,
        item.owner?.name,
        item.owner?.handle,
        item.owner?.github_login,
        item.owner?.kota,
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [domains, filter, viaFilter, query]);

  return (
    <div className="dev-page exp-page">
      <section className="exp-hero">
        <div className="exp-hero-top">
          <span className="rs-pill">
            <span className="exp-live-dot" aria-hidden="true" />
            <strong>LIVE</strong>
            <span>· {t('Realtime otomatis tanpa refresh', 'Realtime auto-stream')}</span>
            <span className="mono" style={{ opacity: 0.8 }}>· {fmtClock(clockMs)}</span>
          </span>
          <div className="exp-hero-actions">
            <a className="rs-btn-chrome rs-btn-sm" href="/dev/">
              {t('+ Klaim .indo.dev', '+ Claim .indo.dev')}
            </a>
          </div>
        </div>

        <h1 className="exp-title">{t('Explore Domain .indo.dev & Top Builders', 'Explore .indo.dev Domains & Top Builders')}</h1>
        <p className="exp-sub">
          {t(
            'Semua domain .indo.dev yang terdaftar tampil realtime beserta sumber (OpenIndo, tanpacoding, indo.domains), pemilik, dan waktu daftar sampai detiknya. Urutan Top Builders hanya dihitung dari situs aktif.',
            'All registered .indo.dev domains stream live with source badges (OpenIndo, tanpacoding, indo.domains), owners, and exact timestamps. Top Builders are ranked strictly by active sites.'
          )}
        </p>

        <div className="exp-meta-strip mono">
          <span><strong>{stats.total_domains}</strong> {t('domain terdaftar', 'domains registered')}</span>
          <span>·</span>
          <span className="exp-meta-live"><strong>{stats.active_sites}</strong> {t('situs aktif', 'active sites')}</span>
          <span>·</span>
          <span><strong>{stats.parked_domains}</strong> {t('parkir', 'parked')}</span>
          <span>·</span>
          <span><strong>{stats.total_builders}</strong> {t('builder', 'builders')}</span>
        </div>

        <div className="exp-view-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`dev-sc-tab${tab === 'all' ? ' is-active' : ''}`}
            onClick={() => setTab('all')}
          >
            {t('Semua & Top Builders', 'All & Top Builders')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'builders'}
            className={`dev-sc-tab${tab === 'builders' ? ' is-active' : ''}`}
            onClick={() => setTab('builders')}
          >
            {t('Leaderboard Profil', 'Profile Leaderboard')} ({builders.length})
          </button>
        </div>
      </section>

      {/* 1. TOP BUILDERS (RANKING BY SITUS AKTIF TERBANYAK) */}
      <section className="exp-section" aria-label={t('Top Builders', 'Top Builders')}>
        <div className="exp-sec-head">
          <div>
            <h2>{t('Top Builders (Situs Aktif Terbanyak)', 'Top Builders (Most Active Sites)')}</h2>
            <p className="exp-sec-note">
              {t(
                'Punya banyak domain tapi belum dipasang DNS/NS tidak masuk Top. Pasang DNS di Dashboard agar situsmu aktif dan naik peringkat.',
                'Registering many domains without configuring DNS/NS will not rank in Top. Point your DNS in Dashboard to go live and climb the board.'
              )}
            </p>
          </div>
          <a href="/wall/" className="btn btn-outline btn-sm">
            {t('Lihat Dinding Developer →', 'View Developer Wall →')}
          </a>
        </div>

        {loading ? (
          <div className="exp-builder-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="exp-builder-card is-skel" aria-hidden="true">
                <div className="dev-sc-skel-line" style={{ width: '58%' }} />
                <div className="dev-sc-skel-line" style={{ width: '36%', marginTop: 10 }} />
              </div>
            ))}
          </div>
        ) : topBuilders.length === 0 ? (
          <div className="exp-empty-top">
            <div>
              <strong>{t('Slot Top #1 Builder masih terbuka', 'The #1 Top Builder spot is wide open')}</strong>
              <p>
                {t(
                  'Belum ada domain yang diarahkan ke situs aktif (semua masih halaman parkir). Arahkan DNS atau Custom NS domain .indo.dev kamu sekarang untuk jadi yang pertama masuk Top Builders.',
                  'No domains have pointed to a live site yet (all are still parked). Point your .indo.dev DNS or Custom NS now to claim the #1 Top Builder spot.'
                )}
              </p>
            </div>
            <a className="rs-btn-chrome rs-btn-sm" href="/dashboard/">
              {t('Atur DNS di Dashboard →', 'Configure DNS in Dashboard →')}
            </a>
          </div>
        ) : (
          <div className="exp-builder-grid">
            {topBuilders.map((b) => (
              <div key={b.handle} className={`exp-builder-card${b.rank === 1 ? ' is-first' : ''}`}>
                <div className="exp-builder-top">
                  <span className="exp-rank mono">#{b.rank}</span>
                  <OwnerAvatar owner={b} size={36} />
                  <div className="exp-builder-info">
                    <a href={b.profile_url || '/wall/'} className="exp-builder-name">
                      {b.name}
                    </a>
                    <span className="exp-builder-sub mono">
                      {b.github_login ? `@${b.github_login}` : t('Anggota OpenIndo', 'OpenIndo Member')}
                      {b.kota ? ` · ${b.kota}` : ''}
                    </span>
                  </div>
                  <div className="exp-builder-score">
                    <span className="exp-score-live mono">{b.active_sites} {t('aktif', 'live')}</span>
                    <span className="exp-score-total mono">{b.total_domains} {t('domain', 'domains')}</span>
                  </div>
                </div>
                <div className="exp-builder-domains">
                  {b.domains.slice(0, 4).map((d) => (
                    <a
                      key={d.domain}
                      href={`https://${d.domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`exp-dom-chip mono${d.is_live ? ' is-live' : ''}`}
                    >
                      <span className="exp-chip-dot" aria-hidden="true" />
                      {d.domain}
                    </a>
                  ))}
                  {b.domains.length > 4 && (
                    <a href={b.profile_url || '/wall/'} className="exp-dom-chip mono">
                      +{b.domains.length - 4} {t('lainnya', 'more')}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'builders' && parkedOnlyBuilders.length > 0 && (
          <div className="exp-parked-builders">
            <h3>{t('Terdaftar (belum ada situs aktif)', 'Registered (no active sites yet)')}</h3>
            <div className="exp-builder-grid">
              {parkedOnlyBuilders.map((b) => (
                <div key={b.handle} className="exp-builder-card is-parked">
                  <div className="exp-builder-top">
                    <OwnerAvatar owner={b} size={32} />
                    <div className="exp-builder-info">
                      <a href={b.profile_url || '/wall/'} className="exp-builder-name">
                        {b.name}
                      </a>
                      <span className="exp-builder-sub mono">
                        {b.github_login ? `@${b.github_login}` : t('Anggota OpenIndo', 'OpenIndo Member')}
                        {b.kota ? ` · ${b.kota}` : ''}
                      </span>
                    </div>
                    <div className="exp-builder-score">
                      <span className="exp-score-parked mono">{b.parked_count} {t('parkir', 'parked')}</span>
                    </div>
                  </div>
                  <div className="exp-builder-domains">
                    {b.domains.map((d) => (
                      <a
                        key={d.domain}
                        href={`https://${d.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="exp-dom-chip mono"
                      >
                        <span className="exp-chip-dot" aria-hidden="true" />
                        {d.domain}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 2. SEMUA DOMAIN TERDAFTAR (REALTIME FEED) */}
      {tab === 'all' && (
        <section className="exp-section" aria-label={t('Semua domain terdaftar', 'All registered domains')}>
          <div className="exp-sec-head">
            <div>
              <h2>{t('Semua Domain Terdaftar', 'All Registered Domains')}</h2>
              <p className="exp-sec-note">
                {t('Domain baru otomatis muncul di paling atas tanpa refresh. Klik pemilik untuk melihat profilnya.', 'New domains stream to the top automatically without refreshing. Click any owner to open their profile.')}
              </p>
            </div>
            <div className="exp-controls">
              <input
                type="search"
                className="exp-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Cari domain, nama, atau @github...', 'Search domain, name, or @github...')}
                aria-label={t('Cari domain', 'Search domains')}
              />
              <div className="dev-showcase-tabs" role="tablist">
                <button
                  type="button"
                  className={`dev-sc-tab${filter === 'all' ? ' is-active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  {t('Semua', 'All')} ({domains.length})
                </button>
                <button
                  type="button"
                  className={`dev-sc-tab${filter === 'live' ? ' is-active' : ''}`}
                  onClick={() => setFilter('live')}
                >
                  {t('Situs Aktif', 'Active Sites')} ({stats.active_sites})
                </button>
                <button
                  type="button"
                  className={`dev-sc-tab${filter === 'parked' ? ' is-active' : ''}`}
                  onClick={() => setFilter('parked')}
                >
                  {t('Parkir', 'Parked')} ({stats.parked_domains})
                </button>
              </div>
            </div>
          </div>

          <div className="exp-via-filter" role="tablist" aria-label={t('Filter sumber pendaftaran', 'Filter registration source')}>
            {[
              { id: 'all', label: t('Semua sumber', 'All sources') },
              { id: 'openindo', label: 'OpenIndo' },
              { id: 'tanpacoding', label: 'tanpacoding' },
              { id: 'indodomains', label: 'indo.domains' },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                className={`dev-sc-tab${viaFilter === v.id ? ' is-active' : ''}`}
                onClick={() => setViaFilter(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="exp-list">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="exp-row is-skel" aria-hidden="true">
                  <div className="dev-sc-skel-line" style={{ width: '48%' }} />
                </div>
              ))}
            </div>
          ) : filteredDomains.length === 0 ? (
            <div className="exp-empty-top">
              <p style={{ margin: 0 }}>
                {t('Tidak ada domain yang cocok dengan filter pencarian saat ini.', 'No domains match the current filter.')}
              </p>
            </div>
          ) : (
            <div className="exp-list">
              {filteredDomains.map((item) => {
                const dnsLabel = item.mode === 'ns'
                  ? 'Custom NS'
                  : item.is_live
                    ? (item.record_types?.length ? item.record_types.join(' · ') : 'DNS Aktif')
                    : t('Halaman parkir', 'Parked page');
                const isNew = newSet.has(item.domain);
                return (
                  <div key={item.domain} className={`exp-row${isNew ? ' is-new' : ''}`}>
                    <div className="exp-row-main">
                      <a
                        href={`https://${item.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="exp-row-domain mono"
                      >
                        <span>{item.label}</span>
                        <span className="dev-sc-ext">.indo.dev</span>
                      </a>
                      <span className={`dev-sc-badge${item.is_live ? ' is-live' : ''}`}>
                        {item.is_live ? t('Situs Aktif', 'Active Site') : t('Parkir', 'Parked')}
                      </span>
                      <ViaBadge via={item.via || 'openindo'} />
                      <span className="exp-row-dns mono">{dnsLabel}</span>
                    </div>

                    <div className="exp-row-owner">
                      <OwnerAvatar owner={item.owner} size={24} />
                      <a href={item.owner?.profile_url || '/wall/'} className="exp-owner-link">
                        <strong>{item.owner?.name || 'Builder'}</strong>
                        {item.owner?.github_login && <span className="mono">@{item.owner.github_login}</span>}
                        {item.owner?.kota && <span>· {item.owner.kota}</span>}
                      </a>
                    </div>

                    <div className="exp-row-dates mono">
                      <span title={t('Waktu terdaftar (WIB)', 'Registered timestamp (WIB)')}>
                        {fmtDateTimeSec(item.registered_at, isEn)}
                      </span>
                      <a href={`/dev/whois/?d=${encodeURIComponent(item.domain)}`} className="exp-row-link">
                        WHOIS
                      </a>
                      <a href={`https://${item.domain}`} target="_blank" rel="noopener noreferrer" className="exp-row-link">
                        {t('Buka', 'Visit')} ↗
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
