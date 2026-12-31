'use client';

import Katalog from './Katalog';
import { useBahasa } from './BahasaProvider';
import { translateCategory } from '@/lib/i18n';
import { REPO, REPO_PUBLIC } from '@/lib/site';

const BULAN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function KatalogShell({ isi, kat, daftar, terakhir, types }) {
  const { isEn, t } = useBahasa();
  const bulan = isEn ? BULAN_EN : BULAN_ID;
  const tgl = (s) => {
    const [y, m, d] = s.split('-').map(Number);
    return isEn ? `${bulan[m - 1]} ${d}, ${y}` : `${d} ${bulan[m - 1]} ${y}`;
  };

  const katTr = kat ? translateCategory(kat, isEn) : null;
  const isiTr = isi.map((c) => translateCategory(c, isEn));

  return (
    <main className="kat">
      <header className="kat-hero">
        {katTr && <a className="kat-balik" href="/free/">{t('Semua kategori', 'All categories')}</a>}
        <h1>{katTr ? katTr.label : t('Free tier dan kredit developer yang masih berlaku', 'Verified free tiers & developer credits')}</h1>
        <p className="kat-lead">
          {katTr
            ? katTr.desc
            : t(
                'Batas gratis tiap layanan, disalin dari halaman resminya dan diberi tanggal cek. Dirawat komunitas developer Indonesia.',
                'Up-to-date free tier limits verified from official pricing pages with check dates. Maintained openly by the Indonesian developer community.'
              )}
        </p>
        <p className="kat-meta">
          <span>{daftar.length} {t('layanan', 'services')}</span>
          {terakhir && <span>{t('dicek', 'checked')} {tgl(terakhir)}</span>}
          {REPO_PUBLIC && <a href={`${REPO}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noopener">{t('Tambah layanan', 'Add a service')}</a>}
        </p>
      </header>
      <div className="kat-tata">
        <nav className="kat-sisi" aria-label={t('Kategori', 'Categories')}>
          <a href="/free/" aria-current={!katTr ? 'page' : undefined}>{t('Semua', 'All')}</a>
          {isiTr.map((c) => <a key={c.slug} href={`/free/${c.slug}/`} aria-current={katTr?.slug === c.slug ? 'page' : undefined}>{c.label}</a>)}
        </nav>
        <section>
          <Katalog items={daftar} types={types} kategori={katTr ? null : isiTr.map(({ slug, label }) => ({ slug, label }))} />
        </section>
      </div>
    </main>
  );
}
