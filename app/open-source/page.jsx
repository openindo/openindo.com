import { LogoSymbol } from '@/components/Logo';
import SiteNav, { SiteFooter } from '@/components/SiteNav';
import OpenSourceHeader from '@/components/OpenSourceHeader';
import OpenSource from '@/components/OpenSource';
import Kontributor from '@/components/Kontributor';
import { loadOpenSource, TOPIK } from '@/lib/open-source.mjs';
import { loadContributors } from '@/lib/contributors.mjs';

export const metadata = {
  title: 'Open source buatan developer Indonesia · OpenIndo',
  description: 'Library, alat, dan data terbuka buatan developer Indonesia yang dirawat bersama di GitHub.',
  alternates: { canonical: '/open-source/' },
};

export default function Halaman() {
  const { proyek } = loadOpenSource();
  const kontributor = loadContributors();
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="os" />
      <main className="kat">
        <OpenSourceHeader />
        <OpenSource proyek={proyek} topik={TOPIK} />
        <Kontributor orang={kontributor} />
      </main>
      <SiteFooter />
    </>
  );
}
