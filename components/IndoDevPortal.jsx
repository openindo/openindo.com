'use client';

import { useEffect, useState } from 'react';
import { IkonPanah } from './Ikon';
import { AnycastGlobe, OpenIndoEmblem } from './OpenIndoCanvases';
import OpenIndoAgentCard from './OpenIndoAgentCard';
import IndoDevShowcase from './IndoDevShowcase';
import TanpacodingEcosystemCard from './TanpacodingEcosystemCard';
import { GitHubStarBar, GitHubStarModal, fetchGitHubStarStatus } from './GitHubStarGate';
import { useBahasa } from './BahasaProvider';
import { DomainResult, useDomainClaim } from './IndoDevSearch';
import { displayPrice, domainLabel } from '@/lib/indo-dev.mjs';
import './indodev.css';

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
  const [user, setUser] = useState(null);
  const [dnsTarget, setDnsTarget] = useState(null);
  const [badgeCopied, setBadgeCopied] = useState(false);
  const [ghStatus, setGhStatus] = useState(null);
  const [claimVia, setClaimVia] = useState('openindo');
  const { input, setInput, check, loading, result, err, claiming, approval, gateProps } = useDomainClaim({
    user, ghStatus, setGhStatus, via: claimVia, medium: 'indo_dev',
  });
  const handoffDns = dnsTarget && (!dnsTarget.label || dnsTarget.label === domainLabel(input)) ? dnsTarget : null;
  const [tiers, setTiers] = useState([
    { key: 'std', labelId: '5 karakter atau lebih', labelEn: '5 characters or more', contoh: 'proyekku.indo.dev', reg: 0, ren: null },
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
      const qType = (qs.get('type') || '').trim().toUpperCase();
      const qName = (qs.get('name') || '@').trim();
      const qVal = (qs.get('value') || '').trim();
      if (qType && qVal) {
        setDnsTarget({ label: domainLabel(d), type: qType, name: qName || '@', value: qVal });
      }
      // Returning from sign-in restores the lookup, never the user's consent.
      if (d) check(d);
    } catch {}
  }, []);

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
        {...gateProps}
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
          <form className="hero-search-surface" onSubmit={(e) => { e.preventDefault(); check(input); }}>
            <span className="hero-search-icon"><IkonCari /></span>
            <input
              className="hero-search-input"
              type="text"
              value={input}
              disabled={approval.disabled}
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
            <button type="submit" className="btn btn-primary hero-search-btn" disabled={approval.disabled || loading || !input.trim()}>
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
                  disabled={approval.disabled}
                  onClick={() => check(c)}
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

          {handoffDns && !result?.claimed && (
            <div className="dev-alert ok" style={{ marginTop: 10 }}>
              {t('Target DNS dari tautan handoff siap dipasang setelah klaim:', 'DNS target from handoff link ready after claim:')}{' '}
              <code className="mono">{handoffDns.type} {handoffDns.name} → {handoffDns.value}</code>
            </div>
          )}

          {result && !result.claimed && (
            <DomainResult result={result} approval={approval}>
              <button type="button" className="btn btn-primary btn-sm" disabled={!approval.canSubmit} onClick={approval.onClaim}>
                {claiming
                  ? t('Mendaftarkan...', 'Registering...')
                  : Number(result.price_create_idr) > 0
                    ? t('Checkout di indo.domains', 'Checkout on indo.domains')
                    : !user || !ghStatus?.connected
                      ? t('Login GitHub & Klaim Gratis →', 'Sign in with GitHub & claim →')
                      : !ghStatus?.starred
                        ? t('⭐ Star & Klaim Gratis →', '⭐ Star & claim free →')
                        : t('Klaim Gratis →', 'Claim free →')}
              </button>
            </DomainResult>
          )}

          {result?.claimed && (
            <div className="dev-alert ok" role="status">
              <div>{t(`${result.domain} berhasil terdaftar ke akun kamu dan siap diatur DNS-nya di indo.domains.`, `${result.domain} is registered. You can now configure DNS.`)}</div>
              <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <a
                  className="btn btn-primary btn-sm"
                  href={(() => {
                    const p = new URLSearchParams({ domain: result.domain });
                    if (handoffDns) {
                      p.set('type', handoffDns.type);
                      p.set('name', handoffDns.name);
                      p.set('value', handoffDns.value);
                    }
                    return `/dashboard/?${p.toString()}`;
                  })()}
                >
                  {handoffDns ? t(`Pasang ${handoffDns.type} di Dashboard`, `Set up ${handoffDns.type} in Dashboard`) : t('Kelola DNS di Dashboard', 'Manage DNS in Dashboard')}
                </a>
                <a className="btn btn-outline btn-sm" href={`https://app.indo.domains/domains/manage/?name=${encodeURIComponent(result.domain)}`}>
                  {t('Buka di indo.domains', 'Open indo.domains')}
                </a>
                <a className="btn btn-outline btn-sm" href={`/dev/whois/?d=${encodeURIComponent(result.domain)}`}>
                  {t('Cek WHOIS & RDAP', 'Check WHOIS & RDAP')}
                </a>
                <a
                  className="btn btn-outline btn-sm"
                  href="https://github.com/openindo/openindo.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('★ Star di GitHub', '★ Star on GitHub')}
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
                  href={`https://x.com/intent/tweet?text=${encodeURIComponent(`Baru klaim ${result.domain} gratis di OpenIndo (open-source developer registry Indonesia). Cek: https://${result.domain}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('Bagikan ke X', 'Share on X')}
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
                  {badgeCopied ? t('Badge tersalin', 'Badge copied') : t('Salin Badge README', 'Copy README badge')}
                </button>
              </div>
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
                        <td>{ket ? ket : displayPrice(row.reg, isEn)}</td>
                        <td>{ket ? '–' : displayPrice(row.ren, isEn)}</td>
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
