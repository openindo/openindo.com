import SiteNav, { SiteFooter } from '@/components/SiteNav';
import { LogoSymbol } from '@/components/Logo';
import IndoDevWhois from '@/components/IndoDevWhois';

export const metadata = {
  title: 'WHOIS & RDAP .indo.dev · OpenIndo Registry',
  description: 'Cek status, nameserver, propagasi DNS live, dan RDAP (RFC 9083/9537) untuk ekstensi .indo.dev dengan redaksi privasi ketat.',
};

export default function DevWhoisPage() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="dev" />
      <IndoDevWhois />
      <SiteFooter />
    </>
  );
}
