# Cursor + OpenIndo (`.indo.dev`) MCP Setup

Connect Cursor to the `indo.domains` MCP server so Cursor can check availability, claim `.indo.dev` developer domains, configure DNS, and verify live propagation.

## 1. Add MCP Server

Copy [`mcp.json`](mcp.json) to `.cursor/mcp.json` in the project, or to `~/.cursor/mcp.json` for every project.

```json
{
  "mcpServers": {
    "indo-domains": {
      "url": "https://mcp.indo.domains/mcp"
    }
  }
}
```

Or open this install link:

[Add indo-domains to Cursor](https://cursor.com/install-mcp?name=indo-domains&config=eyJ1cmwiOiJodHRwczovL21jcC5pbmRvLmRvbWFpbnMvbWNwIn0%3D)

Print the same config from the CLI:

```bash
npx github:openindo/openindo.com mcp cursor
```

## 2. Example Prompt for Cursor

```text
Read https://openindo.com/llms.txt and https://openindo.com/skills.md.
Check if <my-app>.indo.dev is available via registry.openindo.com.
If MCP indo-domains is connected, register it for 1 year and point CNAME @ to cname.vercel-dns.com.
If no API key is configured, generate the 1-click claim handoff link:
https://openindo.com/dev/?claim=<my-app>&type=CNAME&name=@&value=cname.vercel-dns.com
```
