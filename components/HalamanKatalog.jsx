import { LogoSymbol } from './Logo';
import SiteNav, { SiteFooter } from './SiteNav';
import KatalogShell from './KatalogShell';
import { TYPES, loadCatalog } from '@/lib/catalog.mjs';

export default function HalamanKatalog({ category }) {
  const { categories, items } = loadCatalog();
  const isi = categories.filter((c) => items.some((i) => i.category === c.slug));
  const kat = category ? categories.find((c) => c.slug === category) : null;
  const daftar = kat ? items.filter((i) => i.category === kat.slug) : items;
  const terakhir = items.reduce((m, i) => (i.checked > m ? i.checked : m), '');

  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="free" />
      <KatalogShell isi={isi} kat={kat} daftar={daftar} terakhir={terakhir} types={TYPES} />
      <SiteFooter />
    </>
  );
}
