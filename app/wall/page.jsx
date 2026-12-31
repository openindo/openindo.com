import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import WallHeader from '@/components/WallHeader';
import Wall from '@/components/Wall';
import AjakGulir from '@/components/AjakGulir';
import { loadWall } from '@/lib/wall.mjs';

export const metadata = {
  title: 'Dinding Developer Indonesia · OpenIndo',
  description: 'Peta dan dinding terbuka komunitas developer Indonesia di OpenIndo.',
  alternates: { canonical: '/wall/' },
};

export default function Halaman() {
  const { orang, kota } = loadWall();
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="wall" />
      <main className="kat">
        <WallHeader />
        <Wall orang={orang} kota={kota} />
      </main>
      <AjakGulir />
      <SiteFooter />
    </>
  );
}
