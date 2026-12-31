# .indo.dev Domain Skill (OpenIndo, powered by indo.domains)

Panduan lengkap bagi developer dan AI agent untuk memeriksa, mendaftarkan, mengecek WHOIS/RDAP, dan mengelola DNS ekstensi `.indo.dev`.
Ringkasan singkat untuk konteks LLM juga tersedia di `https://openindo.com/llms.txt`.

## Aturan Penting untuk AI Agent
- **Jangan pakai placeholder literal** (`myapp`, `proyekku`, `example`). Gunakan nama proyek pengguna atau tanyakan terlebih dahulu.
- **Minimal 5 karakter** untuk klaim gratis tahun pertama (huruf kecil, angka, tanda hubung; 1 sampai 4 karakter dicadangkan).

## 1. Cek Ketersediaan Instan (Tanpa Login)
```bash
curl -s "https://registry.openindo.com/api/check?name=<slug>.indo.dev"
```

## 2. Cek WHOIS, RDAP & Direktori Live (Tanpa Login)
```bash
# WHOIS plain-text ramah terminal
curl -s https://whois.indo.dev/<slug>.indo.dev

# WHOIS JSON + cek propagasi DNS live (DoH)
curl -s "https://registry.openindo.com/api/whois?domain=<slug>.indo.dev&live=1"

# RDAP standar RFC 9083 + redaksi privasi RFC 9537
curl -s https://rdap.indo.dev/domain/<slug>.indo.dev

# Daftar domain .indo.dev aktif (tanpa PII)
curl -s https://registry.openindo.com/api/showcase
```

## 3. Opsi A: Handoff 1-Klik ke Browser Pengguna (Tanpa API Key)
Jika agent tidak memiliki API key `indo.domains`, cukup cek ketersediaan lalu kirim tautan handoff berikut ke pengguna:
```text
https://openindo.com/dev/?claim=<slug>
```
Bisa juga menyertakan target DNS agar langsung terisi di Dashboard OpenIndo setelah klaim:
```text
https://openindo.com/dev/?claim=<slug>&type=CNAME&name=@&value=cname.vercel-dns.com
```

## 4. Opsi B: Daftar & Kelola DNS Otomatis lewat MCP atau REST API
Hubungkan server MCP `https://mcp.indo.domains/mcp` (atau `npx -y @indodomains/mcp`), atau pakai REST API dengan kunci API dari `https://app.indo.domains/api-keys`:

```bash
# Daftar domain .indo.dev (5+ karakter gratis tahun pertama)
curl -X POST https://api.indo.domains/domains/register \
  -H "Authorization: Bearer <INDO_DOMAINS_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"domain_name":"<slug>.indo.dev","duration_years":1}'

# Pasang record DNS (A, AAAA, CNAME termasuk apex CNAME, TXT, MX, CAA)
curl -X POST https://api.indo.domains/domains/<slug>.indo.dev/dns \
  -H "Authorization: Bearer <INDO_DOMAINS_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"type":"CNAME","name":"@","value":"cname.vercel-dns.com"}'

# Delegasi Custom Nameserver (2-6 NS), atau kirim [] untuk balik ke Anycast Edge DNS
curl -X PUT https://api.indo.domains/domains/<slug>.indo.dev/nameservers \
  -H "Authorization: Bearer <INDO_DOMAINS_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"nameservers":["ns1.vercel-dns.com","ns2.vercel-dns.com"]}'

# Verifikasi propagasi DNS live via DoH
curl -s https://api.indo.domains/domains/<slug>.indo.dev/verify-dns \
  -H "Authorization: Bearer <INDO_DOMAINS_API_KEY>"
```

## Catatan
- `.indo.dev` adalah ekstensi developer di bawah `indo.dev` yang dioperasikan OpenIndo (bukan TLD ICANN).
- Nameserver Anycast Edge DNS bawaan: `ns1.openindo.com`, `ns2.openindo.com`.
- Domain yang baru diklaim tanpa record DNS otomatis menyajikan halaman parkir resmi OpenIndo sampai pengguna memasang record A/CNAME/NS.
- Seluruh data pribadi pemilik diredaksi pada WHOIS/RDAP publik (`REDACTED FOR PRIVACY`).
