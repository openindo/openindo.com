import { LogoSymbol } from '@/components/Logo';
import StarterPack from '@/components/StarterPack';
import FlashSale from '@/components/FlashSale';
import HomeFaq from '@/components/HomeFaq';
import { catalogCounts } from '@/lib/catalog.mjs';

export default function Halaman() {
  return (
    <>
      <LogoSymbol />
      <FlashSale />
      <StarterPack catalog={catalogCounts()}>
        <HomeFaq />
      </StarterPack>
    </>
  );
}
