'use client';

import { useState } from 'react';
import { useBahasa } from './BahasaProvider';

const MCP_URL = 'https://mcp.indo.domains/mcp';
const SKILLS_URL = 'https://openindo.com/skills.md';
const LLMS_URL = 'https://openindo.com/llms.txt';

const CLIENTS = [
  {
    id: 'claude',
    name: 'Claude',
    logo: '/brands/claude.png',
    mcpPath: 'Terminal (Claude Code / Desktop)',
    promptId: `Baca ${LLMS_URL} dan ${SKILLS_URL}.
Pilih nama .indo.dev yang cocok untuk proyek ini (minimal 5 huruf), cek ketersediaannya via registry.openindo.com. Jika punya MCP ${MCP_URL}, daftarkan 1 tahun dan pasang DNS otomatis; jika belum punya API key, beri saya tautan klaim 1-klik https://openindo.com/dev/?claim=<slug>.`,
    promptEn: `Read ${LLMS_URL} and ${SKILLS_URL}.
Pick a fitting .indo.dev name for this project (min. 5 chars) and check availability via registry.openindo.com. If MCP ${MCP_URL} is connected, register it for 1 year and configure DNS; otherwise give me the 1-click claim link https://openindo.com/dev/?claim=<slug>.`,
    mcpSnippet: `claude mcp add --transport http indo-domains ${MCP_URL}`,
    skillsSnippet: `curl -s ${LLMS_URL}\ncurl -s ${SKILLS_URL}`,
    restSnippet: `curl -s "https://registry.openindo.com/api/check?name=namaproyek.indo.dev"
curl -s "https://whois.indo.dev/namaproyek.indo.dev"`,
  },
  {
    id: 'codex',
    name: 'Codex',
    logo: '/brands/codex.svg',
    mcpPath: 'Terminal (OpenAI Codex CLI)',
    promptId: `Baca ${LLMS_URL} lalu gunakan MCP ${MCP_URL}.
Cari nama .indo.dev yang cocok untuk repo ini, daftarkan, lalu pasang record A/CNAME otomatis (atau kirim link klaim https://openindo.com/dev/?claim=<slug> kalau tanpa API key).`,
    promptEn: `Read ${LLMS_URL} and use MCP ${MCP_URL}.
Find an available .indo.dev name for this repo, register it, and configure A/CNAME records automatically (or send https://openindo.com/dev/?claim=<slug> if no API key).`,
    mcpSnippet: `codex mcp add indo-domains --url ${MCP_URL}`,
    skillsSnippet: `curl -s ${LLMS_URL}\ncurl -s ${SKILLS_URL}`,
    restSnippet: `curl -s "https://registry.openindo.com/api/check?name=namaproyek.indo.dev"
curl -s "https://rdap.indo.dev/domain/namaproyek.indo.dev"`,
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    logo: '/brands/antigravity.png',
    mcpPath: '~/.gemini/antigravity/mcp_config.json',
    promptId: `Baca ${LLMS_URL} dan ${SKILLS_URL}. Cek ketersediaan nama .indo.dev untuk proyek ini, daftarkan via indo.domains (atau berikan tautan handoff https://openindo.com/dev/?claim=<slug>), lalu siapkan DNS atau Custom Nameserver.`,
    promptEn: `Read ${LLMS_URL} and ${SKILLS_URL}. Check .indo.dev availability for this project, register via indo.domains (or give me https://openindo.com/dev/?claim=<slug>), and configure DNS or Custom Nameservers.`,
    mcpSnippet: `{
  "mcpServers": {
    "indo-domains": {
      "serverUrl": "${MCP_URL}"
    }
  }
}`,
    skillsSnippet: `curl -s ${LLMS_URL}\ncurl -s ${SKILLS_URL}`,
    restSnippet: `curl -s "https://registry.openindo.com/api/check?name=namaproyek.indo.dev"`,
  },
  {
    id: 'cursor',
    name: 'Cursor',
    logo: '/brands/cursor.png',
    mcpPath: '.cursor/mcp.json',
    promptId: `Baca ${LLMS_URL}. Sambungkan MCP indo-domains (${MCP_URL}), pilih & daftarkan nama .indo.dev untuk proyek ini, lalu sinkronkan DNS ke target deploy (atau beri tautan https://openindo.com/dev/?claim=<slug>).`,
    promptEn: `Read ${LLMS_URL}. Connect MCP indo-domains (${MCP_URL}), pick & register a .indo.dev name for this project, and sync DNS records to the deploy target (or share https://openindo.com/dev/?claim=<slug>).`,
    mcpSnippet: `{
  "mcpServers": {
    "indo-domains": {
      "url": "${MCP_URL}"
    }
  }
}`,
    skillsSnippet: `curl -s ${LLMS_URL}\ncurl -s ${SKILLS_URL}`,
    restSnippet: `curl -s "https://registry.openindo.com/api/check?name=namaproyek.indo.dev"`,
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    logo: '/brands/opencode.png',
    mcpPath: 'opencode.json / stdio MCP',
    promptId: `Baca ${LLMS_URL} dan gunakan @indodomains/mcp untuk mendaftarkan nama .indo.dev serta cek status DNS live.`,
    promptEn: `Read ${LLMS_URL} and use @indodomains/mcp to register a .indo.dev name and verify live DNS resolution.`,
    mcpSnippet: `npx -y @indodomains/mcp`,
    skillsSnippet: `curl -s ${LLMS_URL}\ncurl -s ${SKILLS_URL}`,
    restSnippet: `curl -s "https://whois.indo.dev/namaproyek.indo.dev?live=1"`,
  },
  {
    id: 'openclaw',
    name: 'OpenClaw',
    logo: '/brands/openclaw.svg',
    mcpPath: 'Skill URL / OpenClaw',
    promptId: `Muat panduan ${LLMS_URL} & ${SKILLS_URL} lalu daftarkan nama .indo.dev untuk proyek ini dan pantau status DNS lewat whois.indo.dev.`,
    promptEn: `Load ${LLMS_URL} & ${SKILLS_URL}, register a .indo.dev name for this project, and verify live DNS via whois.indo.dev.`,
    mcpSnippet: `openclaw mcp add indo-domains ${MCP_URL}`,
    skillsSnippet: `curl -s ${LLMS_URL}\ncurl -s ${SKILLS_URL}`,
    restSnippet: `curl -s "https://registry.openindo.com/openapi.json"`,
  },
  {
    id: 'gemini',
    name: 'Gemini',
    logo: '/brands/gemini.png',
    mcpPath: 'Terminal (Gemini CLI)',
    promptId: `Baca ${LLMS_URL}. Tambahkan server MCP indo-domains, cek ketersediaan nama .indo.dev untuk proyek ini, lalu daftarkan dan atur DNS otomatis (atau kirim link klaim https://openindo.com/dev/?claim=<slug>).`,
    promptEn: `Read ${LLMS_URL}. Add the indo-domains MCP server, check .indo.dev availability for this project, register it, and configure DNS automatically (or share https://openindo.com/dev/?claim=<slug>).`,
    mcpSnippet: `gemini mcp add --transport http indo-domains ${MCP_URL}`,
    skillsSnippet: `curl -s ${LLMS_URL}\ncurl -s ${SKILLS_URL}`,
    restSnippet: `curl -s "https://registry.openindo.com/api/check?name=namaproyek.indo.dev"`,
  },
];

const MODES = [
  { id: 'prompt', label: 'Prompt' },
  { id: 'mcp', label: 'MCP' },
  { id: 'cli', label: 'CLI (npx)' },
  { id: 'sandbox', label: 'Sandbox / CI' },
  { id: 'skills', label: 'llms.txt & skills.md' },
  { id: 'rest', label: 'REST API' },
];

const CLI_SNIPPET = `# Jalankan langsung tanpa clone (Node 18+, zero runtime dependency)
npx github:openindo/openindo.com check proyekku
npx github:openindo/openindo.com whois yourapp.indo.dev
npx github:openindo/openindo.com free postgres
npx github:openindo/openindo.com preset vercel
npx github:openindo/openindo.com mcp claude`;

const SANDBOX_SNIPPET = `# Cek ketersediaan & buat link handoff dari sandbox / CI mana pun
curl -s "https://registry.openindo.com/api/check?name=preview-app.indo.dev"

# Arahkan DNS preview sandbox otomatis (lihat github.com/openindo/openindo.com/tree/main/examples)
INDO_DOMAINS_API_KEY=$INDO_DOMAINS_API_KEY \\
  node examples/codex-sandbox-preview/preview-dns.mjs point preview-app CNAME preview.example.app`;

export default function OpenIndoAgentCard({ compact = false, heading = true }) {
  const { isEn, t } = useBahasa();
  const [clientId, setClientId] = useState('claude');
  const [mode, setMode] = useState('prompt');
  const [copiedKey, setCopiedKey] = useState('');

  const client = CLIENTS.find((c) => c.id === clientId) || CLIENTS[0];
  const code =
    mode === 'prompt' ? (isEn ? client.promptEn : client.promptId)
    : mode === 'mcp' ? client.mcpSnippet
    : mode === 'cli' ? CLI_SNIPPET
    : mode === 'sandbox' ? SANDBOX_SNIPPET
    : mode === 'skills' ? client.skillsSnippet
    : client.restSnippet;

  const stagePath =
    mode === 'prompt' ? (isEn ? `Paste into ${client.name} chat` : `Tempel ke chat ${client.name}`)
    : mode === 'mcp' ? client.mcpPath
    : mode === 'cli' ? 'github.com/openindo/openindo.com · bin/openindo.mjs'
    : mode === 'sandbox' ? 'github.com/openindo/openindo.com/tree/main/examples'
    : mode === 'skills' ? 'https://openindo.com/llms.txt · /skills.md'
    : 'https://registry.openindo.com · whois.indo.dev';

  function copy(key, text) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    }).catch(() => {});
  }

  return (
    <section className="yc-agent-sec" aria-label={t('Hubungkan .indo.dev ke AI Agent', 'Connect .indo.dev to AI Agents')}>
      {heading && (
        <div className="yc-agent-head">
          <span className="rs-pill" style={{ marginBottom: 14 }}>
            <span className="rs-pill-badge">MCP</span>
            {t('Siap untuk agen AI & terminal', 'Ready for AI agents & terminal')}
          </span>
          <h2 className="oi-sec-title">{t('Hubungkan .indo.dev ke AI Agent kamu', 'Connect .indo.dev to your AI Agent')}</h2>
          <p className="oi-sec-sub yc-agent-sub">
            {t(
              'Biar agen AI-mu sendiri yang mengecek nama, mendaftarkan domain lewat indo.domains, memasang record DNS, dan mengecek statusnya.',
              'Let your AI agent search availability, register domains via indo.domains, configure DNS records, and verify live status automatically.'
            )}
          </p>
        </div>
      )}

      <div className={`yc-agent-card${compact ? ' is-compact' : ''}`}>
        <div className="yc-agent-top">
          <div className="yc-agent-meta">
            <span className="yc-agent-pill">
              <span className="dev-dot" />
              <span>MCP Server + REST API</span>
              <span className="yc-dot-sep">·</span>
              <span>powered by indo.domains</span>
            </span>
            <button
              type="button"
              className="yc-url-chip mono"
              onClick={() => copy('url', MCP_URL)}
              title={t('Salin endpoint MCP', 'Copy MCP endpoint')}
            >
              <span>{MCP_URL}</span>
              <span>{copiedKey === 'url' ? t('Tersalin', 'Copied') : t('Salin', 'Copy')}</span>
            </button>
          </div>

          <div className="yc-client-strip" role="tablist" aria-label={t('Pilih aplikasi AI Agent', 'Select AI Agent app')}>
            {CLIENTS.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={clientId === c.id}
                className={`yc-client-btn${clientId === c.id ? ' is-active' : ''}`}
                onClick={() => setClientId(c.id)}
              >
                <img className="yc-client-icon" src={c.logo} alt={c.name} width={20} height={20} />
                <span className="yc-client-name">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="yc-agent-stage">
          <div className="yc-stage-bar">
            <div className="yc-mode-tabs" role="tablist" aria-label={t('Pilih metode integrasi', 'Select integration mode')}>
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === m.id}
                  className={`yc-mode-btn${mode === m.id ? ' is-active' : ''}`}
                  onClick={() => setMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <span className="yc-stage-path mono">{stagePath}</span>
          </div>

          <pre className="yc-stage-pre"><code>{code}</code></pre>

          <div className="yc-stage-foot">
            <div className="yc-foot-left">
              <button
                type="button"
                className="yc-copy-cta"
                onClick={() => copy('code', code)}
              >
                {copiedKey === 'code'
                  ? t('Tersalin ke clipboard', 'Copied to clipboard')
                  : isEn ? `Copy for ${client.name}` : `Salin untuk ${client.name}`}
              </button>
              <span className="yc-foot-hint">
                {t('Tanpa konfigurasi rumit. Akun OpenIndo dan indo.domains sama.', 'Zero complex setup. Your OpenIndo and indo.domains accounts are unified.')}
              </span>
            </div>

            <div className="yc-foot-links">
              <a className="yc-foot-link" href="/skills.md">skills.md</a>
              <a className="yc-foot-link" href="https://registry.openindo.com/openapi.json" target="_blank" rel="noopener">OpenAPI 3.1</a>
              <a className="yc-foot-link" href="/dev/whois/">WHOIS &amp; RDAP</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
