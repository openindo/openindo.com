'use client';

import { useEffect, useRef, useState } from 'react';
import { Logo } from './Logo';
import TombolTema from './TombolTema';
import { TombolBahasa, useBahasa } from './BahasaProvider';
import { REPO, REPO_PUBLIC, utm } from '@/lib/site';

/** Sticky Floating Pill Navbar (geometry ala a-i.sh, warna OpenIndo). */
export default function SiteNav({ aktif }) {
  const { t } = useBahasa();
  return (
    <div className="nav-wrap">
      <nav className="top" aria-label={t('Navigasi utama', 'Main navigation')}>
        <div className="kiri-nav">
          <a className="merk" href="/" aria-label="OpenIndo"><Logo className="logo-svg" label="" /></a>
          <NavLinks aktif={aktif} />
        </div>
        <div className="kanan">
          {REPO_PUBLIC && <a className="btn btn-outline btn-sm" href={REPO} target="_blank" rel="noopener noreferrer">★ Star GitHub</a>}
          <TombolBahasa />
          <TombolTema />
        </div>
      </nav>
    </div>
  );
}

function NavCaret() {
  return (
    <svg className="nav-caret" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function NavLinks({ aktif }) {
  const { t } = useBahasa();
  const [buka, setBuka] = useState(null);
  const akar = useRef(null);
  const produkAktif = aktif === 'pack' || aktif === 'free' || aktif === 'premium';
  const komunitasAktif = aktif === 'wall' || aktif === 'os';

  useEffect(() => {
    function tutup(e) {
      if (e.type === 'keydown' && e.key !== 'Escape') return;
      if (e.type === 'mousedown' && akar.current?.contains(e.target)) return;
      setBuka(null);
    }
    document.addEventListener('mousedown', tutup);
    document.addEventListener('keydown', tutup);
    return () => {
      document.removeEventListener('mousedown', tutup);
      document.removeEventListener('keydown', tutup);
    };
  }, []);

  const produk = [
    { href: '/#starter-pack', id: 'pack', label: 'Starter Pack' },
    { href: '/free/', id: 'free', label: t('Katalog', 'Catalog') },
    { href: '/premium/', id: 'premium', label: 'Premium' },
  ];
  const komunitas = [
    { href: '/wall/', id: 'wall', label: t('Dinding', 'Wall') },
    { href: '/open-source/', id: 'os', label: 'Open Source' },
  ];

  return (
    <div className="nav-link" ref={akar}>
      <div className="nav-desk">
        <a href="/dev/" className="nav-dev-accent" aria-current={aktif === 'dev' ? 'page' : undefined}>.indo.dev</a>
        <a href="/explore/" aria-current={aktif === 'explore' ? 'page' : undefined}>Explore</a>
        <a href="/dashboard/" aria-current={aktif === 'dashboard' ? 'page' : undefined}>Dashboard</a>
        <div className="nav-drop">
          <button type="button" className={produkAktif ? 'is-aktif' : undefined} aria-expanded={buka === 'produk'} aria-haspopup="menu" onClick={() => setBuka((v) => (v === 'produk' ? null : 'produk'))}>
            {t('Produk', 'Products')}<NavCaret />
          </button>
          {buka === 'produk' && (
            <div className="nav-panel" role="menu">
              {produk.map((i) => (
                <a key={i.id} role="menuitem" href={i.href} aria-current={aktif === i.id ? 'page' : undefined} onClick={() => setBuka(null)}>{i.label}</a>
              ))}
            </div>
          )}
        </div>
        <div className="nav-drop">
          <button type="button" className={komunitasAktif ? 'is-aktif' : undefined} aria-expanded={buka === 'komunitas'} aria-haspopup="menu" onClick={() => setBuka((v) => (v === 'komunitas' ? null : 'komunitas'))}>
            {t('Komunitas', 'Community')}<NavCaret />
          </button>
          {buka === 'komunitas' && (
            <div className="nav-panel" role="menu">
              {komunitas.map((i) => (
                <a key={i.id} role="menuitem" href={i.href} aria-current={aktif === i.id ? 'page' : undefined} onClick={() => setBuka(null)}>{i.label}</a>
              ))}
            </div>
          )}
        </div>
      </div>
      <button type="button" className="nav-menu-btn" aria-expanded={buka === 'menu'} aria-controls="nav-menu-panel" onClick={() => setBuka((v) => (v === 'menu' ? null : 'menu'))}>
        {t('Menu', 'Menu')}
      </button>
      {buka === 'menu' && (
        <div className="nav-mobile" id="nav-menu-panel" role="menu">
          <a role="menuitem" href="/dev/" aria-current={aktif === 'dev' ? 'page' : undefined} onClick={() => setBuka(null)}>.indo.dev</a>
          <a role="menuitem" href="/explore/" aria-current={aktif === 'explore' ? 'page' : undefined} onClick={() => setBuka(null)}>Explore</a>
          <a role="menuitem" href="/dashboard/" aria-current={aktif === 'dashboard' ? 'page' : undefined} onClick={() => setBuka(null)}>Dashboard</a>
          {produk.map((i) => (
            <a key={i.id} role="menuitem" href={i.href} aria-current={aktif === i.id ? 'page' : undefined} onClick={() => setBuka(null)}>{i.label}</a>
          ))}
          {komunitas.map((i) => (
            <a key={i.id} role="menuitem" href={i.href} aria-current={aktif === i.id ? 'page' : undefined} onClick={() => setBuka(null)}>{i.label}</a>
          ))}
          {REPO_PUBLIC && <a role="menuitem" href={REPO} target="_blank" rel="noopener noreferrer" onClick={() => setBuka(null)}>★ Star GitHub</a>}
          <div className="nav-mobile-alat">
            <TombolBahasa />
            <TombolTema />
          </div>
        </div>
      )}
    </div>
  );
}

export function SiteFooter() {
  const { t } = useBahasa();
  return (
    <>
      <footer className="bs-footer">
        <div className="bs-foot-grid">
          <div>
            <a className="merk" href="/" aria-label="OpenIndo"><Logo className="logo-svg" label="" /></a>
            <p className="bs-foot-brand-desc">
              {t(
                'Ekstensi domain .indo.dev, Starter Pack perk lokal, katalog sumber daya, dan komunitas terbuka untuk developer di Indonesia.',
                'The .indo.dev developer domain, Starter Pack local perks, free-tier directory, and open community for builders in Indonesia.'
              )}
            </p>
          </div>
          <div className="bs-foot-cols">
            <div className="bs-foot-col">
              <h4>Platform</h4>
              <a href="/dev/">{t('Ekstensi .indo.dev', '.indo.dev Extension')}</a>
              <a href="/explore/">{t('Explore Domain & Top Builders', 'Explore Domains & Top Builders')}</a>
              <a href="/dashboard/">Dashboard</a>
              <a href="/#starter-pack">Starter Pack Vol. 3</a>
              <a href="/free/">{t('Katalog Free Tier', 'Free Tier Catalog')}</a>
              <a href="/wall/">{t('Dinding Developer', 'Developer Wall')}</a>
              <a href="/open-source/">Open Source ID</a>
              <a href="/premium/">{t('Domain Premium', 'Premium Domains')}</a>
            </div>
            <div className="bs-foot-col">
              <h4>{t('Sumber Daya & Legal', 'Resources & Legal')}</h4>
              <a href="/dev/whois/">WHOIS &amp; RDAP</a>
              <a href="/dev/policies/">{t('Kebijakan, AUP & Disclaimer', 'Policies, AUP & Disclaimer')}</a>
              <a href="/dev/report/">{t('Lapor Penyalahgunaan (< 6 jam)', 'Report Abuse (< 6h SLA)')}</a>
              <a href="https://github.com/openindo/openindo.com/tree/main/policies" target="_blank" rel="noopener noreferrer">{t('Dokumen Legal di GitHub', 'Legal Docs on GitHub')}</a>
              <a href="/llms.txt">llms.txt</a>
              <a href="/skills.md">skills.md</a>
              <a href="https://registry.openindo.com/openapi.json" target="_blank" rel="noopener">OpenAPI 3.1</a>
            </div>
            <div className="bs-foot-col">
              <h4>{t('Ekosistem', 'Ecosystem')}</h4>
              <a href={utm('https://indo.domains/')} target="_blank" rel="noopener">indo.domains</a>
              <a href="https://tanpacoding.com/?utm_source=openindo&utm_medium=footer&utm_campaign=openindo_2027" target="_blank" rel="noopener noreferrer">tanpacoding.com</a>
              <a href="/card/">{t('Kartu Anggota', 'Member Card')}</a>
              {REPO_PUBLIC && <a href={REPO} target="_blank" rel="noopener noreferrer">GitHub OpenIndo</a>}
              <a href="https://www.threads.com/search?q=indo.domains&serp_type=default" target="_blank" rel="noopener noreferrer">Threads &ldquo;indo.domains&rdquo;</a>
              <a href={utm('https://indo.domains/terms/')} target="_blank" rel="noopener">{t('Ketentuan', 'Terms')}</a>
              <a href={utm('https://indo.domains/privacy/')} target="_blank" rel="noopener">{t('Privasi', 'Privacy')}</a>
            </div>
          </div>
        </div>
        <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid var(--border)', fontSize: 12, lineHeight: 1.65, color: 'var(--muted-fg)' }}>
          <p style={{ margin: 0 }}>
            <strong>{t('Penafian Hukum & Anti-Penyalahgunaan:', 'Legal Disclaimer & Anti-Abuse:')}</strong>{' '}
            {t(
              'OpenIndo dan indo.domains bertindak semata-mata sebagai penyedia infrastruktur pencatatan & resolusi DNS teknis yang netral. Setiap pemilik subdomain .indo.dev bertanggung jawab penuh secara hukum (perdata & pidana) atas seluruh konten dan aktivitasnya. Penggunaan untuk penipuan/phishing, judi online (judol), SARA/ujaran kebencian, malware, atau konten ilegal dilarang keras dan ditindak serverHold segera (< 6 jam SLA). Jejak pendaftaran terdata dalam log audit untuk kerja sama penegakan hukum yang sah (UU ITE, Permenkominfo 5/2020, UU PDP). ',
              'OpenIndo and indo.domains act solely as neutral technical DNS naming intermediaries. Each .indo.dev registrant bears full civil and criminal liability for all content and activities under their subdomain. Fraud/phishing, online gambling, hate speech, malware, and illegal content are strictly prohibited and subject to immediate serverHold (< 6h SLA). Registration audit logs are retained for lawful authority cooperation. '
            )}
            <a href="/dev/policies/" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{t('Kebijakan Lengkap', 'Full Policies')}</a>
            {' · '}
            <a href="https://github.com/openindo/openindo.com/tree/main/policies" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{t('Repo Legal GitHub', 'GitHub Legal Docs')}</a>
            {' · '}
            <a href="/dev/report/" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{t('Lapor Abuse', 'Report Abuse')}</a>
          </p>
        </div>
        <div className="bs-foot-bottom">
          <span>
            {t('OpenIndo · Ekstensi .indo.dev terhubung dengan ', 'OpenIndo · .indo.dev connected with ')}
            <a href={utm('https://indo.domains/')} target="_blank" rel="noopener">indo.domains</a>
          </span>
          <span>{t('Dibangun terbuka untuk pembuat di Indonesia', 'Built openly for builders in Indonesia')}</span>
        </div>
      </footer>
      <div className="foot-wordmark-stage" aria-hidden="true">
        <Logo className="foot-logo-big" label="" />
      </div>
    </>
  );
}
