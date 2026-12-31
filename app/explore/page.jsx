import SiteNav, { SiteFooter } from '@/components/SiteNav';
import { LogoSymbol } from '@/components/Logo';
import ExploreDomains from '@/components/ExploreDomains';

export const metadata = {
  title: 'Explore .indo.dev & Top Builders · OpenIndo',
  description: 'Jelajahi semua domain .indo.dev terdaftar secara realtime beserta pemilik dan tanggal daftarnya. Papan Top Builders diurutkan berdasarkan jumlah situs aktif terbanyak.',
};

export default function ExplorePage() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="explore" />
      <ExploreDomains />
      <SiteFooter />
    </>
  );
}
