import { LogoSymbol } from '@/components/Logo';
import { BahasaProvider } from '@/components/BahasaProvider';
import StarterPack from '@/components/StarterPack';
import FlashSale from '@/components/FlashSale';
import HomeFaq from '@/components/HomeFaq';
import { catalogCounts } from '@/lib/catalog.mjs';

export const metadata = {
  title: 'OpenIndo · .indo.dev Domains & Indonesian Developer Starter Pack',
  description: 'Claim your .indo.dev developer domain free for the first year, connect AI agents via MCP & REST API, and explore OpenIndo Starter Pack perks.',
};

export default function EnglishHomePage() {
  return (
    <BahasaProvider forcedLang="en">
      <LogoSymbol />
      <FlashSale />
      <StarterPack catalog={catalogCounts()}>
        <HomeFaq />
      </StarterPack>
    </BahasaProvider>
  );
}
