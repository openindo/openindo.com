'use client';

import { useEffect, useState } from 'react';
import { IkonPanah } from './Ikon';
import { AnycastGlobe, OpenIndoEmblem } from './OpenIndoCanvases';
import OpenIndoAgentCard from './OpenIndoAgentCard';
import IndoDevShowcase from './IndoDevShowcase';
import TanpacodingEcosystemCard from './TanpacodingEcosystemCard';
import { GitHubStarBar, GitHubStarModal, fetchGitHubStarStatus } from './GitHubStarGate';
import { useBahasa } from './BahasaProvider';
import { navigasiUtm } from '@/lib/site';
import './indodev.css';

const REGISTRY_API = 'https://registry.openindo.com';
const CHIPS = ['proyek', 'studio', 'karya', 'warung', 'pelita'];

const FAQ_ID = [
  [
    'Bagaimana cara klaim .indo.dev gratis?',
    'Cukup masuk dengan Google, sambungkan GitHub, lalu beri ⭐ Star di repo github.com/openindo/openindo.com. Status Star dicek langsung secara real-time, lalu kamu bisa klaim unlimited domain .indo.dev (5+ huruf) gratis tahun pertama ke akun OpenIndo dan indo.domains kamu.',
  ],
  [
    'Apa bedanya openindo.com dan tanpacoding.com?',
    'Dua situs ini satu ekosistem, tapi tugasnya berbeda biar kamu tidak bingung: klaim & kelola DNS .indo.dev tetap di sini (openindo.com/dev/), sedangkan tanpacoding.com adalah pendamping untuk bikin profil AI Coding Wrapped + Pixel Pet yang bisa langsung nyambung klaim <username>.indo.dev dalam 1 klik.',
  ],
  [
    'Apakah .indo.dev adalah TLD resmi ICANN?',
    'Bukan. nama.indo.dev adalah ekstensi developer di bawah domain indo.dev dengan RDAP publik dan kebijakan tertulis, terhubung langsung dengan akun indo.domains.',
  ],
  [
    'Di mana domain .indo.dev dikelola setelah terdaftar?',
    'Seluruh pendaftaran, saldo, invoice, manajemen DNS (A, AAAA, CNAME, TXT, MX, CAA) dengan 9 preset 1-klik, Custom Nameserver, serta API/MCP dikelola melalui dashboard OpenIndo dan indo.domains (akun yang sama).',
  ],
  [
    'Apakah bisa memakai nameserver sendiri (Custom NS)?',
    'Bisa. Kamu dapat memakai DNS bawaan OpenIndo lengkap dengan apex CNAME untuk Vercel/Netlify/Pages, atau mendelegasikan 2 sampai 6 nameserver eksternal sendiri. Sebelum DNS dipasang, domain otomatis menampilkan halaman parkir HTTPS pixel.',
  ],
  [
    'Apakah data pribadi saya tampil di WHOIS atau RDAP?',
    'Tidak. Data pribadi pemilik tidak dipublikasikan dan diredaksi otomatis sesuai standar privasi WHOIS/RDAP.',
  ],
];

const FAQ_EN = [
  [
    'How do I claim a free .indo.dev domain?',
    'Sign in with Google, connect GitHub, and ⭐ Star github.com/openindo/openindo.com. Your star is verified live via GitHub API, unlocking unlimited free first-year 5+ character .indo.dev domains on your unified OpenIndo and indo.domains account.',
  ],
  [
    'How do openindo.com and tanpacoding.com relate?',
    'They are two companion sites in one ecosystem: claiming and managing .indo.dev DNS always happens here (openindo.com/dev/), while tanpacoding.com lets you generate your AI Coding Wrapped profile and Pixel Pet with a 1-click handoff back here.',
  ],
  [
    'Is .indo.dev an ICANN top-level domain?',
    'No. name.indo.dev is a developer domain extension under indo.dev with public WHOIS/RDAP and written policies, synced directly with your indo.domains account.',
  ],
  [
    'Where do I manage my .indo.dev domains?',
    'Registrations, 9 one-click DNS presets (A, AAAA, CNAME, TXT, MX, CAA), Custom Nameservers, billing, and API/MCP access all work across OpenIndo Dashboard and indo.domains using the same account.',
  ],
  [
    'Can I use my own Custom Nameservers?',
    'Yes. Use OpenIndo built-in DNS with apex CNAME support for Vercel/Netlify/Pages, or delegate 2 to 6 external nameservers anytime. Until you point DNS, your domain automatically serves an HTTPS pixel parked page.',
  ],
  [
    'Are my personal details exposed in WHOIS or RDAP?',
    'No. Personal registrant data is kept private and automatically redacted in public WHOIS and RDAP responses.',
  ],
];

const rp = (n) => (Number(n) === 0 ? 'Gratis' : 'Rp ' + Number(n).toLocaleString('id-ID'));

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

export default function IndoDevPortal() {
  const { isEn, t } = useBahasa();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const [user, setUser] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [aupOk, setAupOk] = useState(false);
  const [claimMsg, setClaimMsg] = useState(null);
  const [handoffDns, setHandoffDns] = useState(null);
  const [badgeCopied, setBadgeCopied] = useState(false);
  const [starGateOpen, setStarGateOpen] = useState(false);
  const [ghStatus, setGhStatus] = useState(null);
  const [autoStartPending, setAutoStartPending] = useState(false);
  const [claimVia, setClaimVia] = useState('openindo');
  const [tiers, setTiers] = useState([
    { key: 'std', labelId: '5 karakter atau lebih', labelEn: '5 characters or more', contoh: 'proyekku.indo.dev', reg: 0, ren: 0 },
    { key: 'short', labelId: '1 sampai 4 karakter', labelEn: '1 to 4 characters', contoh: 'app.indo.dev', reg: null, ren: null, ketId: 'Dicadangkan / minimal 5 karakter', ketEn: 'Reserved / min. 5 characters' },
  ]);

  useEffect(() => {
    fetch('/api/openindo/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          setUser(d.user);
          fetchGitHubStarStatus(false).then((st) => { if (st) setGhStatus(st); });
        }
      })
      .catch(() => {});

    fetch('/api/domains/pricing', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const p = (d?.pricing || []).find((x) => x.tld === 'indo.dev');
        if (!p) return;
        const rows = [
          { key: 'std', labelId: '5 karakter atau lebih', labelEn: '5 characters or more', contoh: 'proyekku.indo.dev', reg: p.register_idr, ren: p.renew_idr },
          { key: 'short', labelId: '1 sampai 4 karakter', labelEn: '1 to 4 characters', contoh: 'app.indo.dev', reg: null, ren: null, ketId: 'Dicadangkan / minimal 5 karakter', ketEn: 'Reserved / min. 5 characters' },
        ];
        setTiers(rows);
      })
      .catch(() => {});

    try {
      const qs = new URLSearchParams(window.location.search);
      const d = (qs.get('claim') || qs.get('d') || qs.get('q') || '').trim();
      const autoStart = qs.get('autostart') === '1';
      const qType = (qs.get('type') || '').trim().toUpperCase();
      const qName = (qs.get('name') || '@').trim();
      const qVal = (qs.get('value') || '').trim();
      if (qType && qVal) {
        setHandoffDns({ type: qType, name: qName || '@', value: qVal });
      }
      if (autoStart) setAutoStartPending(true);
      if (d) {
        const clean = d.toLowerCase().replace(/\.indo\.dev$/, '');
        setInput(clean);
        cekNama(clean);
      }
    } catch {}
  }, []);

  async function cekNama(rawVal) {
    const clean = String(rawVal ?? input).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/\.indo\.dev$/, '');
    if (!clean) return;
    setLoading(true);
    setErr('');
    setClaimMsg(null);
    try {
      const r = await fetch(`${REGISTRY_API}/api/check?name=${encodeURIComponent(clean + '.indo.dev')}`, { cache: 'no-store' });
      const d = await r.json();
      if (!r.ok || !d.ok) {
        setResult(null);
        setErr(d.error || 'Format nama tidak sah. Pakai huruf kecil, angka, dan tanda hubung.');
      } else {
        setResult(d);
      }
    } catch {
      setErr('Layanan pengecekan sedang tidak terjangkau. Coba beberapa saat lagi.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    try {
      const qs = new URLSearchParams(window.location.search);
      const utmSrc = String(qs.get('utm_source') || '').toLowerCase();
      if (utmSrc.includes('tanpacoding')) {
        setClaimVia('tanpacoding');
        sessionStorage.setItem('oi_claim_via', 'tanpacoding');
      } else if (utmSrc.includes('indodomains') || utmSrc.includes('indo.domains')) {
        setClaimVia('indodomains');
        sessionStorage.setItem('oi_claim_via', 'indodomains');
      } else {
        const saved = sessionStorage.getItem('oi_claim_via');
        if (saved === 'tanpacoding' || saved === 'indodomains') setClaimVia(saved);
      }
    } catch {}
  }, []);

  // Auto-resume setelah balik dari OAuth GitHub (?claim=<slug>&autostart=1)
  useEffect(() => {
    if (!autoStartPending || !result?.available || Number(result.price_create_idr) > 0) return;
    if (!user || !ghStatus) return;
    setAutoStartPending(false);
    if (ghStatus.connected && ghStatus.starred) {
      daftarLangsung(true);
    } else {
      setStarGateOpen(true);
    }
  }, [autoStartPending, result, user, ghStatus]);

  async function daftarLangsung(skipGate = false) {
    if (!result?.domain) return;
    if (!aupOk && !skipGate) {
      setClaimMsg({ ok: false, text: 'Centang persetujuan Kebijakan Penggunaan (AUP) & Penafian Hukum terlebih dahulu sebelum mengklaim domain.' });
      return;
    }
    if (Number(result.price_create_idr) > 0) {
      navigasiUtm(`https://app.indo.domains/search/?q=${encodeURIComponent(result.domain)}`, { medium: 'indo_dev', content: 'indo-domains' });
      return;
    }
    if (!skipGate && (!user || !ghStatus?.connected || !ghStatus?.starred)) {
      setStarGateOpen(true);
      return;
    }
    setClaiming(true);
    setClaimMsg(null);
    try {
      const r = await fetch('/api/domains/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain_name: result.domain, duration_years: 1, via: claimVia, aup_accepted: true, aup_version: '1.1' }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (d.error === 'wajib_github' || d.error === 'wajib_star_github') {
          if (d.error === 'wajib_star_github' && d.github_login) {
            setGhStatus({ connected: true, login: d.github_login, starred: false });
          } else if (d.error === 'wajib_github') {
            setGhStatus({ connected: false, login: null, starred: false });
          }
          setStarGateOpen(true);
          return;
        }
        setClaimMsg({ ok: false, text: d.message || d.error || 'Pendaftaran belum bisa diproses.' });
      } else {
        setClaimMsg({
          ok: true,
          domain: result.domain,
          text: `${result.domain} berhasil terdaftar ke akun kamu dan siap diatur DNS-nya di indo.domains.`,
        });
        setResult((prev) => (prev ? { ...prev, available: false, status: 'active' } : prev));
      }
    } catch {
      setClaimMsg({ ok: false, text: 'Koneksi terputus saat mendaftarkan domain. Coba lagi.' });
    } finally {
      setClaiming(false);
    }
  }

  return (
    <div className="dev-wrap">
      <div className="dev-subnav">
        <a href="/dev/" aria-current="page">{t('Ekstensi .indo.dev', '.indo.dev Extension')}</a>
        <a href="/dev/whois/">WHOIS &amp; RDAP</a>
        <a href="/dev/policies/">{t('Kebijakan', 'Policies')}</a>
        <a href="/dev/report/">{t('Lapor Penyalahgunaan', 'Report Abuse')}</a>
      </div>

      <GitHubStarBar githubStatus={ghStatus} />

      <GitHubStarModal
        open={starGateOpen}
        domain={result?.domain || ''}
        user={user}
        githubStatus={ghStatus}
        nextPath={(() => {
          const p = new URLSearchParams();
          if (result?.label) p.set('claim', result.label);
          if (handoffDns) {
            p.set('type', handoffDns.type);
            p.set('name', handoffDns.name);
            p.set('value', handoffDns.value);
          }
          const qs = p.toString();
          return qs ? `/dev/?${qs}` : '/dev/';
        })()}
        onStatusChange={(st) => setGhStatus(st)}
        onClose={() => setStarGateOpen(false)}
        onProceed={() => {
          setStarGateOpen(false);
          daftarLangsung(true);
        }}
      />

      <section className="rs-hero" style={{ paddingTop: 10 }}>
        <div>
          <div className="dev-powered-row">
            <span className="dev-powered-mark">
              <span className="dev-powered-dot">.</span>indo<span className="dev-powered-tld">.dev</span>
            </span>
            <span className="dev-powered-sep" aria-hidden="true">/</span>
            <a className="dev-powered-by" href="https://openindo.com" aria-label="powered by openindo.com">
              <span>powered by</span>
              <img className="dev-powered-logo-dark" src="/aset/openindo-logo-putih.svg" alt="OpenIndo" height={18} />
              <img className="dev-powered-logo-light" src="/aset/openindo-logo-hitam.svg" alt="OpenIndo" height={18} />
            </a>
          </div>
          <h1>
            <span className="lp-pre">{t('Ekstensi developer Indonesia', 'Indonesian developer extension')}</span>
            <span className="lp-main">
              {isEn ? (
                <>Your <span className="lp-accent">.indo.dev</span> name for projects &amp; AI agents.</>
              ) : (
                <>Nama <span className="lp-accent">.indo.dev</span> untuk proyek &amp; agen AI-mu.</>
              )}
            </span>
          </h1>
          <p className="rs-lede">
            {t(
              'DNS bawaan penuh, Custom Nameserver, privasi WHOIS otomatis, serta integrasi native REST API dan MCP.',
              'Built-in DNS, Custom Nameservers, automatic WHOIS privacy, plus native REST API and MCP integration.'
            )}
          </p>
        </div>

        <div className="rs-hero-art">
          <div className="rs-hero-glow" aria-hidden="true" />
          <OpenIndoEmblem pillLabel=".indo.dev  ·  OpenIndo" />
        </div>

        <div className="hero-search-dock">
          <form className="hero-search-surface" onSubmit={(e) => { e.preventDefault(); cekNama(input); }}>
            <span className="hero-search-icon"><IkonCari /></span>
            <input
              className="hero-search-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('namaproyek', 'yourproject')}
              aria-label={t('Nama domain .indo.dev', '.indo.dev domain name')}
              autoComplete="off"
              spellCheck={false}
            />
            <span className="hero-search-ext">
              <span className="hero-ext-prod">.indo.dev</span>
              <span className="hero-ext-pill">{t('Gratis 5+ huruf', 'Free 5+ chars')}</span>
            </span>
            <button type="submit" className="btn btn-primary hero-search-btn" disabled={loading || !input.trim()}>
              {loading ? t('Memeriksa...', 'Checking...') : t('Cek ketersediaan', 'Check availability')}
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
                  onClick={() => { setInput(c); cekNama(c); }}
                >
                  {c}<span className="hero-chip-ext">.indo.dev</span>
                </button>
              ))}
            </div>
            <div className="hero-rail-links">
              <a href="/dev/whois/">WHOIS &amp; RDAP</a>
              <a href="/dev/policies/">{t('Kebijakan', 'Policies')}</a>
              <a href="https://github.com/openindo/openindo.com" target="_blank" rel="noopener noreferrer">GitHub OSS</a>
              <a href="/#starter-pack">Starter Pack</a>
            </div>
          </div>

          {err && <div className="dev-alert bad" style={{ marginTop: 10 }}>{err}</div>}

          {handoffDns && !claimMsg && (
            <div className="dev-alert ok" style={{ marginTop: 10 }}>
              {t('Target DNS dari tautan handoff siap dipasang setelah klaim:', 'DNS target from handoff link ready after claim:')}{' '}
              <code className="mono">{handoffDns.type} {handoffDns.name} → {handoffDns.value}</code>
            </div>
          )}

          {result && (
            <div className={`hero-dock-result ${result.available ? 'ok' : 'bad'}`}>
              <div>
                <p className="dev-res-domain">
                  {result.domain}
                  <span className={`dev-res-badge ${result.available ? 'ok' : (result.status === 'active' ? 'bad' : 'warn')}`}>
                    {result.available ? 'Tersedia' : result.status === 'active' ? 'Terdaftar' : result.status === 'reserved' ? 'Dicadangkan' : 'Dibatasi'}
                  </span>
                </p>
                <p className="dev-res-meta">
                  {result.available
                    ? `${rp(result.price_create_idr)} / tahun pertama · Perpanjangan ${rp(result.price_renew_idr)}/tahun`
                    : result.notes}
                </p>
              </div>
              <div className="dev-res-actions">
                {result.available ? (
                  <button type="button" className="btn btn-primary btn-sm" disabled={claiming || !aupOk} onClick={() => daftarLangsung(false)}>
                    {claiming
                      ? 'Mendaftarkan...'
                      : Number(result.price_create_idr) > 0
                        ? 'Checkout di indo.domains'
                        : !user || !ghStatus?.connected
                          ? 'Login GitHub & Klaim Gratis →'
                          : !ghStatus?.starred
                            ? '⭐ Star & Klaim Gratis →'
                            : 'Klaim Gratis →'}
                  </button>
                ) : (
                  <a className="btn btn-outline btn-sm" href={`/dev/whois/?d=${encodeURIComponent(result.domain)}`}>
                    Lihat WHOIS &amp; RDAP
                  </a>
                )}
              </div>
              {result.available && (
                <label
                  style={{
                    gridColumn: '1 / -1',
                    width: '100%',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    marginTop: 10,
                    paddingTop: 10,
                    borderTop: '1px solid var(--border)',
                    fontSize: 12,
                    lineHeight: 1.5,
                    color: 'var(--muted-fg)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={aupOk}
                    onChange={(e) => setAupOk(e.target.checked)}
                    style={{ marginTop: 3, accentColor: '#ef3340', flex: 'none' }}
                  />
                  <span>
                    Saya menyetujui{' '}
                    <a href="/dev/policies/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                      Kebijakan Penggunaan (AUP) &amp; Penafian Hukum OpenIndo
                    </a>
                    , memahami larangan penipuan/phishing, judi online (judol), SARA, malware &amp; konten ilegal (<code>serverHold</code> segera), serta <strong>bertanggung jawab penuh secara hukum</strong> atas domain ini (pendaftaran terdata dalam log audit).
                  </span>
                </label>
              )}
            </div>
          )}

          {claimMsg && (
            <div className={`dev-alert ${claimMsg.ok ? 'ok' : 'bad'}`} style={{ marginTop: 10 }}>
              <div>{claimMsg.text}</div>
              {claimMsg.ok && claimMsg.domain && (
                <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <a
                    className="btn btn-primary btn-sm"
                    href={(() => {
                      const p = new URLSearchParams({ domain: claimMsg.domain });
                      if (handoffDns) {
                        p.set('type', handoffDns.type);
                        p.set('name', handoffDns.name);
                        p.set('value', handoffDns.value);
                      }
                      return `/dashboard/?${p.toString()}`;
                    })()}
                  >
                    {handoffDns ? `Pasang ${handoffDns.type} di Dashboard` : 'Kelola DNS di Dashboard'}
                  </a>
                  <a className="btn btn-outline btn-sm" href={`https://app.indo.domains/domains/manage/?name=${encodeURIComponent(claimMsg.domain)}`}>
                    Buka di indo.domains
                  </a>
                  <a className="btn btn-outline btn-sm" href={`/dev/whois/?d=${encodeURIComponent(claimMsg.domain)}`}>
                    Cek WHOIS &amp; RDAP
                  </a>
                  <a
                    className="btn btn-outline btn-sm"
                    href="https://github.com/openindo/openindo.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ★ Star di GitHub
                  </a>
                  <a
                    className="btn btn-outline btn-sm"
                    href={ghStatus?.login
                      ? `https://tanpacoding.com/@${encodeURIComponent(ghStatus.login)}?utm_source=openindo&utm_medium=post_claim&utm_campaign=openindo_2027`
                      : 'https://tanpacoding.com/?utm_source=openindo&utm_medium=post_claim&utm_campaign=openindo_2027'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    AI Coding Wrapped 2026 ↗
                  </a>
                  <a
                    className="btn btn-outline btn-sm"
                    href={`https://x.com/intent/tweet?text=${encodeURIComponent(`Baru klaim ${claimMsg.domain} gratis di OpenIndo (open-source developer registry Indonesia). Cek: https://${claimMsg.domain}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Bagikan ke X
                  </a>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      const md = `[![Live on .indo.dev](https://img.shields.io/badge/live-.indo.dev-ef3340?style=flat-square)](https://github.com/openindo/openindo.com)`;
                      navigator.clipboard?.writeText(md).then(() => {
                        setBadgeCopied(true);
                        setTimeout(() => setBadgeCopied(false), 1800);
                      }).catch(() => {});
                    }}
                  >
                    {badgeCopied ? 'Badge tersalin' : 'Salin Badge README'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="rs-trio">
          <div className="rs-trio-card">
            <span className="rs-alu"><IkonGlobe /></span>
            <div>
              <h3>{t('9 Preset DNS 1-Klik & Parkir Pixel', '9 One-Click DNS Presets & Pixel Park')}</h3>
              <p>{t('A, AAAA, apex CNAME (Vercel, CF Pages, GitHub Pages, Netlify, Railway, Fly.io), TXT/MX/CAA, plus halaman parkir HTTPS pixel otomatis.', 'A, AAAA, apex CNAME (Vercel, CF Pages, GitHub Pages, Netlify, Railway, Fly.io), TXT/MX/CAA, plus automatic HTTPS pixel parked pages.')}</p>
            </div>
          </div>
          <div className="rs-trio-card">
            <span className="rs-alu"><IkonPerisai /></span>
            <div>
              <h3>{t('Custom Nameserver', 'Custom Nameservers')}</h3>
              <p>{t('Pasang 2 sampai 6 nameserver eksternal sendiri kapan saja, atau kembali ke DNS bawaan OpenIndo tanpa ribet.', 'Attach 2 to 6 external nameservers anytime, or switch back to OpenIndo built-in DNS effortlessly.')}</p>
            </div>
          </div>
          <div className="rs-trio-card">
            <span className="rs-alu"><IkonTerminal /></span>
            <div>
              <h3>{t('Privasi WHOIS & RDAP', 'WHOIS & RDAP Privacy')}</h3>
              <p>{t('Data pribadi pemilik tidak dipublikasikan dan terlindungi secara otomatis sejak hari pertama.', 'Personal registrant details stay private and redacted automatically from day one.')}</p>
            </div>
          </div>
        </div>
      </section>

      <OpenIndoAgentCard />

      <IndoDevShowcase />

      <TanpacodingEcosystemCard source="dev" githubLogin={ghStatus?.login || ''} />

      <section className="dev-section">
        <h2>{t('Infrastruktur & harga transparan', 'Transparent pricing & infrastructure')}</h2>
        <p className="dev-sec-sub">{t('Terhubung langsung dengan akun indo.domains. Tidak ada lonjakan harga mendadak saat perpanjangan.', 'Connected directly with your indo.domains account. Clear pricing with no surprise renewal spikes.')}</p>

        <div className="rs-bento">
          <div className="rs-card rs-span-2">
            <div className="rs-well">
              <AnycastGlobe />
            </div>
            <div>
              <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{t('Resolusi Global Cepat', 'Fast Global Resolution')}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted-fg)', lineHeight: 1.55 }}>
                {t(
                  'Perubahan DNS .indo.dev langsung aktif secara global lengkap dengan endpoint WHOIS/RDAP publik di ',
                  '.indo.dev DNS updates go live quickly worldwide, complete with public WHOIS/RDAP lookups at '
                )}
                <span className="mono">whois.indo.dev</span> {t('dan', 'and')} <span className="mono">rdap.indo.dev</span>.
              </p>
            </div>
          </div>

          <div className="rs-card rs-span-4">
            <div className="dev-table-wrap" style={{ boxShadow: 'none', border: '1px solid var(--line)' }}>
              <table className="dev-table">
                <thead>
                  <tr>
                    <th>{t('Kategori Nama', 'Name Tier')}</th>
                    <th>{t('Contoh', 'Example')}</th>
                    <th>{t('Daftar (1 tahun)', 'Register (1 yr)')}</th>
                    <th>{t('Perpanjangan / tahun', 'Renewal / yr')}</th>
                  </tr>
                </thead>
                <tbody>
                  {tiers.map((row) => {
                    const ket = isEn ? row.ketEn : row.ketId;
                    return (
                      <tr key={row.key}>
                        <td><strong>{isEn ? row.labelEn : row.labelId}</strong></td>
                        <td className="mono">{row.contoh}</td>
                        <td>{ket ? ket : (Number(row.reg) === 0 ? t('Gratis', 'Free') : rp(row.reg))}</td>
                        <td>{ket ? '–' : (Number(row.ren) === 0 ? t('Gratis', 'Free') : rp(row.ren))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="faq">
        <h2>{t('Tanya jawab .indo.dev', '.indo.dev FAQ')}</h2>
        {(isEn ? FAQ_EN : FAQ_ID).map(([q, a]) => (
          <details key={q}>
            <summary>{q}<IkonPanah /></summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
