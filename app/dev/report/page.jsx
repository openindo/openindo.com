import SiteNav, { SiteFooter } from '@/components/SiteNav';
import { LogoSymbol } from '@/components/Logo';
import IndoDevReport from '@/components/IndoDevReport';

export const metadata = {
  title: 'Lapor Penyalahgunaan .indo.dev · OpenIndo Registry',
  description: 'Laporkan domain .indo.dev yang melakukan phishing, malware, penipuan, atau spam. SLA penanganan phishing & malware maksimal 24 jam.',
};

export default function DevReportPage() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="dev" />
      <IndoDevReport />
      <SiteFooter />
    </>
  );
}
