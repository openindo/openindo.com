# MCP & AI Coding Agents Guide

OpenIndo exposes machine-readable discovery files and connects to the `indo.domains` MCP server so coding agents can inspect availability, claim `.indo.dev` domains, and configure DNS.

## Discovery Endpoints

- `https://openindo.com/llms.txt` (concise LLM context & handoff rules)
- `https://openindo.com/skills.md` (full curl, REST, and MCP command cookbook)
- `https://registry.openindo.com/openapi.json` (OpenAPI 3.1 schema)

## Connect via MCP

```bash
# Claude Code
claude mcp add --transport http indo-domains https://mcp.indo.domains/mcp

# OpenAI Codex CLI
codex mcp add indo-domains --url https://mcp.indo.domains/mcp

# Gemini CLI
gemini mcp add --transport http indo-domains https://mcp.indo.domains/mcp

# Stdio package (OpenCode / universal MCP clients)
npx -y @indodomains/mcp
```

Cursor: copy this into `.cursor/mcp.json`, or open the [install link](https://cursor.com/install-mcp?name=indo-domains&config=eyJ1cmwiOiJodHRwczovL21jcC5pbmRvLmRvbWFpbnMvbWNwIn0%3D).

```json
{
  "mcpServers": {
    "indo-domains": {
      "url": "https://mcp.indo.domains/mcp"
    }
  }
}
```

## 1-Click Browser Handoff (No API Key Required)

If an agent does not hold an API key, it can check availability via `registry.openindo.com/api/check` and pass a pre-filled handoff URL to the user:

```text
https://openindo.com/dev/?claim=<slug>&type=CNAME&name=@&value=cname.vercel-dns.com
```

After the user signs in with GitHub and claims the domain, the DNS target carries straight into `openindo.com/dashboard/`.
