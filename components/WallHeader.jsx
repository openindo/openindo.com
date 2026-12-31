'use client';

import { useBahasa } from './BahasaProvider';

export default function WallHeader() {
  const { t } = useBahasa();
  return (
    <>
      <header className="kat-hero">
        <h1>{t('Dinding Developer Indonesia', 'Indonesian Developer Wall')}</h1>
        <p className="kat-lead">
          {t(
            'Semua anggota OpenIndo otomatis punya petak di sini. Makin banyak yang tampil, makin terang peta developer Indonesia.',
            'Every OpenIndo member gets a tile here automatically. The more developers join, the brighter the map of Indonesia lights up.'
          )}
        </p>
      </header>
      <ol className="dw-cara" aria-label={t('Cara tampil di Dinding', 'How to appear on the Wall')}>
        <li>
          <b>{t('Gabung OpenIndo', 'Join OpenIndo')}</b>
          <span>{t('Petakmu langsung muncul sebagai inisial berwarna, tanpa perlu apa-apa lagi', 'Your tile appears right away as a colored initial, no extra steps needed')}</span>
          <a href="/">{t('Buka OpenIndo', 'Open OpenIndo')}</a>
        </li>
        <li>
          <b>{t('Tampilkan nama dan kota', 'Display your name and city')}</b>
          <span>{t('Ganti inisial jadi namamu, titik kotamu ikut menyala di peta. Bisa disembunyikan kapan saja', 'Replace your initial with your name and light up your city on the map. Hide it anytime')}</span>
          <a href="/wall/?tampil=1">{t('Tampilkan namaku', 'Display my name')}</a>
        </li>
        <li>
          <b>{t('Sambungkan GitHub', 'Connect GitHub')}</b>
          <span>{t('Satu klik, petakmu langsung pakai foto GitHub dan profilmu jadi openindo.com/@username', 'One click to sync your GitHub avatar and claim your openindo.com/@username profile')}</span>
          <a href="/api/openindo/github/start">{t('Sambungkan GitHub', 'Connect GitHub')}</a>
        </li>
      </ol>
    </>
  );
}
