'use client';

import { useBahasa } from './BahasaProvider';

function PixelPetIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 16 16" fill="none" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="4" width="10" height="8" fill="#ef3340" />
      <rect x="2" y="6" width="1" height="4" fill="#ef3340" />
      <rect x="13" y="6" width="1" height="4" fill="#ef3340" />
      <rect x="5" y="2" width="2" height="2" fill="#ef3340" />
      <rect x="9" y="2" width="2" height="2" fill="#ef3340" />
      <rect x="5" y="7" width="2" height="2" fill="#ffffff" />
      <rect x="9" y="7" width="2" height="2" fill="#ffffff" />
      <rect x="6" y="7" width="1" height="1" fill="#09090b" />
      <rect x="10" y="7" width="1" height="1" fill="#09090b" />
      <rect x="7" y="10" width="2" height="1" fill="#09090b" />
      <rect x="4" y="12" width="2" height="2" fill="#c81e2b" />
      <rect x="10" y="12" width="2" height="2" fill="#c81e2b" />
    </svg>
  );
}

export default function TanpacodingEcosystemCard({ source = 'home', githubLogin = '' }) {
  const { t } = useBahasa();

  const tcUrl = githubLogin
    ? `https://tanpacoding.com/@${encodeURIComponent(githubLogin)}?utm_source=openindo&utm_medium=ecosystem_card_${source}&utm_campaign=openindo_2027`
    : `https://tanpacoding.com/?utm_source=openindo&utm_medium=ecosystem_card_${source}&utm_campaign=openindo_2027`;

  return (
    <section className="tc-eco-wrap" aria-label={t('Ekosistem OpenIndo dan Tanpacoding', 'OpenIndo and Tanpacoding Ecosystem')}>
      <div className="tc-eco-card">
        <div className="tc-eco-head">
          <div className="tc-eco-badges">
            <span className="rs-pill-badge">OPENINDO × TANPACODING</span>
            <span className="tc-eco-tag">{t('2 Situs, 1 Ekosistem', '2 Sites, 1 Ecosystem')}</span>
          </div>
          <h2 className="tc-eco-title">
            <span className="tc-eco-pet" aria-hidden="true"><PixelPetIcon /></span>
            <span>{t('Coba tanpacoding.com: Pixel Pet & AI Coding Wrapped kamu', 'Try tanpacoding.com: Your Pixel Pet & AI Coding Wrapped')}</span>
          </h2>
          <p className="tc-eco-lead">
            {t(
              'Biar tidak bingung: klaim domain .indo.dev tetap di sini (openindo.com/dev/). Di tanpacoding.com, kamu bisa buat kartu profil AI Coding Wrapped & koleksi Pixel Pet yang sama dengan halaman parkir .indo.dev, lalu nyambung balik ke sini dalam 1 klik.',
              'Zero confusion: claim your .indo.dev domain right here (openindo.com/dev/). Over at tanpacoding.com, generate your AI Coding Wrapped profile and Pixel Pet (the same pets living on .indo.dev parked pages), then jump back here in 1 click.'
            )}
          </p>
        </div>

        <div className="tc-eco-roles">
          <div className="tc-eco-role tc-eco-role-primary">
            <div className="tc-eco-role-top">
              <span className="tc-eco-dot tc-eco-dot-red" aria-hidden="true" />
              <strong>openindo.com/dev/</strong>
              <span className="tc-eco-pill">{t('Di sini · Klaim Domain', 'Here · Claim Domain')}</span>
            </div>
            <p>
              {t(
                'Klaim unlimited .indo.dev gratis tahun pertama (login GitHub + ⭐ Star), pasang 9 preset DNS 1-klik atau Custom NS, dan langsung dapat halaman parkir HTTPS pixel.',
                'Claim unlimited free first-year .indo.dev domains (GitHub login + ⭐ Star), apply 9 one-click DNS presets or Custom NS, and get automatic HTTPS pixel parked pages.'
              )}
            </p>
          </div>

          <div className="tc-eco-role">
            <div className="tc-eco-role-top">
              <span className="tc-eco-dot tc-eco-dot-green" aria-hidden="true" />
              <strong>tanpacoding.com</strong>
              <span className="tc-eco-pill">{t('Pendamping · Profil & Pixel Pet', 'Companion · Profile & Pixel Pet')}</span>
            </div>
            <p>
              {t(
                'Bikin halaman profil developer AI Coding Wrapped 2026 + Pixel Pet interaktif. Sudah ada tombol klaim <username>.indo.dev yang otomatis mengarah balik ke OpenIndo.',
                'Build your 2026 AI Coding Wrapped developer profile with interactive Pixel Pets, complete with a 1-click <username>.indo.dev claim handoff straight back to OpenIndo.'
              )}
            </p>
          </div>
        </div>

        <div className="tc-eco-actions">
          <a
            className="rs-btn-chrome rs-btn-sm"
            href={tcUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {githubLogin
              ? t(`Coba tanpacoding.com/@${githubLogin} ↗`, `Open tanpacoding.com/@${githubLogin} ↗`)
              : t('Coba tanpacoding.com sekarang ↗', 'Try tanpacoding.com now ↗')}
          </a>
          {source === 'home' ? (
            <a className="btn btn-outline btn-sm" href="/dev/">
              {t('Klaim .indo.dev di sini →', 'Claim .indo.dev here →')}
            </a>
          ) : (
            <a
              className="btn btn-outline btn-sm"
              href="https://yourapp.indo.dev"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('Lihat contoh halaman parkir pixel ↗', 'View live pixel parked page ↗')}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
