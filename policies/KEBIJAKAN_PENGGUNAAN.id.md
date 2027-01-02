# Kebijakan Penggunaan yang Diperbolehkan (AUP) `.indo.dev`

**Berlaku Efektif:** 2 Januari 2027  
**Versi:** 1.1  
**Berlaku Untuk:** Seluruh pemilik domain `.indo.dev`, konfigurasi DNS, profil Developer Wall, dan layanan OpenIndo yang dioperasikan bersama mitra registrar pendiri [indo.domains](https://indo.domains/).  
**English Version:** [ACCEPTABLE_USE_POLICY.md](ACCEPTABLE_USE_POLICY.md)

---

## 1. Tujuan

OpenIndo mengoperasikan `.indo.dev` sebagai ekstensi domain developer gratis dan open-source untuk programmer, pelajar, maintainer open-source, dan indie builder Indonesia. Demi menjaga keamanan publik, kepercayaan ekosistem developer, serta reputasi `.indo.dev` di browser dan sistem keamanan global, seluruh pengguna wajib mematuhi kebijakan ini dan hukum yang berlaku di Indonesia (termasuk UU ITE dan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi / UU PDP).

Dengan mendaftarkan atau mengelola domain `.indo.dev`, pengguna menyetujui seluruh ketentuan di dokumen ini.

---

## 2. Penggunaan yang Dilarang Keras (Nol Toleransi)

Aktivitas berikut **dilarang keras** pada domain, subdomain, redirect, maupun record DNS `.indo.dev`:

1. **Penipuan, Phishing, dan Rekayasa Sosial**
   - Halaman login palsu, pencurian akun/OTP, pencatutan nama bank, dompet digital, payment gateway, instansi pemerintah, operator seluler, atau merek terkenal.
   - Penipuan investasi, giveaway palsu, penipuan jual-beli, atau manipulasi halaman pembayaran / QRIS.
2. **Judi Online (Judol) dan Taruhan Ilegal**
   - Situs slot, kasino online, taruhan ilegal, halaman afiliasi judi, *doorway page*, SEO spam, maupun redirect ke situs judi online.
3. **SARA, Ujaran Kebencian, Pelecehan, dan Ekstremisme**
   - Konten yang memicu kebencian, diskriminasi, atau konflik berbasis Suku, Agama, Ras, dan Antargolongan (SARA).
   - *Doxxing* (penyebaran data pribadi tanpa izin), perundungan, pencemaran nama baik, ancaman kekerasan, atau promosi terorisme.
4. **Malware, Serangan Siber, dan Penyalahgunaan Infrastruktur**
   - Hosting atau penyebaran malware, ransomware, trojan, *phishing kit*, skrip berbahaya, atau server *command-and-control* (C2).
   - Infrastruktur botnet, serangan DDoS, pemindaian ilegal, atau pengiriman spam massal.
5. **Konten Ilegal dan Eksploitasi**
   - Konten eksploitasi seksual anak (CSAM) dalam bentuk apa pun (langsung ditangguhkan dan dilaporkan ke otoritas berwenang).
   - Pornografi, perdagangan ilegal, narkotika, senjata ilegal, data curian, atau konten lain yang melanggar hukum Indonesia.
6. **Pencatutan Merek dan Pendaftaran Abusif**
   - Pendaftaran domain dengan itikad buruk untuk meniru merek dagang, lembaga resmi, atau identitas developer lain (*typosquatting* / *brand impersonation*).
   - Penimbunan domain otomatis (*bot farm*) untuk menyalahgunakan kuota gratis developer.

---

## 3. Pencegahan Otomatis & Moderasi Proaktif

OpenIndo menerapkan lapis pencegahan ala registrar sebelum dan sesudah domain aktif:

- **Daftar Nama Dicadangkan & Diblokir:** Label infrastruktur (`www`, `api`, `app`, `mail`, `ns1`, `ns2`, `auth`, `whois`, `rdap`, `admin`, `openindo`), nama bank/e-wallet, instansi pemerintah, kata kunci judi online, dan pola phishing (`login`, `verify`, `secure`, `claim`, dll.) diblokir atau dicadangkan.
- **Verifikasi Akun:** Pendaftaran memerlukan akun terverifikasi (Google / GitHub) serta pembatasan laju (*rate limit*) untuk menahan *bot farm*.
- **Moderasi & Laporan Publik:** Domain aktif dipantau lewat konsol moderasi OpenIndo dan jalur laporan penyalahgunaan publik yang terbuka bagi siapa saja.

---

## 4. Penindakan & Status Penahanan (Ala Registrar)

OpenIndo berhak meninjau dan menindak cepat setiap domain `.indo.dev` yang terindikasi melanggar kebijakan ini, termasuk tanpa pemberitahuan sebelumnya untuk kasus darurat:

| Tingkat | Jenis Pelanggaran | Tindakan Penegakan | Target SLA |
| :--- | :--- | :--- | :--- |
| **Tier 1 (Darurat)** | Phishing, penipuan aktif, malware/C2, judi online (judol), CSAM, ancaman keselamatan | **`serverHold` segera** (record DNS dicabut langsung sehingga domain berhenti tayang) + penangguhan akun | **< 6 jam** (maks. 24 jam) |
| **Tier 2 (Standar)** | Pencatutan merek, SARA / ujaran kebencian, spam, redirect abusif | Verifikasi bukti lalu **`serverHold`** atau peringatan perbaikan 24 jam | **24 sampai 72 jam** |
| **Tier 3 (Berulang / Berat)** | Pelaku berulang, akun bot farm, mengakali penangguhan sebelumnya | Pemblokiran akun permanen, pencabutan seluruh domain `.indo.dev`, masuk daftar blokir permanen | Segera setelah terkonfirmasi |

Penindakan menggunakan status standar registri (`serverHold`, `clientHold`, pencabutan) dan dicatat pada log audit internal.

---

## 5. Prosedur Banding

Jika pemilik sah merasa domain `.indo.dev` miliknya ditangguhkan karena kekeliruan (misalnya situs sempat disusupi pihak ketiga lalu sudah dibersihkan):

1. Kirim email ke **`abuse@openindo.com`** dalam waktu **14 hari kalender** sejak pemberitahuan penangguhan.
2. Sertakan nama domain, email akun / username GitHub, serta bukti bahwa konten telah mematuhi kebijakan ini.
3. Tim maintainer meninjau banding paling lambat **5 hari kerja**.

---

## 6. Privasi, Redaksi WHOIS/RDAP, dan Kerja Sama Hukum

- Layanan WHOIS (`whois.indo.dev`) dan RDAP (`rdap.indo.dev`) menyembunyikan data pribadi pemilik (`REDACTED FOR PRIVACY`) sesuai RFC 9537 dan UU PDP.
- OpenIndo bekerja sama dengan permintaan penindakan yang sah dari otoritas berwenang di Indonesia (termasuk Komdigi, BSSN, dan aparat penegak hukum) serta lembaga keamanan siber global (Google Safe Browsing, PhishTank, Netcraft, VirusTotal, Cloudflare Trust & Safety).

---

## 7. Cara Melaporkan Penyalahgunaan

Lihat prosedur lengkap di [ABUSE_AND_TAKEDOWN.md](ABUSE_AND_TAKEDOWN.md) atau laporkan langsung melalui:

- **Formulir Web:** https://openindo.com/dev/report/
- **Email Abuse:** `abuse@openindo.com`
