import { Inter, JetBrains_Mono } from 'next/font/google';
import { BahasaProvider } from '@/components/BahasaProvider';
import AutoUtmTracker from '@/components/AutoUtmTracker';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL('https://openindo.com'),
  title: 'OpenIndo · Domain .indo.dev & Starter Pack Developer Indonesia',
  description: 'Klaim domain .indo.dev gratis tahun pertama powered by indo.domains, hubungkan lewat MCP & REST API, dan ambil perk Starter Pack dari produk lokal Indonesia.',
  icons: { icon: { url: '/aset/openindo-favicon.svg', type: 'image/svg+xml' } },
  openGraph: { siteName: 'OpenIndo', locale: 'id_ID', type: 'website', images: [{ url: 'https://openindo.com/aset/og.png', width: 1200, height: 630, alt: 'OpenIndo' }] },
  twitter: { card: 'summary_large_image', images: ['https://openindo.com/aset/og.png'] },
};

export const viewport = { width: 'device-width', initialScale: 1 };

// Tema & bahasa dipasang sebelum halaman tampil (tanpa kedip). Default gelap (Obsidian) & id bila belum ada preferensi.
const SKRIP_TEMA = `(function(){try{var m=document.cookie.match(/(?:^|; )oi_tema=(terang|gelap)/);var t=m?m[1]:localStorage.getItem('oi-tema');if(t!=='terang'&&t!=='gelap')t='gelap';document.documentElement.dataset.tema=t;var l=(location.pathname==='/en'||location.pathname.indexOf('/en/')===0)?'en':((new URLSearchParams(location.search)).get('lang')||(document.cookie.match(/(?:^|; )oi_lang=(id|en)/)||[])[1]||localStorage.getItem('oi-lang')||'id');if(l!=='en'&&l!=='id')l='id';document.documentElement.lang=l;document.documentElement.dataset.lang=l;}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKRIP_TEMA }} />
      </head>
      <body>
        <BahasaProvider>
          <AutoUtmTracker />
          {children}
        </BahasaProvider>
      </body>
    </html>
  );
}
