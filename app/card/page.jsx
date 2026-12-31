import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import CardHeader from '@/components/CardHeader';
import KartuAnggota from '@/components/KartuAnggota';

export const metadata = {
  title: 'Kartu anggota · OpenIndo',
  description: 'Kartu anggota OpenIndo dengan nomor join kamu. Bagikan ke Threads, X, atau Instagram.',
  alternates: { canonical: '/card/' },
};

export default function Halaman() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="card" />
      <main className="kat">
        <CardHeader />
        <KartuAnggota />
      </main>
      <SiteFooter />
    </>
  );
}
