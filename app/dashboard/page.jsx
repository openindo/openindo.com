import { LogoSymbol } from '@/components/Logo';
import OpenIndoDashboard from '@/components/OpenIndoDashboard';

export const metadata = {
  title: 'Dashboard · OpenIndo (.indo.dev & Starter Pack)',
  description: 'Kelola domain .indo.dev yang tersinkron dari indo.domains, hubungkan ke website atau AI agent, dan akses Starter Pack OpenIndo.',
};

export default function DashboardPage() {
  return (
    <>
      <LogoSymbol />
      <OpenIndoDashboard />
    </>
  );
}
