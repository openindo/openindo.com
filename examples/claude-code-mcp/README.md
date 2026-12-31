# Claude Code + OpenIndo (`.indo.dev`) MCP Setup

Connect Claude Code directly to the `indo.domains` MCP server so Claude can check availability, claim `.indo.dev` developer domains, configure Anycast Edge DNS records, and verify live propagation via DoH.

## 1. Add MCP Server (CLI)

```bash
claude mcp add --transport http indo-domains https://mcp.indo.domains/mcp
```

Or drop `mcp.json` into your project config:

```json
{
  "mcpServers": {
    "indo-domains": {
      "type": "http",
      "url": "https://mcp.indo.domains/mcp"
    }
  }
}
```

## 2. Example Prompt for Claude Code

```text
Read https://openindo.com/llms.txt and https://openindo.com/skills.md.
Check if <my-app>.indo.dev is available via registry.openindo.com.
If MCP indo-domains is connected, register it for 1 year and point CNAME @ to cname.vercel-dns.com.
If no API key is configured, generate the 1-click claim handoff link:
https://openindo.com/dev/?claim=<my-app>&type=CNAME&name=@&value=cname.vercel-dns.com
```
