import { LogoSymbol } from '@/components/Logo';
import StarterPack from '@/components/StarterPack';
import FlashSale from '@/components/FlashSale';
import HomeFaq from '@/components/HomeFaq';

export default function Halaman() {
  return (
    <>
      <LogoSymbol />
      <FlashSale />
      <StarterPack>
        <HomeFaq />
      </StarterPack>
    </>
  );
}
