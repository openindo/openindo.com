<p align="center"><sub>Mitra Registrar &amp; Infrastruktur Utama</sub></p>
<p align="center">
  <a href="https://indo.domains/?utm_source=openindo-github"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/sponsor-indo-domains-gelap.svg"><img alt="indo.domains" src=".github/assets/sponsor-indo-domains-terang.svg" height="54"></picture></a>
</p>

<p align="center">
  <a href="https://openindo.com/dev/"><strong>Portal .indo.dev</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://openindo.com/dev/whois/"><strong>WHOIS &amp; RDAP</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://openindo.com/llms.txt"><strong>llms.txt</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://openindo.com/wall/"><strong>Dinding Nusantara</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://openindo.com/free/"><strong>Katalog Free Tier</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="README.md"><strong>English</strong></a>
</p>

**OpenIndo** adalah infrastruktur developer dan registry komunitas terbuka (**open source**, lisensi MIT) untuk Indonesia, dijalankan bersama **[indo.domains](https://indo.domains/?utm_source=openindo-github)** sebagai Mitra Registrar #1.

## Yang Diberikan OpenIndo & `indo.domains`

- **[Domain Developer `.indo.dev`](https://openindo.com/dev/)**: gratis tahun pertama untuk minimal 5 huruf. Anycast Edge DNS penuh (`A`, `AAAA`, apex `CNAME`, `TXT`, `MX`, `CAA`), delegasi **Custom Nameserver** (2 sampai 6 NS), privasi WHOIS/RDAP otomatis, dan halaman parkir pixel HTTPS instan.
- **[Siap untuk AI Agent & Cloud Sandbox](https://openindo.com/llms.txt)**: mendukung **Claude Code**, **OpenAI Codex**, **Cursor**, **Antigravity**, dan **OpenCode** lewat `llms.txt`, `skills.md`, OpenAPI 3.1, tautan handoff 1-klik (`?claim=`), serta MCP Server `https://mcp.indo.domains/mcp`.
- **[Dinding Nusantara](https://openindo.com/wall/)** & **[Direktori Open Source](https://openindo.com/open-source/)**: peta developer Indonesia berbasis Git di 88+ kota dengan profil publik `openindo.com/@username`.
- **[Indeks 255+ Free Tier](https://openindo.com/free/)**: katalog terverifikasi 255+ layanan free tier developer di 20 kategori lengkap dengan script audit kesegaran data terbuka di `examples/catalog-verifier/`.

## Mulai Cepat 30 Detik

```bash
# Hubungkan MCP di Claude Code atau Codex
claude mcp add --transport http indo-domains https://mcp.indo.domains/mcp
codex mcp add indo-domains --url https://mcp.indo.domains/mcp

# Cek ketersediaan & WHOIS/RDAP tanpa login
curl -s "https://registry.openindo.com/api/check?name=proyekku.indo.dev"
curl -s https://whois.indo.dev/proyekku.indo.dev
curl -s https://rdap.indo.dev/domain/proyekku.indo.dev
```

## Kontribusi & Keamanan

- Panduan kontribusi: [CONTRIBUTING.md](CONTRIBUTING.md)
- Kebijakan keamanan & lapor penyalahgunaan: [SECURITY.md](SECURITY.md)
- Kode etik komunitas: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- Lisensi: [MIT License](LICENSE)
