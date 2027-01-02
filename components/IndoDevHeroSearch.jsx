'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { OpenIndoEmblem } from './OpenIndoCanvases';
import { useBahasa } from './BahasaProvider';
import { navigasiUtm } from '@/lib/site';
import './indodev.css';

const REGISTRY_API = 'https://registry.openindo.com';
const CHIPS = ['proyek', 'studio', 'karya', 'warung', 'pelita'];
const SLIDE_MS = 8000;

const PACK_PILLARS = [
  { id: 'Domain & DNS', en: 'Domains & DNS', href: '#starter-pack', accent: true },
  { id: 'Produk AI & Agent', en: 'AI & Agent Tools', href: '#starter-pack' },
  { id: 'API & Otomasi', en: 'APIs & Automation', href: '#starter-pack' },
  { id: 'Produksi & Kreator', en: 'Creator & Motion Tools', href: '#starter-pack' },
  { id: 'Domain Premium Anggota', en: 'Member Premium Domains', href: '/premium/' },
];

const FREE_CATS = [
  { slug: 'ai', id: 'AI & LLM', en: 'AI & LLMs' },
  { slug: 'hosting', id: 'Hosting & Edge', en: 'Hosting & Edge' },
  { slug: 'database', id: 'Database', en: 'Databases' },
  { slug: 'cloud', id: 'Cloud & VPS', en: 'Cloud & VPS' },
  { slug: 'email', id: 'Email', en: 'Email' },
  { slug: 'auth', id: 'Auth', en: 'Auth' },
  { slug: 'domains', id: 'Domain & DNS', en: 'Domains & DNS' },
  { slug: 'indonesia', id: 'Layanan Indonesia', en: 'Indonesian Services' },
];

const SLIDE_IDS = ['indodev', 'partners', 'catalog', 'community'];

function IkonCari() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function IkonGlobe() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}

function IkonPerisai() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function IkonTerminal() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" x2="20" y1="19" y2="19" />
    </svg>
  );
}

function IkonKiri() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function IkonKanan() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export default function IndoDevHeroSearch({ me }) {
  const { isEn, t } = useBahasa();
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const touchStartX = useRef(null);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const [claiming, setClaiming] = useState(false);
  const [claimMsg, setClaimMsg] = useState(null);

  const rp = (n) => (Number(n) === 0 ? t('Gratis', 'Free') : 'Rp ' + Number(n).toLocaleString(isEn ? 'en-US' : 'id-ID'));

  const isInteractingWithDomain = slideIdx === 0 && (inputFocused || input.trim().length > 0 || !!result || loading || claiming);
  const autoPaused = paused || isInteractingWithDomain;

  const keSlide = useCallback((idx) => {
    setSlideIdx((idx + SLIDE_IDS.length) % SLIDE_IDS.length);
  }, []);

  useEffect(() => {
    if (autoPaused) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDE_IDS.length);
    }, SLIDE_MS);
    return () => clearInterval(timer);
  }, [autoPaused, slideIdx]);

  async function cekNama(raw) {
    const clean = String(raw ?? input)
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '')
      .replace(/\.indo\.dev$/, '');
    if (!clean) return;
    setLoading(true);
    setErr('');
    setClaimMsg(null);
    try {
      const r = await fetch(`${REGISTRY_API}/api/check?name=${encodeURIComponent(clean + '.indo.dev')}`, { cache: 'no-store' });
      const d = await r.json();
      if (!r.ok || !d.ok) {
        setResult(null);
        setErr(d.error || t('Format nama tidak sah. Pakai huruf kecil, angka, dan tanda hubung.', 'Invalid name format. Use lowercase letters, numbers, and hyphens.'));
      } else {
        setResult(d);
      }
    } catch {
      setResult(null);
      setErr(t('Layanan pengecekan sedang tidak terjangkau. Coba beberapa saat lagi.', 'Lookup service is temporarily unreachable. Please try again shortly.'));
    } finally {
      setLoading(false);
    }
  }

  function pilihChip(nama) {
    setInput(nama);
    cekNama(nama);
  }

  async function daftar() {
    if (!result?.domain) return;
    if (Number(result.price_create_idr) > 0) {
      if (!me) {
        const next = encodeURIComponent(`/dev/?claim=${result.label}`);
        window.location.href = `https://auth.openindo.com/login/google?next=${next}`;
        return;
      }
      navigasiUtm(`https://app.indo.domains/search/?q=${encodeURIComponent(result.domain)}`, { medium: 'hero_search', content: 'indo-domains' });
      return;
    }
    // Satu pintu klaim .indo.dev gratis di /dev/ (dengan flow GitHub OAuth + ⭐ Star 1-klik)
    window.location.href = `/dev/?claim=${encodeURIComponent(result.label)}&autostart=1`;
  }

  const slideTabs = [
    { id: 'indodev', label: '.indo.dev' },
    { id: 'partners', label: 'Starter Pack' },
    { id: 'catalog', label: t('259+ Free Tier', '259+ Free Tiers') },
    { id: 'community', label: t('Komunitas', 'Community') },
  ];

  const activeId = SLIDE_IDS[slideIdx];

  function onTouchStart(e) {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  }

  function onTouchEnd(e) {
    if (touchStartX.current == null) return;
    const dx = (e.changedTouches?.[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 48) keSlide(dx < 0 ? slideIdx + 1 : slideIdx - 1);
  }

  return (
    <section
      className="rs-hero rs-hero-slideshow"
      aria-roledescription="carousel"
      aria-label={t('Program utama OpenIndo', 'OpenIndo featured programs')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Bar kontrol slideshow di bagian atas hero */}
      <div className="hero-slide-bar">
        <div className="hero-slide-tabs" role="tablist" aria-label={t('Pilih program unggulan', 'Choose featured program')}>
          {slideTabs.map((tab, i) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={slideIdx === i}
              className={`hero-slide-tab${slideIdx === i ? ' is-active' : ''}${slideIdx === i && autoPaused ? ' is-paused' : ''}`}
              onClick={() => keSlide(i)}
            >
              <span>{tab.label}</span>
              {slideIdx === i && <span key={`prog-${slideIdx}-${autoPaused ? 'p' : 'r'}`} className="hero-slide-prog" aria-hidden="true" />}
            </button>
          ))}
        </div>
        <div className="hero-slide-arrows">
          <button
            type="button"
            className="hero-slide-arrow"
            aria-label={t('Slide sebelumnya', 'Previous slide')}
            onClick={() => keSlide(slideIdx - 1)}
          >
            <IkonKiri />
          </button>
          <button
            type="button"
            className="hero-slide-arrow"
            aria-label={t('Slide berikutnya', 'Next slide')}
            onClick={() => keSlide(slideIdx + 1)}
          >
            <IkonKanan />
          </button>
        </div>
      </div>

      {/* Konten utama slide (kiri) */}
      <div className="hero-slide-copy" key={activeId}>
        {activeId === 'indodev' && (
          <>
            <a className="rs-pill" href="/dev/">
              <span className="rs-pill-badge">LIVE</span>
              <span>{t('Ekstensi .indo.dev · terhubung dengan indo.domains', '.indo.dev extension · powered by indo.domains')}</span>
            </a>
            <h1>
              <span className="lp-pre">{t('Domain developer & Starter Pack Indonesia', 'Developer domains & Indonesian Starter Pack')}</span>
              <span className="lp-main">
                {isEn ? (
                  <>Claim your <span className="lp-accent">.indo.dev</span> name.</>
                ) : (
                  <>Klaim nama <span className="lp-accent">.indo.dev</span> kamu.</>
                )}
              </span>
            </h1>
            <p className="rs-lede">
              {t(
                'Gratis tahun pertama untuk minimal 5 huruf. DNS bawaan penuh, Custom Nameserver, privasi WHOIS, siap untuk AI agent, lengkap dengan Starter Pack perk produk lokal di bawah.',
                'Free first year for 5+ character names. Built-in DNS, Custom Nameservers, WHOIS privacy, AI-agent ready via MCP, plus Indonesian Starter Pack perks below.'
              )}
            </p>
            <div className="rs-actions">
              <a className="rs-btn-chrome" href="#starter-pack">
                {t('Jelajahi Starter Pack', 'Explore Starter Pack')}
              </a>
              <a className="rs-btn" href="/dev/">
                {t('Portal & Harga .indo.dev', '.indo.dev Portal & Pricing')}
              </a>
            </div>
          </>
        )}

        {activeId === 'partners' && (
          <>
            <a className="rs-pill" href="#starter-pack">
              <span className="rs-pill-badge">PACK</span>
              <span>{t('OpenIndo Starter Pack · perk produk lokal Indonesia', 'OpenIndo Starter Pack · Indonesian builder perks')}</span>
            </a>
            <h1>
              <span className="lp-pre">{t('Bukan cuma domain · ekosistem OpenIndo', 'Beyond domains · OpenIndo ecosystem')}</span>
              <span className="lp-main">
                {isEn ? (
                  <>One account for <span className="lp-accent">local builder perks</span>.</>
                ) : (
                  <>Satu akun untuk <span className="lp-accent">perk produk lokal</span>.</>
                )}
              </span>
            </h1>
            <p className="rs-lede">
              {t(
                'Kumpulan domain, kredit, akses alat AI, API developer, hingga perangkat kreator dari ekosistem lokal Indonesia. Semua dikumpulkan rapi di Starter Pack di bawah.',
                'Curated domains, credits, AI tools, developer APIs, and creator utilities from the Indonesian ecosystem, gathered in one Starter Pack below.'
              )}
            </p>
            <div className="rs-actions">
              <a className="rs-btn-chrome" href="#starter-pack">
                {t('Jelajahi Starter Pack', 'Explore Starter Pack')}
              </a>
              <a className="rs-btn" href="/dashboard/">
                {t('Buka Dashboard', 'Open Dashboard')}
              </a>
            </div>
          </>
        )}

        {activeId === 'catalog' && (
          <>
            <a className="rs-pill" href="/free/">
              <span className="rs-pill-badge">KATALOG</span>
              <span>{t('255 layanan di 20 kategori · diperbarui terbuka', '255 services across 20 categories · open directory')}</span>
            </a>
            <h1>
              <span className="lp-pre">{t('Free tier & kredit developer', 'Free tiers & developer credits')}</span>
              <span className="lp-main">
                {isEn ? (
                  <>Start building with <span className="lp-accent">zero upfront cost</span>.</>
                ) : (
                  <>Mulai bangun <span className="lp-accent">tanpa biaya awal</span>.</>
                )}
              </span>
            </h1>
            <p className="rs-lede">
              {t(
                'Direktori terkurasi layanan AI, hosting, database, cloud, email, dan auth yang menyediakan free tier atau kredit developer, dirawat bersama komunitas di GitHub.',
                'Curated directory of AI, hosting, database, cloud, email, and auth services offering free tiers or developer credits, maintained openly on GitHub.'
              )}
            </p>
            <div className="rs-actions">
              <a className="rs-btn-chrome" href="/free/">
                {t('Buka Katalog /free/', 'Open /free/ Catalog')}
              </a>
              <a className="rs-btn" href="/open-source/">
                {t('Repo Open Source Indonesia', 'Indonesian Open Source')}
              </a>
            </div>
          </>
        )}

        {activeId === 'community' && (
          <>
            <a className="rs-pill" href="/wall/">
              <span className="rs-pill-badge">KOMUNITAS</span>
              <span>{t('Dinding Developer Nusantara & Kartu Anggota', 'Indonesian Developer Wall & Member Card')}</span>
            </a>
            <h1>
              <span className="lp-pre">{t('Identitas terbuka developer Indonesia', 'Open identity for Indonesian builders')}</span>
              <span className="lp-main">
                {isEn ? (
                  <>Light up your city on the <span className="lp-accent">Wall</span>.</>
                ) : (
                  <>Nyalakan kotamu di <span className="lp-accent">Dinding</span>.</>
                )}
              </span>
            </h1>
            <p className="rs-lede">
              {t(
                'Gabung peta developer Indonesia, klaim halaman profil openindo.com/@username milikmu, dan simpan kartu anggota resmi OpenIndo untuk dibagikan.',
                'Join the Indonesian developer map, claim your public openindo.com/@username profile, and generate your official OpenIndo member card.'
              )}
            </p>
            <div className="rs-actions">
              <a className="rs-btn-chrome" href="/wall/">
                {t('Buka Dinding Developer', 'Open Developer Wall')}
              </a>
              <a className="rs-btn" href="/card/">
                {t('Ambil Kartu Anggota', 'Get Member Card')}
              </a>
            </div>
          </>
        )}
      </div>

      {/* Visual emblem kanan */}
      <div className="rs-hero-art">
        <div className="rs-hero-glow" aria-hidden="true" />
        <OpenIndoEmblem />
      </div>

      {/* Dock bawah kontekstual sesuai slide aktif */}
      {activeId === 'indodev' && (
        <div className="hero-search-dock">
          <form className="hero-search-surface" onSubmit={(e) => { e.preventDefault(); cekNama(input); }}>
            <span className="hero-search-icon"><IkonCari /></span>
            <input
              className="hero-search-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              placeholder={t('namaproyek', 'yourproject')}
              aria-label={t('Cari nama domain .indo.dev', 'Search .indo.dev domain name')}
              autoComplete="off"
              spellCheck={false}
            />
            <span className="hero-search-ext">
              <span className="hero-ext-prod">.indo.dev</span>
              <span className="hero-ext-pill">{t('Gratis 5+ huruf', 'Free 5+ chars')}</span>
            </span>
            <button type="submit" className="btn btn-primary hero-search-btn" disabled={loading || !input.trim()}>
              {loading ? t('Memeriksa...', 'Checking...') : t('Cek domain', 'Check domain')}
            </button>
          </form>

          <div className="hero-search-rail">
            <div className="hero-search-chips">
              <span className="hero-rail-label">{t('Coba', 'Try')}</span>
              {CHIPS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`hero-chip${result?.label === c ? ' is-active' : ''}`}
                  onClick={() => pilihChip(c)}
                >
                  {c}<span className="hero-chip-ext">.indo.dev</span>
                </button>
              ))}
            </div>
            <div className="hero-rail-links">
              <a href="/dev/whois/">WHOIS &amp; RDAP</a>
              <a href="/dev/policies/">{t('Kebijakan & AUP', 'Policies & AUP')}</a>
              <a href="/dev/report/">{t('Lapor Abuse', 'Report Abuse')}</a>
              <a href="/skills.md">skills.md</a>
            </div>
          </div>

          <p style={{ marginTop: 10, fontSize: 12, lineHeight: 1.55, color: 'var(--muted-fg)' }}>
            {t(
              'Nol toleransi untuk penipuan/phishing, judi online (judol), SARA, malware, dan konten ilegal. Pemilik domain bertanggung jawab penuh secara hukum & seluruh pendaftaran terdata dalam log audit (UU ITE / UU PDP). ',
              'Zero tolerance for fraud/phishing, online gambling, hate speech, malware, and illegal content. Registrants bear sole legal liability and all registrations are audit-logged. '
            )}
            <a href="/dev/policies/" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{t('Baca Kebijakan & Disclaimer', 'Read Policies & Disclaimer')}</a>
            {' · '}
            <a href="/dev/report/" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{t('Lapor Penyalahgunaan', 'Report Abuse')}</a>
          </p>

          {err && <div className="dev-alert bad" style={{ marginTop: 10 }}>{err}</div>}

          {result && (
            <div className={`hero-dock-result ${result.available ? 'ok' : 'bad'}`}>
              <div>
                <p className="dev-res-domain">
                  {result.domain}
                  <span className={`dev-res-badge ${result.available ? 'ok' : (result.status === 'active' ? 'bad' : 'warn')}`}>
                    {result.available
                      ? t('Tersedia', 'Available')
                      : result.status === 'active'
                        ? t('Terdaftar', 'Registered')
                        : result.status === 'reserved'
                          ? t('Dicadangkan', 'Reserved')
                          : t('Dibatasi', 'Restricted')}
                  </span>
                </p>
                <p className="dev-res-meta">
                  {result.available
                    ? isEn
                      ? `${rp(result.price_create_idr)} / first year · Renewal ${rp(result.price_renew_idr)}/yr`
                      : `${rp(result.price_create_idr)} / tahun pertama · Perpanjangan ${rp(result.price_renew_idr)}/tahun`
                    : result.notes}
                </p>
              </div>
              <div className="dev-res-actions">
                {result.available ? (
                  <button type="button" className="btn btn-primary btn-sm" disabled={claiming} onClick={daftar}>
                    {claiming
                      ? t('Mendaftarkan...', 'Registering...')
                      : me
                        ? (Number(result.price_create_idr) === 0 ? t('Klaim gratis', 'Claim free') : t('Checkout di indo.domains', 'Checkout on indo.domains'))
                        : t('Masuk & daftarkan', 'Sign in & register')}
                  </button>
                ) : (
                  <a className="btn btn-outline btn-sm" href={`/dev/whois/?d=${encodeURIComponent(result.domain)}`}>
                    {t('Lihat WHOIS & RDAP', 'View WHOIS & RDAP')}
                  </a>
                )}
              </div>
            </div>
          )}

          {claimMsg && (
            <div className={`dev-alert ${claimMsg.ok ? 'ok' : 'bad'}`} style={{ marginTop: 10 }}>
              <div>{claimMsg.text}</div>
              {claimMsg.ok && claimMsg.domain && (
                <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <a className="btn btn-primary btn-sm" href={`/dashboard/?open=${encodeURIComponent(claimMsg.domain)}`}>
                    {t('Kelola DNS di Dashboard OpenIndo', 'Manage DNS in OpenIndo Dashboard')}
                  </a>
                  <a className="btn btn-outline btn-sm" href={`/dev/whois/?d=${encodeURIComponent(claimMsg.domain)}`}>
                    {t('Cek WHOIS & RDAP', 'Check WHOIS & RDAP')}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeId === 'partners' && (
        <div className="hero-search-dock">
          <div className="hero-slide-dock-card">
            <div className="hero-cat-strip">
              {PACK_PILLARS.map((item) => (
                <a
                  key={item.id}
                  className={`hero-cat-pill${item.accent ? ' is-accent' : ''}`}
                  href={item.href}
                >
                  {isEn ? item.en : item.id}
                </a>
              ))}
            </div>
          </div>
          <div className="hero-search-rail">
            <div className="hero-search-chips">
              <span className="hero-rail-label">{t('Starter Pack', 'Starter Pack')}</span>
              <a className="hero-chip" href="#starter-pack">{t('Lihat daftar partner & perk di bawah', 'See partner list & perks below')}</a>
            </div>
            <div className="hero-rail-links">
              <a href="/premium/">{t('Domain Premium', 'Premium Domains')}</a>
              <a href="/dashboard/">Dashboard</a>
            </div>
          </div>
        </div>
      )}

      {activeId === 'catalog' && (
        <div className="hero-search-dock">
          <div className="hero-slide-dock-card">
            <div className="hero-cat-strip">
              {FREE_CATS.map((c) => (
                <a key={c.slug} className="hero-cat-pill" href={`/free/${c.slug}/`}>
                  {isEn ? c.en : c.id}
                </a>
              ))}
            </div>
          </div>
          <div className="hero-search-rail">
            <div className="hero-search-chips">
              <span className="hero-rail-label">{t('Terbuka', 'Open')}</span>
              <a className="hero-chip" href="/free/">{t('Jelajahi 20 kategori lengkap', 'Browse all 20 categories')}</a>
              <a className="hero-chip" href="/open-source/">{t('Proyek Open Source Indonesia', 'Indonesian Open Source Projects')}</a>
            </div>
            <div className="hero-rail-links">
              <a href="https://github.com/openindo/openindo.com" target="_blank" rel="noopener">GitHub</a>
            </div>
          </div>
        </div>
      )}

      {activeId === 'community' && (
        <div className="hero-search-dock">
          <div className="hero-slide-dock-card">
            <div className="hero-cat-strip">
              <a className="hero-cat-pill is-accent" href="/wall/">{t('Peta Dinding Developer', 'Developer Wall Map')}</a>
              <a className="hero-cat-pill" href="/card/">{t('Kartu Anggota Resmi', 'Official Member Card')}</a>
              <a className="hero-cat-pill" href="/open-source/">{t('Katalog Open Source', 'Open Source Directory')}</a>
              <a className="hero-cat-pill" href="/dashboard/">{t('Dashboard OpenIndo', 'OpenIndo Dashboard')}</a>
              <a className="hero-cat-pill" href="https://github.com/openindo/openindo.com" target="_blank" rel="noopener">GitHub openindo/openindo.com</a>
            </div>
          </div>
          <div className="hero-search-rail">
            <div className="hero-search-chips">
              <span className="hero-rail-label">{t('Profil', 'Profile')}</span>
              <a className="hero-chip" href="/@kwkuh/">openindo.com/@kwkuh</a>
            </div>
            <div className="hero-rail-links">
              <a href="/wall/">{t('Gabung Dinding', 'Join the Wall')}</a>
              <a href="/card/">{t('Kartu Anggota', 'Member Card')}</a>
            </div>
          </div>
        </div>
      )}

      {/* 3-Card Trio Strip dengan Brushed Aluminum Squircle Icons */}
      <div className="rs-trio">
        <a className="rs-trio-card" href="/dev/">
          <span className="rs-alu"><IkonGlobe /></span>
          <div>
            <h3>{t('DNS Bawaan & Custom NS', 'Built-in DNS & Custom NS')}</h3>
            <p>{t('Dukung A, AAAA, apex CNAME untuk Vercel/Netlify/Pages, TXT, MX, CAA, atau gunakan nameserver sendiri.', 'Supports A, AAAA, apex CNAME for Vercel/Netlify/Pages, TXT, MX, CAA, or bring your own nameservers.')}</p>
          </div>
        </a>
        <a className="rs-trio-card" href="/dev/whois/">
          <span className="rs-alu"><IkonPerisai /></span>
          <div>
            <h3>{t('Privasi WHOIS & RDAP', 'WHOIS & RDAP Privacy')}</h3>
            <p>{t('Data pribadi pemilik tidak dipublikasikan dan terlindungi secara otomatis sejak hari pertama.', 'Personal registrant details stay private and redacted automatically from day one.')}</p>
          </div>
        </a>
        <a className="rs-trio-card" href="/skills.md">
          <span className="rs-alu"><IkonTerminal /></span>
          <div>
            <h3>{t('Siap untuk AI Agent & MCP', 'Built for AI Agents & MCP')}</h3>
            <p>{t('Cek nama domain, kelola DNS, dan hubungkan situs langsung dari Claude, Codex, Cursor, atau Antigravity.', 'Check domains, configure DNS records, and connect sites directly from Claude, Codex, Cursor, or Antigravity.')}</p>
          </div>
        </a>
      </div>
    </section>
  );
}
