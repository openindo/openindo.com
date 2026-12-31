import SiteNav, { SiteFooter } from '@/components/SiteNav';
import { LogoSymbol } from '@/components/Logo';
import DevPoliciesView from '@/components/DevPoliciesView';
import '@/components/indodev.css';

export const metadata = {
  title: 'Kebijakan & Privasi .indo.dev · OpenIndo',
  description: 'Aturan pendaftaran, kebijakan anti-penyalahgunaan (SLA <= 24 jam), privasi WHOIS/RDAP, serta siklus hidup domain .indo.dev.',
};

export default function DevPoliciesPage() {
  return (
    <>
      <LogoSymbol />
      <SiteNav aktif="dev" />
      <DevPoliciesView />
      <SiteFooter />
    </>
  );
}
