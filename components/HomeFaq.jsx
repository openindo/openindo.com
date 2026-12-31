'use client';

import { IkonPanah } from './Ikon';
import { useBahasa } from './BahasaProvider';

const FAQ_ID = [
  [
    'Apa itu ekstensi .indo.dev?',
    'nama.indo.dev adalah ekstensi developer di bawah domain indo.dev untuk proyek, dokumentasi, dan AI agent, terhubung dengan akun indo.domains. Klaim unlimited domain gratis tahun pertama untuk minimal 5 huruf (cukup login GitHub + ⭐ Star repo openindo/openindo.com) lengkap dengan 9 preset DNS 1-klik, Custom Nameserver, halaman parkir HTTPS pixel, privasi WHOIS, serta CLI/REST API/MCP.',
  ],
  [
    'Apa bedanya openindo.com dan tanpacoding.com?',
    'Dua situs ini satu ekosistem, tapi perannya berbeda biar tidak bingung: klaim & kelola domain .indo.dev tetap di openindo.com/dev/, sedangkan tanpacoding.com adalah pendamping untuk membuat profil AI Coding Wrapped & Pixel Pet yang bisa langsung mengarahkan klaim <username>.indo.dev balik ke sini dalam 1 klik.',
  ],
  [
    'Apa itu Starter Pack?',
    'Kumpulan perk dari produk lokal buat orang yang lagi mulai bikin sesuatu. Tiap edisi (Vol) isinya bisa beda.',
  ],
  [
    'Akunnya pakai apa?',
    'Akun OpenIndo. Masuk dengan Google atau akun indo.domains yang sudah ada; dua-duanya akun yang sama. Domain .indo.dev maupun domain Starter Pack yang kamu klaim langsung tersinkron di dashboard.',
  ],
  [
    'Domain gratisnya dibagi semua orang?',
    'Bukan. Tiap akun Starter Pack yang aktif mendapat jatah domain gratis sendiri sesuai ketentuan edisi yang sedang berjalan.',
  ],
  [
    'Perk domain beneran gratis?',
    'Ya, tahun pertama tanpa isi saldo dan tanpa kartu. Perpanjangan tahun berikutnya berbayar, dan kamu bebas tidak memperpanjang.',
  ],
  [
    'Nama domain apa yang tidak bisa?',
    'Nama pendek tertentu masuk kategori premium atau dibatasi. Untuk .indo.dev dan .my.id minimal 5 huruf. Nama merek yang dilindungi, phishing, atau judi online ditolak atau ditangguhkan.',
  ],
  [
    'Sampai kapan Starter Pack Vol. 3 dibuka?',
    'Starter Pack Vol. 3 dibuka mulai 31 Desember 2026 hingga 31 Januari 2027 dengan promo utama unlimited domain .indo.dev gratis (⭐ Star GitHub) plus kode kupon eksklusif untuk Pabrik Video, Claude Code Motion, wafa.st, dan a-i.sh.',
  ],
];

const FAQ_EN = [
  [
    'What is the .indo.dev extension?',
    'name.indo.dev is a developer domain extension under indo.dev built for side projects, docs, and AI agents, synced directly with your indo.domains account. Claim unlimited free first-year 5+ character domains (GitHub login + ⭐ Star openindo/openindo.com) with 9 one-click DNS presets, Custom Nameservers, HTTPS pixel parked pages, WHOIS privacy, plus CLI/REST API/MCP.',
  ],
  [
    'How do openindo.com and tanpacoding.com relate?',
    'Both sites belong to the same ecosystem with distinct roles so there is zero confusion: claiming and managing .indo.dev DNS always lives at openindo.com/dev/, while tanpacoding.com generates your AI Coding Wrapped profile and Pixel Pet with a 1-click claim handoff back here.',
  ],
  [
    'What is OpenIndo Starter Pack?',
    'A curated bundle of perks, credits, and discounts from Indonesian indie products for builders getting started. Each edition (Vol) features fresh perks.',
  ],
  [
    'Which account do I sign in with?',
    'Your OpenIndo account. Sign in with Google or an existing indo.domains account; both are the same unified account. Your .indo.dev and Starter Pack domains stay automatically synced in your dashboard.',
  ],
  [
    'Is the free domain pool shared across everyone?',
    'No. During active Starter Pack editions, each member receives their own dedicated free domain allowance.',
  ],
  [
    'Are the free domains genuinely free?',
    'Yes, the first year requires zero top-up and no credit card. Subsequent renewals follow standard pricing, and you are never locked in.',
  ],
  [
    'Which domain names are restricted?',
    'Short names may be reserved or premium. Both .indo.dev and .my.id require at least 5 characters. Protected brand names, phishing, and gambling domains are blocked or revoked.',
  ],
  [
    'How long is Starter Pack Vol. 3 open?',
    'Starter Pack Vol. 3 runs from December 31, 2026 through January 31, 2027 featuring unlimited free .indo.dev domains (⭐ GitHub Star) plus exclusive discount codes for Pabrik Video, Claude Code Motion, wafa.st, and a-i.sh.',
  ],
];

export default function HomeFaq() {
  const { isEn, t } = useBahasa();
  const list = isEn ? FAQ_EN : FAQ_ID;

  return (
    <section className="faq">
      <h2>{t('Tanya jawab', 'Frequently asked questions')}</h2>
      {list.map(([q, a]) => (
        <details key={q}>
          <summary>{q}<IkonPanah /></summary>
          <p>{a}</p>
        </details>
      ))}
      <details>
        <summary>{t('Mau produkmu ada di Starter Pack?', 'Want to feature your product in Starter Pack?')}<IkonPanah /></summary>
        <p>
          {isEn ? (
            <>Partner slots are open for products useful to developers and builders in Indonesia. Email your product name and perk details to <a href="mailto:halo@openindo.com?subject=Slot%20partner%20Starter%20Pack%20OpenIndo">halo@openindo.com</a> and we will follow up with slot details.</>
          ) : (
            <>Slot partner terbuka untuk produk yang berguna bagi developer dan pembuat di Indonesia. Kirim nama produk dan perk yang mau kamu kasih ke <a href="mailto:halo@openindo.com?subject=Slot%20partner%20Starter%20Pack%20OpenIndo">halo@openindo.com</a>, kami balas dengan detail slotnya.</>
          )}
        </p>
      </details>
    </section>
  );
}
