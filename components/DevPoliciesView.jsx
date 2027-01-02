'use client';

import { useEffect, useState } from 'react';
import { useBahasa } from './BahasaProvider';

export default function DevPoliciesView() {
  const { isEn, t } = useBahasa();
  const [tr, setTr] = useState(null);

  useEffect(() => {
    fetch('/api/openindo/transparency')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.ok) setTr(d); })
      .catch(() => {});
  }, []);

  return (
    <div className="dev-wrap">
      <div className="dev-subnav">
        <a href="/dev/">{t('Ekstensi .indo.dev', '.indo.dev Extension')}</a>
        <a href="/dev/whois/">WHOIS &amp; RDAP</a>
        <a href="/dev/policies/" aria-current="page">{t('Kebijakan', 'Policies')}</a>
        <a href="/dev/report/">{t('Lapor Penyalahgunaan', 'Report Abuse')}</a>
      </div>

      <section className="dev-hero" style={{ marginBottom: 24 }}>
        <span className="dev-eyebrow">{t('Berlaku Efektif · Versi 1.1 · 2 Jan 2027', 'Effective · Version 1.1 · Jan 2, 2027')}</span>
        <h1>{t('Kebijakan, AUP & Penafian Hukum .indo.dev', '.indo.dev Policies, AUP & Legal Disclaimer')}</h1>
        <p className="dev-lead">
          {t(
            'Dokumen tertulis ala registrar yang mengatur pendaftaran, tanggung jawab hukum pemilik domain, larangan penipuan/judol/SARA/konten ilegal, perlindungan privasi UU PDP, dan prosedur takedown cepat .indo.dev. Versi terbuka juga tersedia di ',
            'Registrar-style written policies governing registration, sole registrant liability, zero tolerance for fraud/gambling/hate speech/illegal content, privacy protection, and rapid takedown for .indo.dev. Open repository copies are published at '
          )}
          <a href="https://github.com/openindo/openindo.com/tree/main/policies" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
            github.com/openindo/openindo.com/policies
          </a>.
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
            <h2>Anti-Abuse Policy (Zero Tolerance &amp; SLA)</h2>
            <ul>
              <li><strong>Strictly prohibited:</strong> fraud, phishing, online gambling (judol), hate speech/SARA, malware/C2, CSAM/pornography, brand/government impersonation, spam, and bot-farm hoarding.</li>
              <li><strong>Emergency takedown SLA:</strong> phishing, active fraud, online gambling, and malware reports are targeted for immediate <code>serverHold</code> within <strong>6 hours</strong> (max <strong>24 hours</strong>) via <a href="/dev/report/">openindo.com/dev/report/</a> or <code>abuse@openindo.com</code>.</li>
              <li>Confirmed violations result in immediate DNS suspension (<code>serverHold</code>), account ban for repeat/deliberate offenders, and permanent label blocklisting.</li>
            </ul>
          </section>

          <section>
            <h2>Neutral Operator Role, Registrant Liability &amp; Lawful Audit Trail</h2>
            <ul>
              <li>OpenIndo and <strong>indo.domains</strong> act solely as neutral technical DNS naming intermediaries and do not own, host, endorse, or guarantee third-party content on user subdomains.</li>
              <li>Each registrant bears <strong>full civil and criminal liability</strong> for all content and activities under their <code>.indo.dev</code> subdomain and agrees to indemnify OpenIndo and its partners against third-party claims.</li>
              <li>While public WHOIS/RDAP redacts personal data (UU PDP / RFC 9537), registration audit logs (verified account email, GitHub ID, IP address, timestamps) are retained and may be disclosed to competent Indonesian authorities (Komdigi, BSSN, Police, Courts) upon valid legal request.</li>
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
            <h2>Kebijakan Anti-Penyalahgunaan (Nol Toleransi &amp; SLA)</h2>
            <ul>
              <li><strong>Dilarang keras:</strong> penipuan/phishing, judi online (judol), SARA &amp; ujaran kebencian, malware/C2, pornografi/CSAM, pencatutan merek/instansi pemerintah, spam, dan pendaftaran bot farm.</li>
              <li><strong>Target penindakan darurat:</strong> laporan phishing, penipuan aktif, judi online, dan malware ditargetkan segera dikenai <code>serverHold</code> dalam <strong>di bawah 6 jam</strong> (maksimal <strong>24 jam</strong>) melalui <a href="/dev/report/">halaman laporan</a> atau <code>abuse@openindo.com</code>.</li>
              <li>Pelanggaran terkonfirmasi berujung pencabutan DNS segera (<code>serverHold</code>), pemblokiran akun permanen untuk pelaku sengaja/berulang, dan pemasukan label ke daftar blokir permanen.</li>
            </ul>
          </section>

          <section>
            <h2>Kedudukan Operator, Tanggung Jawab Pendaftar &amp; Jejak Audit Hukum</h2>
            <ul>
              <li>OpenIndo dan <strong>indo.domains</strong> bertindak semata-mata sebagai penyedia layanan teknis pencatatan dan resolusi DNS yang netral, bukan pemilik, penerbit, atau penjamin konten situs pihak ketiga.</li>
              <li>Setiap pemilik subdomain <code>.indo.dev</code> <strong>bertanggung jawab penuh secara hukum (perdata dan pidana)</strong> atas seluruh konten serta aktivitasnya, dan membebaskan OpenIndo beserta mitra infrastruktur dari segala klaim pihak ketiga (<em>indemnification</em>).</li>
              <li>Meski WHOIS/RDAP publik meredaksi data pribadi (UU PDP No. 27/2022 &amp; RFC 9537), sistem mencatat <strong>log audit pendaftaran</strong> (email terverifikasi, ID GitHub, alamat IP, dan <em>timestamp</em>) yang dapat diserahkan kepada aparat penegak hukum atau otoritas berwenang (Komdigi, BSSN, Kepolisian RI, Pengadilan) atas permintaan hukum yang sah.</li>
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

      <section className="dev-doc" style={{ marginTop: 28 }}>
        <section>
          <h2>{t('Daftar Blokir Aktif & Log Transparansi Moderasi (Realtime)', 'Active Blocklist & Moderation Transparency Log (Realtime)')}</h2>
          <p>
            {t(
              'Seluruh aturan proteksi pra-registrasi dan catatan domain yang dikenai status serverHold dipublikasikan secara terbuka tanpa data pribadi (patuh UU PDP & RFC 9537).',
              'All pre-registration protection rules and suspended (serverHold) domain counts are published openly with zero personal data (UU PDP & RFC 9537 compliant).'
            )}
          </p>
          <ul>
            <li>
              <strong>{t('Total aturan blokir & cadangan aktif:', 'Total active protection & block rules:')}</strong>{' '}
              <code>{(tr?.stats?.total_protected_rules ?? 142258).toLocaleString(isEn ? 'en-US' : 'id-ID')}</code>{' '}
              ({t('kamus cadangan', 'reserved labels')}: {(tr?.stats?.reserved_labels ?? 141784).toLocaleString(isEn ? 'en-US' : 'id-ID')},{' '}
              {t('merek/bank/instansi', 'brands/banks/gov')}: {(tr?.stats?.forbidden_exact_labels ?? 423).toLocaleString(isEn ? 'en-US' : 'id-ID')},{' '}
              {t('pola anti-phishing/judol/ilegal', 'anti-phishing/judol/illegal patterns')}: {tr?.stats?.blocked_pattern_rules ?? 51})
            </li>
            <li>
              <strong>{t('Domain ditangguhkan (serverHold):', 'Suspended (serverHold) domains:')}</strong>{' '}
              <code>{tr?.stats?.total_takedowns ?? 0}</code>
            </li>
            <li>
              <strong>{t('Dokumen lengkap di GitHub:', 'Full documents on GitHub:')}</strong>{' '}
              <a href="https://github.com/openindo/openindo.com/blob/main/policies/KEBIJAKAN_PENGGUNAAN.id.md" target="_blank" rel="noopener noreferrer">AUP (ID)</a> ·{' '}
              <a href="https://github.com/openindo/openindo.com/blob/main/policies/ACCEPTABLE_USE_POLICY.md" target="_blank" rel="noopener noreferrer">AUP (EN)</a> ·{' '}
              <a href="https://github.com/openindo/openindo.com/blob/main/policies/SYARAT_KETENTUAN_DAN_DISCLAIMER.id.md" target="_blank" rel="noopener noreferrer">Disclaimer (ID)</a> ·{' '}
              <a href="https://github.com/openindo/openindo.com/blob/main/policies/TERMS_AND_LEGAL_DISCLAIMER.md" target="_blank" rel="noopener noreferrer">Terms (EN)</a> ·{' '}
              <a href="https://github.com/openindo/openindo.com/blob/main/policies/ABUSE_AND_TAKEDOWN.md" target="_blank" rel="noopener noreferrer">Abuse SLA</a> ·{' '}
              <a href="https://github.com/openindo/openindo.com/blob/main/policies/BLOCKLIST_AND_TRANSPARENCY.md" target="_blank" rel="noopener noreferrer">{t('Daftar Blokir & Transparansi', 'Blocklist & Transparency')}</a> ·{' '}
              <a href="/api/openindo/transparency" target="_blank" rel="noopener noreferrer">JSON API</a>
            </li>
          </ul>
          {tr?.takedowns?.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <p><strong>{t('Riwayat domain ditangguhkan (serverHold):', 'Suspended (serverHold) domain log:')}</strong></p>
              <ul>
                {tr.takedowns.slice(0, 20).map((item) => (
                  <li key={`${item.domain}-${item.date}`}>
                    <code>{item.domain}</code> · <code>{item.status || 'serverHold'}</code> · {item.reason} ({item.date || '–'})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </section>
    </div>
  );
}
