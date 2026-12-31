<p align="center"><sub>Founding Registrar &amp; Infrastructure Partner</sub></p>
<p align="center">
  <a href="https://indo.domains/?utm_source=openindo-github"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/sponsor-indo-domains-gelap.svg"><img alt="indo.domains" src=".github/assets/sponsor-indo-domains-terang.svg" height="54"></picture></a>
</p>

<p align="center">
  <a href="https://openindo.com/dev/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-gelap.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/banner-terang.svg">
      <img alt="OpenIndo: open-source developer infrastructure and .indo.dev community registry for Indonesia" src=".github/assets/banner-terang.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://openindo.com/dev/"><strong>.indo.dev Portal</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://openindo.com/dev/whois/"><strong>WHOIS &amp; RDAP</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://openindo.com/llms.txt"><strong>llms.txt</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://openindo.com/wall/"><strong>Nusantara Wall</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://openindo.com/free/"><strong>Free-Tier Index</strong></a>&nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="README.id.md"><strong>Bahasa Indonesia</strong></a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-09090b?style=flat-square"></a>
  <a href="https://openindo.com/dev/"><img alt=".indo.dev Free 5+ chars" src="https://img.shields.io/badge/.indo.dev-free%205%2B%20chars-ef3340?style=flat-square"></a>
  <a href="https://mcp.indo.domains/mcp"><img alt="MCP Ready" src="https://img.shields.io/badge/MCP-Claude%20%26%20Codex-09090b?style=flat-square"></a>
  <a href="https://rdap.indo.dev/help"><img alt="RDAP RFC 9083" src="https://img.shields.io/badge/RDAP-RFC%209083-09090b?style=flat-square"></a>
</p>

**OpenIndo** is an open-source, **AI-agent and sandbox-native developer infrastructure and community registry** for Indonesia, operated openly with **[indo.domains](https://indo.domains/?utm_source=openindo-github)** as Founding Registrar Partner.

We provide free `.indo.dev` developer domains (5+ characters free year 1) backed by real registry standards (Anycast Edge DNS, Custom Nameservers, WHOIS CLI, RDAP RFC 9083 + RFC 9537 privacy, and MCP), alongside the Nusantara Developer Wall and an open community index of developer resources.

---

## What OpenIndo & `indo.domains` Provide

| Pillar | What You Get |
| :-- | :-- |
| **[`.indo.dev` Developer Domains](https://openindo.com/dev/)** | Free year 1 for 5+ chars. Full Anycast Edge DNS (`A`, `AAAA`, apex `CNAME`, `TXT`, `MX`, `CAA`), **Custom Nameserver** delegation (2 to 6 NS), automatic WHOIS/RDAP privacy, and instant HTTPS pixel parked pages. |
| **[AI-Agent & Sandbox Native](https://openindo.com/llms.txt)** | Built for **Claude Code**, **OpenAI Codex**, **Cursor**, **Antigravity**, and **OpenCode** via `llms.txt`, `skills.md`, OpenAPI 3.1, 1-click claim handoff (`?claim=<slug>&type=CNAME&value=...`), and the `mcp.indo.domains` MCP server. |
| **[Nusantara Developer Wall](https://openindo.com/wall/)** | Open Git-based map of Indonesian developers across 88+ cities with public profiles (`openindo.com/@username`) and an open-source project showcase (`/open-source`). |
| **[Open Free-Tier Index](https://openindo.com/free/)** | Community-verified directory of 255+ free tiers and developer credits across 20 categories, kept clean on the web portal with open freshness-auditing scripts in `examples/catalog-verifier/`. |

---

## Built for AI Coding Agents, Cloud Sandboxes & Open Verification

```text
AI Coding Agents (Claude Code / OpenAI Codex / Cursor)
   │  reads openindo.com/llms.txt & connects to mcp.indo.domains
   ▼
Cloud Sandboxes & Ephemeral Runners
   │  builds app & points <slug>.indo.dev via REST API / MCP / preview-dns.mjs
   ▼
OpenIndo + indo.domains Registry
   │  Anycast Edge DNS · Custom NS (2-6 NS) · RFC 9083 RDAP · Redacted WHOIS
   ▼
Automated Catalog & OSS Verification
      open scripts verify 255+ free-tier limits & Indonesian OSS repos against live docs
```

### 30-Second Quickstart

```bash
# 1. Connect MCP in Claude Code or OpenAI Codex
claude mcp add --transport http indo-domains https://mcp.indo.domains/mcp
codex mcp add indo-domains --url https://mcp.indo.domains/mcp

# 2. Check .indo.dev availability & RDAP from any sandbox or terminal (no auth)
curl -s "https://registry.openindo.com/api/check?name=myproject.indo.dev"
curl -s https://whois.indo.dev/myproject.indo.dev
curl -s https://rdap.indo.dev/domain/myproject.indo.dev

# 3. Read the AI-agent discovery guide
curl -s https://openindo.com/llms.txt
```

See runnable examples in [`examples/`](examples/):
- [`examples/claude-code-mcp/`](examples/claude-code-mcp/README.md) (Claude Code MCP config & prompt workflow)
- [`examples/codex-sandbox-preview/preview-dns.mjs`](examples/codex-sandbox-preview/preview-dns.mjs) (zero-dependency Node 18+ script for sandbox preview DNS)
- [`examples/catalog-verifier/verify-freshness.mjs`](examples/catalog-verifier/verify-freshness.mjs) (catalog freshness auditor ready for automated AI web-search verification)

---

## Open Source Sponsors & Ecosystem Grants

OpenIndo is maintained openly under the **[MIT License](LICENSE)** for the Indonesian developer community.

- **Founding Registrar Partner**: **[indo.domains](https://indo.domains/?utm_source=openindo-github)** (Registrar #1, `.indo.dev` registry backend, Anycast DNS, and MCP server).
- **Open OSS Grant Slots**: We welcome open-source program support across four concrete engineering needs:
  1. **AI Coding Agents OSS** (agentic PR triage, documentation sync, and MCP workflow maintenance).
  2. **Cloud Sandboxes OSS** (isolated ephemeral build runners and instant `*.indo.dev` preview deployments for community PRs).
  3. **AI Search & Automated Verification OSS** (scheduled web-search verification of 255+ free-tier limits and Indonesian OSS repositories against live official docs).
  4. **Edge, Hosting & Observability OSS** (bandwidth, static hosting, and error/uptime monitoring).

Interested in supporting Indonesian open-source developers? Open an issue or reach out via [openindo.com/dev](https://openindo.com/dev/).

---

## Local Development & Contributing

```bash
npm install
npm run dev
```

- Read [CONTRIBUTING.md](CONTRIBUTING.md) to add yourself to the Nusantara Wall (`wall/<github-username>.yml`), submit an Indonesian open-source repo (`open-source/`), or update free-tier catalog entries (`catalog/`).
- Security and `.indo.dev` abuse reports: see [SECURITY.md](SECURITY.md) or https://openindo.com/dev/report/.
- Community guidelines: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Licensed under the [MIT License](LICENSE).
