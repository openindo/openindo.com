'use client';

import { useBahasa } from './BahasaProvider';

export default function DevPoliciesView() {
  const { isEn, t } = useBahasa();

  return (
    <div className="dev-wrap">
      <div className="dev-subnav">
        <a href="/dev/">{t('Ekstensi .indo.dev', '.indo.dev Extension')}</a>
        <a href="/dev/whois/">WHOIS &amp; RDAP</a>
        <a href="/dev/policies/" aria-current="page">{t('Kebijakan', 'Policies')}</a>
        <a href="/dev/report/">{t('Lapor Penyalahgunaan', 'Report Abuse')}</a>
      </div>

      <section className="dev-hero" style={{ marginBottom: 24 }}>
        <span className="dev-eyebrow">{t('Berlaku Efektif · Versi 1.0', 'Effective · Version 1.0')}</span>
        <h1>{t('Kebijakan & Privasi Ekstensi .indo.dev', '.indo.dev Policies & Privacy')}</h1>
        <p className="dev-lead">
          {t(
            'Dokumen tertulis yang mengatur pendaftaran, perlindungan privasi, penanganan penyalahgunaan, dan siklus hidup nama di bawah ekstensi .indo.dev yang dioperasikan OpenIndo.',
            'Written policies governing registration, privacy protection, abuse response, and domain lifecycle for the .indo.dev extension operated by OpenIndo.'
          )}
        </p>
      </section>

      {isEn ? (
        <div className="dev-doc">
          <section>
            <h2>Extension Overview</h2>
            <p>
              <code>name.indo.dev</code> is a developer domain extension under <code>indo.dev</code> operated by OpenIndo (not an ICANN TLD). Registrations and account billing are handled seamlessly through <strong>indo.domains</strong>.
            </p>
          </section>

          <section>
            <h2>Naming &amp; Reserved Names</h2>
            <ul>
              <li>Labels must use lowercase <code>a-z</code>, digits <code>0-9</code>, and single hyphens (5 to 63 characters, no leading/trailing hyphen, and no <code>--</code> in positions 3 and 4).</li>
              <li>System infrastructure labels (such as <code>www</code>, <code>api</code>, <code>app</code>, <code>mail</code>, <code>ns1</code>, <code>ns2</code>, <code>auth</code>, <code>whois</code>, <code>rdap</code>, <code>admin</code>, <code>openindo</code>) are reserved.</li>
              <li>Names impersonating banks, e-wallets, government agencies, well-known brands, gambling, or phishing patterns (<code>login</code>, <code>verify</code>, <code>secure</code>, <code>claim</code>, etc.) are automatically blocked or revoked.</li>
            </ul>
          </section>

          <section>
            <h2>Privacy &amp; WHOIS/RDAP Redaction</h2>
            <p>
              Personal registrant details (full name, physical address, personal email, phone number) are kept private and are <strong>never published</strong> in public WHOIS or RDAP lookups.
            </p>
            <p>
              All WHOIS (<code>whois.indo.dev</code>) and RDAP (<code>rdap.indo.dev</code>) responses redact personal details (<code>REDACTED FOR PRIVACY</code>) in alignment with RFC 9537 and Indonesia&apos;s Personal Data Protection Law (UU PDP).
            </p>
          </section>

          <section>
            <h2>Anti-Abuse Policy (SLA)</h2>
            <ul>
              <li>Phishing, malware, malicious file hosting, fraud, and brand impersonation are strictly prohibited.</li>
              <li>Target response time for phishing and malware reports: <strong>within 24 hours</strong> via our <a href="/dev/report/">abuse report page</a> or <code>abuse@openindo.com</code>.</li>
              <li>Confirmed violations are placed on <code>serverHold</code> (DNS records removed immediately) with notice sent to the account owner.</li>
            </ul>
          </section>

          <section>
            <h2>Domain Lifecycle</h2>
            <ul>
              <li><strong>Add Grace Period (5 days):</strong> initial window right after registration.</li>
              <li><strong>Active (1 year):</strong> renewable before expiry at flat renewal pricing.</li>
              <li><strong>Expiry Grace (30 days):</strong> resolution pauses temporarily while the original owner can still renew.</li>
              <li><strong>Pending Delete (5 days):</strong> queued for deletion before returning to the public pool.</li>
            </ul>
          </section>
        </div>
      ) : (
        <div className="dev-doc">
          <section>
            <h2>Keterangan Ekstensi</h2>
            <p>
              Nama <code>nama.indo.dev</code> adalah ekstensi developer di bawah domain <code>indo.dev</code> yang dioperasikan oleh OpenIndo (bukan TLD ICANN). Pendaftaran dan pengelolaan akun pelanggan terhubung resmi melalui <strong>indo.domains</strong>.
            </p>
          </section>

          <section>
            <h2>Aturan Nama &amp; Nama Dicadangkan</h2>
            <ul>
              <li>Label terdiri dari huruf kecil <code>a-z</code>, angka <code>0-9</code>, dan tanda hubung tunggal (minimal 5 sampai 63 karakter, tanpa awalan/akhiran tanda hubung dan tanpa <code>--</code> di posisi 3 dan 4).</li>
              <li>Nama infrastruktur sistem (seperti <code>www</code>, <code>api</code>, <code>app</code>, <code>mail</code>, <code>ns1</code>, <code>ns2</code>, <code>auth</code>, <code>whois</code>, <code>rdap</code>, <code>admin</code>, <code>openindo</code>) dicadangkan.</li>
              <li>Nama yang meniru bank, dompet digital, instansi pemerintah, merek terkenal, judi online, atau pola phishing (<code>login</code>, <code>verify</code>, <code>secure</code>, <code>claim</code>, dan sejenisnya) ditolak atau dibatalkan.</li>
            </ul>
          </section>

          <section>
            <h2>Privasi &amp; Redaksi WHOIS/RDAP</h2>
            <p>
              Data pribadi pemilik (nama lengkap, alamat, email asli, nomor HP) dijaga kerahasiaannya dan <strong>tidak pernah ditampilkan</strong> pada pencarian WHOIS maupun RDAP publik.
            </p>
            <p>
              Seluruh permintaan WHOIS (<code>whois.indo.dev</code>) dan RDAP (<code>rdap.indo.dev</code>) meredaksi data pribadi (<code>REDACTED FOR PRIVACY</code>) sesuai standar RFC 9537 dan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).
            </p>
          </section>

          <section>
            <h2>Kebijakan Anti-Penyalahgunaan (Abuse SLA)</h2>
            <ul>
              <li>Phishing, malware, distribusi berkas berbahaya, penipuan, dan pencatutan merek dilarang keras.</li>
              <li>Target penanganan laporan phishing dan malware: <strong>paling lambat 24 jam</strong> sejak laporan diterima melalui <a href="/dev/report/">halaman laporan</a> atau <code>abuse@openindo.com</code>.</li>
              <li>Domain yang terbukti melanggar akan dikenai status <code>serverHold</code> (record DNS segera dicabut) disertai pemberitahuan ke pemilik akun.</li>
            </ul>
          </section>

          <section>
            <h2>Siklus Hidup Domain</h2>
            <ul>
              <li><strong>Add Grace Period (5 hari):</strong> periode awal pasca registrasi.</li>
              <li><strong>Aktif (1 tahun):</strong> dapat diperpanjang sebelum masa berlaku habis dengan tarif perpanjangan tetap (flat).</li>
              <li><strong>Grace Kedaluwarsa (30 hari):</strong> domain berhenti tayang sementara, namun pemilik asli masih dapat memperpanjang.</li>
              <li><strong>Pending Delete (5 hari):</strong> setelah melewati masa tenggang, domain masuk antrean hapus lalu dilepas kembali agar dapat didaftarkan publik.</li>
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
