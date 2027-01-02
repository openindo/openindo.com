# OpenIndo Architecture

OpenIndo is built as an open-source, lightweight developer ecosystem that combines a static Next.js portal, an open `.indo.dev` developer domain registry, Anycast Edge DNS, RFC-compliant WHOIS/RDAP services, and AI-agent protocols (`MCP`, `llms.txt`, `skills.md`, OpenAPI 3.1).

## System Overview

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/arch-flow-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/arch-flow-light.svg">
    <img alt="OpenIndo AI-Agent and Sandbox Architecture Flow" src=".github/assets/arch-flow-dark.svg" width="100%">
  </picture>
</p>

```text
                         ┌──────────────────────────────────────────┐
                         │      Developers & AI Coding Agents       │
                         │  (Browser · Claude Code · Codex · CLI)   │
                         └────────────────────┬─────────────────────┘
                                              │
               ┌──────────────────────────────┼──────────────────────────────┐
               ▼                              ▼                              ▼
  ┌─────────────────────────┐   ┌──────────────────────────┐   ┌─────────────────────────┐
  │  openindo.com (Next.js) │   │  registry.openindo.com   │   │   mcp.indo.domains      │
  │  Static Export (SSG)    │   │  .indo.dev Registry API  │   │   MCP Server (HTTP/Stdio)│
  │  - /dev/ Portal         │   │  - /api/check            │   │   - Domain search       │
  │  - /dashboard/ DNS UI   │   │  - /api/whois & /rdap/   │   │   - Register & DNS CRUD │
  │  - /wall/ & /free/      │   │  - /api/showcase         │   │   - Live DoH verify     │
  │  - /llms.txt & skills   │   │  - *.indo.dev Parked UI  │   └────────────┬────────────┘
  └────────────┬────────────┘   └────────────┬─────────────┘                │
               │                             │                              │
               └─────────────────────────────┼──────────────────────────────┘
                                             ▼
                         ┌──────────────────────────────────────────┐
                         │       indo.domains Registrar API         │
                         │  - OAuth (Google + GitHub Star Verify)   │
                         │  - Domain registration & quota guards    │
                         │  - DNS / Custom Nameserver orchestration │
                         └────────────────────┬─────────────────────┘
                                              ▼
                         ┌──────────────────────────────────────────┐
                         │         Anycast Edge DNS Layer           │
                         │  - A, AAAA, apex CNAME, TXT, MX, CAA     │
                         │  - Custom NS delegation (2 to 6 NS)      │
                         │  - Auto-HTTPS pixel parked fallback      │
                         └──────────────────────────────────────────┘
```

## Core Components

### 1. Web Portal (`app/`, `components/`, `lib/`)
- **Framework**: Next.js App Router compiled with static export (`output: 'export'`) so the public site can be served from any CDN/edge node with zero runtime server cost.
- **Data Validation**: Build-time scripts (`scripts/check-catalog.mjs`, `scripts/check-wall.mjs`, `scripts/check-open-source.mjs`) enforce strict YAML schemas on all community contributions before compilation.
- **AI-Agent Handoff**: `/dev/?claim=<slug>&type=CNAME&name=@&value=<target>` allows AI agents without API keys to hand off pre-filled domain claims and DNS presets directly to the user's browser.

### 2. `.indo.dev` Registry & Parked Page Engine
- **Public Read Endpoints (No Auth)**:
  - Availability: `GET https://registry.openindo.com/api/check?name=<slug>.indo.dev`
  - WHOIS CLI/JSON: `https://whois.indo.dev/<slug>.indo.dev`
  - RDAP (RFC 9083 + RFC 9537 privacy redaction): `https://rdap.indo.dev/domain/<slug>.indo.dev`
  - Active Showcase Directory (PII-free): `GET https://registry.openindo.com/api/showcase`
- **Default Pixel Parked Pages**: Any newly claimed `.indo.dev` domain without custom A/CNAME/NS records automatically serves an HTTPS pixel-art OpenIndo parked page with interactive pixel pets and WHOIS CLI helpers. As soon as the owner adds any DNS record or Custom NS, the parked record is automatically replaced.

### 3. GitHub OAuth & Real-Time Star Verification
- Free year-1 `.indo.dev` claims verify GitHub identity via OAuth (`/api/openindo/github/start`) and perform a live O(1) check against `GET https://api.github.com/user/starred/openindo/openindo.com` using the user's own OAuth token (5,000 req/hr per user, avoiding shared IP rate limits).

### 4. Catalog Freshness Auditing
- All 259+ free-tier entries live as individual YAML files in `catalog/<category>/<service>.yml` with `source` and `checked` timestamps.
- `examples/catalog-verifier/verify-freshness.mjs` outputs a machine-readable JSON queue of stale entries that need re-verification.
- `.github/workflows/refresh-catalog.yml` checks that queue against the official pages every week and opens a pull request with confirmed and changed limits. See [`examples/catalog-verifier/`](examples/catalog-verifier/README.md#scheduled-refresh).
