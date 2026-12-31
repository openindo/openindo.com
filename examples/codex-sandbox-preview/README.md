# Sandbox & CI Preview DNS (`preview-dns.mjs`)

Zero-dependency Node 18+ helper for checking `.indo.dev` availability or pointing a `.indo.dev` domain to an ephemeral preview URL or custom host.

## Check Availability & Generate 1-Click Handoff Link (No Auth)

```bash
node examples/codex-sandbox-preview/preview-dns.mjs check mypreview CNAME preview-123.example.app
```

## Point DNS Automatically from CI / Sandbox

```bash
INDO_DOMAINS_API_KEY=your_api_key \
  node examples/codex-sandbox-preview/preview-dns.mjs point mypreview CNAME preview-123.example.app
```
