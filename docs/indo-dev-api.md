# `.indo.dev` Public Registry API, WHOIS & RDAP Reference

All read endpoints below are public, require no authentication, and support CORS.

## 1. Domain Availability Check

```bash
curl -s "https://registry.openindo.com/api/check?name=myproject.indo.dev"
```

Response fields: `ok`, `domain`, `label`, `available`, `status`, `premium`, `price_create_idr`, `price_renew_idr`, `notes`.

## 2. WHOIS (CLI & JSON)

```bash
# Terminal-friendly plain text
curl -s https://whois.indo.dev/myproject.indo.dev

# Structured JSON with live DNS-over-HTTPS (DoH) verification
curl -s "https://registry.openindo.com/api/whois?domain=myproject.indo.dev&live=1"
```

## 3. RDAP (RFC 9083 + RFC 9537 Privacy Redaction)

```bash
curl -s https://rdap.indo.dev/domain/myproject.indo.dev
```

All personal registrant information is redacted by default (`REDACTED FOR PRIVACY`).

## 4. Active Showcase Directory (PII-Free)

```bash
curl -s https://registry.openindo.com/api/showcase
```

Returns active `.indo.dev` domains, DNS mode (`hosted` or `ns`), configured record types, and registration timestamps without exposing registrant PII.

## 5. OpenAPI 3.1 Specification

```bash
curl -s https://registry.openindo.com/openapi.json
```

## Supported DNS Records & Custom Nameservers

- **Built-in Anycast Edge DNS**: `A`, `AAAA`, `CNAME` (including apex CNAME flattening), `TXT`, `MX`, `CAA`.
- **Custom Nameservers**: Delegate 2 to 6 authoritative nameservers at any time via `openindo.com/dashboard/` or the `indo.domains` API/MCP server.
- **Default Pixel Parked Page**: Newly claimed domains without custom A/CNAME/NS records automatically serve an HTTPS OpenIndo parked page until DNS is configured.
