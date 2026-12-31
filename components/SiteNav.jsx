'use client';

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

export function NavLinks({ aktif }) {
  const { t } = useBahasa();
  return (
    <div className="nav-link">
      <a href="/dev/" className="nav-dev-accent" aria-current={aktif === 'dev' ? 'page' : undefined}>.indo.dev</a>
      <a href="/explore/" aria-current={aktif === 'explore' ? 'page' : undefined}>Explore</a>
      <a href="/dashboard/" aria-current={aktif === 'dashboard' ? 'page' : undefined}>Dashboard</a>
      <a href="/#starter-pack" aria-current={aktif === 'pack' ? 'page' : undefined}>Starter Pack</a>
      <a href="/free/" aria-current={aktif === 'free' ? 'page' : undefined}>{t('Katalog', 'Catalog')}</a>
      <a href="/wall/" aria-current={aktif === 'wall' ? 'page' : undefined}>{t('Dinding', 'Wall')}</a>
      <a href="/open-source/" aria-current={aktif === 'os' ? 'page' : undefined}>Open Source</a>
      <a href="/premium/" aria-current={aktif === 'premium' ? 'page' : undefined}>Premium</a>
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
              <h4>{t('Sumber Daya .indo.dev', '.indo.dev Resources')}</h4>
              <a href="/dev/whois/">WHOIS &amp; RDAP</a>
              <a href="/dev/policies/">{t('Kebijakan & Privasi', 'Policies & Privacy')}</a>
              <a href="/dev/report/">{t('Lapor Penyalahgunaan', 'Report Abuse')}</a>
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
