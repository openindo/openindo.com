'use client';

import { useBahasa } from './BahasaProvider';

export default function OpenSourceHeader() {
  const { t } = useBahasa();
  return (
    <>
      <header className="kat-hero">
        <h1>{t('Open source buatan developer Indonesia', 'Open source built by Indonesian developers')}</h1>
        <p className="kat-lead">
          {t(
            'Library, alat, dan data terbuka yang dibuat dan dirawat oleh developer Indonesia. Tambahkan repositori baru lewat pull request di GitHub.',
            'Libraries, developer tools, and open datasets built and maintained by Indonesian developers. Submit new repositories via GitHub pull request.'
          )}
        </p>
      </header>
      <p className="os-masuk">
        {t('Ingin berkontribusi atau mendaftarkan proyekmu?', 'Want to contribute or list your project?')}{' '}
        <a href="https://github.com/openindo/openindo.com" target="_blank" rel="noopener">{t('Buka repo OpenIndo di GitHub', 'Open the OpenIndo GitHub repo')}</a>.
      </p>
    </>
  );
}
