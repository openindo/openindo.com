'use client';

import { useBahasa } from './BahasaProvider';

export default function CardHeader() {
  const { t } = useBahasa();
  return (
    <header className="kat-hero">
      <h1>{t('Kartu anggota OpenIndo', 'OpenIndo Member Card')}</h1>
      <p className="kat-lead">
        {t(
          'Nomor join kamu, kotamu di peta, dan logo OpenIndo dalam satu kartu. Simpan jadi gambar lalu bagikan.',
          'Your member number, your city on the Indonesian map, and the OpenIndo mark on one interactive card. Save as an image and share it.'
        )}
      </p>
    </header>
  );
}
