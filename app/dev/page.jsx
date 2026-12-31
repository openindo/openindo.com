import SiteNav, { SiteFooter } from '@/components/SiteNav';
import { LogoSymbol } from '@/components/Logo';
import IndoDevPortal from '@/components/IndoDevPortal';

export const metadata = {
  title: 'Ekstensi .indo.dev · powered by openindo.com',
  description: 'Cek dan daftarkan nama .indo.dev untuk proyek, dokumentasi, dan agen AI. Anycast Edge DNS penuh, Custom Nameserver, WHOIS/RDAP privasi ketat, serta API & MCP.',
};

export default function DevPage() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="dev" />
      <IndoDevPortal />
      <SiteFooter />
    </>
  );
}
