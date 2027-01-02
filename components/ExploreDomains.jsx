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
  return { tgl, jam };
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
      <span className="exp-via" title="Terdaftar lewat tanpacoding.com">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="4" width="10" height="8" fill="#22c55e" />
          <rect x="5" y="2" width="2" height="2" fill="#22c55e" />
          <rect x="9" y="2" width="2" height="2" fill="#22c55e" />
          <rect x="5" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="9" y="7" width="2" height="2" fill="#ffffff" />
          <rect x="6" y="7" width="1" height="1" fill="#09090b" />
          <rect x="10" y="7" width="1" height="1" fill="#09090b" />
        </svg>
        <span>tanpacoding</span>
      </span>
    );
  }
  if (via === 'indodomains') {
    return (
      <span className="exp-via" title="Terdaftar lewat indo.domains">
        <img src="/aset/indo-domains-ikon.svg" alt="" width="14" height="14" />
        <span>indo.domains</span>
      </span>
    );
  }
  return (
    <span className="exp-via" title="Terdaftar lewat openindo.com">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2.4" />
        <circle cx="17.2" cy="6.8" r="2.8" fill="#ef3340" />
      </svg>
      <span>OpenIndo</span>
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

const PAGE_SIZE = 40;

export default function ExploreDomains() {
  const { isEn, t } = useBahasa();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | live | parked
  const [viaFilter, setViaFilter] = useState('all'); // all | openindo | tanpacoding | indodomains
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('directory'); // directory | builders
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [clockMs, setClockMs] = useState(null);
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

  useEffect(() => {
    load(true);
    setClockMs(Date.now());
    const pollId = setInterval(() => load(false), 5000);
    const clkId = setInterval(() => setClockMs(Date.now()), 1000);
    return () => {
      clearInterval(pollId);
      clearInterval(clkId);
    };
  }, [load]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filter, viaFilter, query]);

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

  const visibleDomains = useMemo(
    () => filteredDomains.slice(0, visibleCount),
    [filteredDomains, visibleCount]
  );

  const spotlightBuilders = useMemo(() => topBuilders.slice(0, 6), [topBuilders]);

  return (
    <div className="dev-page exp-page">
      {/* CALM EDITORIAL HEADER */}
      <header className="exp-header">
        <div className="exp-header-main">
          <div className="exp-live-meta mono">
            <span className="exp-live-dot" aria-hidden="true" />
            <span>{t('Live stream', 'Live stream')}</span>
            {clockMs && (
              <>
                <span className="exp-sep" aria-hidden="true">·</span>
                <span className="exp-clock">{fmtClock(clockMs)}</span>
              </>
            )}
          </div>
          <h1 className="exp-title">{t('Direktori .indo.dev', '.indo.dev Directory')}</h1>
          <p className="exp-sub">
            {t(
              'Pendaftaran domain .indo.dev realtime dari OpenIndo, tanpacoding, dan indo.domains.',
              'Live .indo.dev registrations across OpenIndo, tanpacoding, and indo.domains.'
            )}
          </p>
        </div>

        <div className="exp-header-right">
          <a className="rs-btn-chrome rs-btn-sm" href="/dev/">
            {t('Klaim .indo.dev', 'Claim .indo.dev')}
          </a>
          <a className="btn btn-outline btn-sm" href="/dashboard/domains/">
            {t('Kelola DNS', 'Manage DNS')}
          </a>
          <a
            className="btn btn-outline btn-sm"
            href="https://github.com/openindo/openindo.com/blob/main/domains/README.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t('Kontribusi via PR', 'Contribute via PR')}
          </a>
        </div>
      </header>

      {/* QUIET METRIC LEDGER + VIEW SWITCHER */}
      <div className="exp-ledger-bar">
        <div className="exp-ledger-nums mono">
          <span className="exp-ledger-item">
            <strong>{stats.total_domains.toLocaleString('id-ID')}</strong>
            <span>{t('domain', 'domains')}</span>
          </span>
          <span className="exp-ledger-divider" aria-hidden="true" />
          <span className="exp-ledger-item is-live">
            <span className="exp-dot-sm is-live" aria-hidden="true" />
            <strong>{stats.active_sites.toLocaleString('id-ID')}</strong>
            <span>{t('situs aktif', 'live sites')}</span>
          </span>
          <span className="exp-ledger-divider" aria-hidden="true" />
          <span className="exp-ledger-item">
            <strong>{stats.total_builders.toLocaleString('id-ID')}</strong>
            <span>{t('builder', 'builders')}</span>
          </span>
        </div>

        <div className="exp-seg-control" role="tablist" aria-label={t('Tampilan Explore', 'Explore view')}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'directory'}
            className={`exp-seg-btn${tab === 'directory' ? ' is-active' : ''}`}
            onClick={() => setTab('directory')}
          >
            {t('Direktori', 'Directory')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'builders'}
            className={`exp-seg-btn${tab === 'builders' ? ' is-active' : ''}`}
            onClick={() => setTab('builders')}
          >
            {t('Top Builders', 'Top Builders')}
            <span className="exp-seg-count mono">{topBuilders.length}</span>
          </button>
        </div>
      </div>

      {/* SPOTLIGHT TOP BUILDERS (6 TERATAS SAAT DI TAB DIREKTORI, PENUH SAAT DI TAB TOP BUILDERS) */}
      <section className="exp-section" aria-label={t('Top Builders', 'Top Builders')}>
        <div className="exp-sec-head">
          <div className="exp-sec-title-wrap">
            <h2>{t('Top Builders', 'Top Builders')}</h2>
            <span className="exp-sec-hint">
              {t('Diurutkan berdasarkan jumlah situs aktif', 'Ranked by live configured sites')}
            </span>
          </div>
          {tab === 'directory' && topBuilders.length > 6 ? (
            <button
              type="button"
              className="exp-text-btn"
              onClick={() => setTab('builders')}
            >
              {t(`Lihat semua ${topBuilders.length} builder`, `View all ${topBuilders.length} builders`)} →
            </button>
          ) : (
            <a href="/wall/" className="exp-text-btn">
              {t('Dinding Developer', 'Developer Wall')} →
            </a>
          )}
        </div>

        {loading ? (
          <div className="exp-builder-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="exp-builder-card is-skel" aria-hidden="true">
                <div className="dev-sc-skel-line" style={{ width: '56%' }} />
                <div className="dev-sc-skel-line" style={{ width: '38%', marginTop: 12 }} />
              </div>
            ))}
          </div>
        ) : topBuilders.length === 0 ? (
          <div className="exp-empty">
            <div>
              <strong>{t('Posisi #1 Top Builder masih kosong', 'The #1 Top Builder spot is open')}</strong>
              <p>
                {t(
                  'Arahkan DNS atau Custom NS domain .indo.dev kamu di Dashboard agar situs aktif dan tampil di sini.',
                  'Point your .indo.dev DNS or Custom NS in Dashboard to go live and appear here.'
                )}
              </p>
            </div>
            <a className="rs-btn-chrome rs-btn-sm" href="/dashboard/">
              {t('Atur DNS', 'Configure DNS')}
            </a>
          </div>
        ) : (
          <div className="exp-builder-grid">
            {(tab === 'directory' ? spotlightBuilders : topBuilders).map((b) => {
              const liveRatio = b.total_domains > 0 ? Math.min(100, Math.round((b.active_sites / b.total_domains) * 100)) : 0;
              return (
                <article key={b.handle} className={`exp-builder-card${b.rank <= 3 ? ` is-rank-${b.rank}` : ''}`}>
                  <div className="exp-builder-head">
                    <span className="exp-rank mono">#{b.rank}</span>
                    <OwnerAvatar owner={b} size={34} />
                    <div className="exp-builder-id">
                      <a href={b.profile_url || '/wall/'} className="exp-builder-name">
                        {b.name}
                      </a>
                      <span className="exp-builder-handle mono">
                        {b.github_login ? `@${b.github_login}` : t('Anggota', 'Member')}
                        {b.kota ? ` · ${b.kota}` : ''}
                      </span>
                    </div>
                    <div className="exp-builder-stat mono" title={t(`${b.active_sites} situs aktif dari ${b.total_domains} domain`, `${b.active_sites} live out of ${b.total_domains} domains`)}>
                      <span className="exp-stat-live">{b.active_sites} {t('aktif', 'live')}</span>
                      <span className="exp-stat-tot">/ {b.total_domains}</span>
                    </div>
                  </div>

                  <div className="exp-ratio-track" aria-hidden="true">
                    <span className="exp-ratio-fill" style={{ width: `${liveRatio}%` }} />
                  </div>

                  <div className="exp-builder-domains">
                    {b.domains.slice(0, 3).map((d) => (
                      <a
                        key={d.domain}
                        href={`https://${d.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`exp-dom-pill mono${d.is_live ? ' is-live' : ''}`}
                      >
                        <span className={`exp-dot-sm${d.is_live ? ' is-live' : ''}`} aria-hidden="true" />
                        <span>{d.domain}</span>
                      </a>
                    ))}
                    {b.domains.length > 3 && (
                      <a href={b.profile_url || '/wall/'} className="exp-dom-pill exp-dom-more mono">
                        +{b.domains.length - 3}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {tab === 'builders' && parkedOnlyBuilders.length > 0 && (
          <div className="exp-parked-wrap">
            <h3 className="exp-sub-heading">
              {t('Terdaftar · Belum pasang DNS', 'Registered · DNS not configured yet')} ({parkedOnlyBuilders.length})
            </h3>
            <div className="exp-builder-grid">
              {parkedOnlyBuilders.slice(0, 30).map((b) => (
                <article key={b.handle} className="exp-builder-card is-parked">
                  <div className="exp-builder-head">
                    <OwnerAvatar owner={b} size={30} />
                    <div className="exp-builder-id">
                      <a href={b.profile_url || '/wall/'} className="exp-builder-name">
                        {b.name}
                      </a>
                      <span className="exp-builder-handle mono">
                        {b.github_login ? `@${b.github_login}` : t('Anggota', 'Member')}
                      </span>
                    </div>
                    <span className="exp-stat-tot mono">{b.parked_count} {t('parkir', 'parked')}</span>
                  </div>
                  <div className="exp-builder-domains">
                    {b.domains.slice(0, 3).map((d) => (
                      <a
                        key={d.domain}
                        href={`https://${d.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="exp-dom-pill mono"
                      >
                        <span className="exp-dot-sm" aria-hidden="true" />
                        <span>{d.domain}</span>
                      </a>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* DIRECTORY TABLE (CLEAN ALIGNED 4-COLUMN LEDGER) */}
      {tab === 'directory' && (
        <section className="exp-section" aria-label={t('Semua domain terdaftar', 'All registered domains')}>
          <div className="exp-toolbar">
            <div className="exp-search-wrap">
              <svg className="exp-search-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="search"
                className="exp-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Cari domain atau @github', 'Search domain or @github')}
                aria-label={t('Cari domain', 'Search domains')}
              />
            </div>

            <div className="exp-toolbar-filters">
              <div className="exp-seg-control is-compact" role="tablist" aria-label={t('Filter status', 'Status filter')}>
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
                  <span className="exp-seg-count mono">{stats.active_sites}</span>
                </button>
                <button
                  type="button"
                  className={`exp-seg-btn${filter === 'parked' ? ' is-active' : ''}`}
                  onClick={() => setFilter('parked')}
                >
                  {t('Parkir', 'Parked')}
                </button>
              </div>

              <select
                className="exp-select"
                value={viaFilter}
                onChange={(e) => setViaFilter(e.target.value)}
                aria-label={t('Filter sumber pendaftaran', 'Filter registration source')}
              >
                <option value="all">{t('Semua sumber', 'All sources')}</option>
                <option value="openindo">via OpenIndo</option>
                <option value="tanpacoding">via tanpacoding</option>
                <option value="indodomains">via indo.domains</option>
              </select>
            </div>
          </div>

          <div className="exp-table-frame">
            <div className="exp-table-head mono" aria-hidden="true">
              <span>{t('Domain', 'Domain')}</span>
              <span>{t('Pemilik', 'Owner')}</span>
              <span>{t('Sumber', 'Source')}</span>
              <span className="exp-col-right">{t('Terdaftar (WIB)', 'Registered (WIB)')}</span>
            </div>

            {loading ? (
              <div className="exp-table-body">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="exp-tr is-skel" aria-hidden="true">
                    <div className="dev-sc-skel-line" style={{ width: '54%' }} />
                    <div className="dev-sc-skel-line" style={{ width: '44%' }} />
                    <div className="dev-sc-skel-line" style={{ width: '60%' }} />
                    <div className="dev-sc-skel-line" style={{ width: '70%', marginLeft: 'auto' }} />
                  </div>
                ))}
              </div>
            ) : filteredDomains.length === 0 ? (
              <div className="exp-table-empty">
                <p>{t('Tidak ada domain yang cocok dengan filter ini.', 'No domains match this filter.')}</p>
                <button
                  type="button"
                  className="exp-text-btn"
                  onClick={() => { setQuery(''); setFilter('all'); setViaFilter('all'); }}
                >
                  {t('Reset filter', 'Reset filters')}
                </button>
              </div>
            ) : (
              <div className="exp-table-body">
                {visibleDomains.map((item) => {
                  const dnsLabel = item.mode === 'ns'
                    ? 'Custom NS'
                    : item.is_live
                      ? (item.record_types?.length ? item.record_types.slice(0, 2).join(' · ') : 'DNS')
                      : null;
                  const isNew = newSet.has(item.domain);
                  const ts = fmtDateTimeSec(item.registered_at, isEn);
                  return (
                    <div key={item.domain} className={`exp-tr${isNew ? ' is-new' : ''}`}>
                      <div className="exp-td-domain">
                        <span
                          className={`exp-dot-sm${item.is_live ? ' is-live' : ''}`}
                          title={item.is_live ? t('Situs aktif', 'Live site') : t('Halaman parkir', 'Parked page')}
                        />
                        <a
                          href={`https://${item.domain}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="exp-dom-name mono"
                        >
                          <span>{item.label}</span>
                          <span className="exp-dom-tld">.indo.dev</span>
                        </a>
                        {dnsLabel && <span className="exp-dns-tag mono">{dnsLabel}</span>}
                      </div>

                      <div className="exp-td-owner">
                        <OwnerAvatar owner={item.owner} size={22} />
                        <a href={item.owner?.profile_url || '/wall/'} className="exp-owner-anchor">
                          <span className="exp-owner-name">
                            {item.owner?.github_login ? `@${item.owner.github_login}` : (item.owner?.name || 'Builder')}
                          </span>
                          {item.owner?.kota && <span className="exp-owner-city">{item.owner.kota}</span>}
                        </a>
                      </div>

                      <div className="exp-td-via">
                        <ViaBadge via={item.via || 'openindo'} />
                      </div>

                      <div className="exp-td-meta mono">
                        <span className="exp-ts">
                          {typeof ts === 'string' ? ts : (
                            <>
                              <span>{ts.tgl}</span>
                              <span className="exp-ts-time">{ts.jam}</span>
                            </>
                          )}
                        </span>
                        <div className="exp-row-acts">
                          <a
                            href={`/dev/whois/?d=${encodeURIComponent(item.domain)}`}
                            className="exp-act-link"
                            title="WHOIS"
                          >
                            WHOIS
                          </a>
                          <a
                            href={`https://${item.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="exp-act-link"
                            aria-label={t(`Buka ${item.domain}`, `Visit ${item.domain}`)}
                            title={t('Buka situs', 'Visit site')}
                          >
                            ↗
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {!loading && visibleDomains.length < filteredDomains.length && (
            <div className="exp-load-more">
              <span className="exp-load-info mono">
                {t(
                  `Menampilkan ${visibleDomains.length} dari ${filteredDomains.length} domain`,
                  `Showing ${visibleDomains.length} of ${filteredDomains.length} domains`
                )}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setVisibleCount((c) => c + 50)}
              >
                {t('Muat 50 lagi', 'Load 50 more')}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
