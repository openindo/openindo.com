// Terjemahan dinamis untuk perk dari API, kategori katalog, tipe layanan, dan topik open-source.

const PERK_EN = {
  'indo-domains': {
    deskripsi: 'Indonesian domain platform ready for dashboard & AI agents. Pick a name, claim, and go live in minutes.',
    strip: '10 free first-year .my.id, .web.id, .biz.id domains',
  },
  pulaudomain: {
    deskripsi: 'Short premium domain names, mostly single words. OpenIndo members get special pricing and instant transfer to your account.',
    strip: 'Curated premium .my.id, .web.id, .biz.id domains for Rp15,000 for members',
  },
  'ai-co-id': {
    deskripsi: 'A growing suite of AI products for Indonesian businesses and teams. One home for work assistants, automation, and local AI tools.',
    strip: 'Featured Indonesian AI ecosystem partner · Explore the AI.co.id suite',
  },
  'jarvis-md': {
    deskripsi: 'AI agent workspace and control layer built for modern developer workflows.',
    strip: 'AI agent ecosystem partner · jarvis.md',
  },
  'opendomain-id': {
    deskripsi: 'Open association for domain infrastructure, digital identity, and the Indonesian developer ecosystem.',
    strip: 'Open Indonesian domain infrastructure association',
  },
  'open-domain-com': {
    deskripsi: '108 free open-source domain intelligence tools in your browser, CLI, Cloud API, and 24 MCP tools: RDAP, WHOIS, DNS, DNSSEC, TLS, and ASN.',
    strip: '108 free open-source domain tools & 24 MCP tools',
  },
  wafast: {
    deskripsi: 'Multi-device WhatsApp gateway, shared team inbox, multi-LLM AI routing, plus REST API and Hosted MCP.',
    strip: 'WhatsApp Gateway, Team Inbox & Multi-LLM API',
  },
  'a-i-sh': {
    deskripsi: 'The AI domain registrar built for agents. Register once and get .a-i.sh (prod) and .a-i.st (sandbox) with managed DNS, instant rebind API, and MCP.',
    strip: '1 registration = .a-i.sh + .a-i.st + native MCP',
  },
  mosyen: {
    deskripsi: 'Turn one sentence into a narrated motion video complete with script, natural AI voiceover, captions, and sound mix.',
    strip: 'Make narrated motion videos from one sentence',
  },
  pabrikvideo: {
    deskripsi: 'AI video production system for Claude, Antigravity, Cursor, and Codex. Turn prompts into ready-to-post 9:16 & 16:9 videos with 200+ styles.',
    strip: '200+ AI video styles, one-time payment without subscription',
  },
  claudecodemotion: {
    deskripsi: 'Local motion video engine for Claude Code, Claude Desktop, Antigravity, Cursor, and Codex with 200+ styles, voiceover, and frame-accurate captions.',
    strip: 'Local 9:16 & 16:9 MP4 rendering, lifetime access',
  },
};

export function translatePerk(p, isEn) {
  if (!isEn || !p) return p;
  const ov = PERK_EN[p.slug];
  if (!ov) return p;
  return {
    ...p,
    deskripsi: ov.deskripsi || p.deskripsi,
    strip: ov.strip || p.strip,
  };
}

export const CATALOG_TYPES_EN = {
  'free-tier': 'Free tier',
  credits: 'Credits',
  'open-source': 'Open source',
  free: 'Free',
  trial: 'Trial',
};

export const CATALOG_CAT_EN = {
  ai: { label: 'AI & LLMs', desc: 'Free API tiers, inference credits, and developer sandboxes for AI apps.' },
  hosting: { label: 'Hosting & Edge', desc: 'Static, serverless, and edge hosting with generous free tiers.' },
  database: { label: 'Databases', desc: 'Managed SQL, NoSQL, vector, and key-value databases with free plans.' },
  auth: { label: 'Auth & Identity', desc: 'Authentication, SSO, and user management with free developer tiers.' },
  email: { label: 'Email & Messaging', desc: 'Transactional email, SMTP relays, and messaging APIs.' },
  storage: { label: 'Storage & Media', desc: 'Object storage, image CDNs, and media optimization services.' },
  monitoring: { label: 'Monitoring & Logs', desc: 'Error tracking, uptime alerts, and observability tools.' },
  analytics: { label: 'Analytics', desc: 'Web and product analytics with privacy-friendly free plans.' },
  design: { label: 'Design & UI', desc: 'Design tools, icons, fonts, and component resources.' },
  devtools: { label: 'DevTools & CI', desc: 'Code hosting, CI/CD pipelines, tunnels, and developer utilities.' },
  domains: { label: 'Domains & DNS', desc: 'DNS hosting, subdomains, and domain tools.' },
  search: { label: 'Search', desc: 'Full-text and vector search engines with free developer plans.' },
  payments: { label: 'Payments', desc: 'Payment gateways, billing, and local checkout infrastructure.' },
  cms: { label: 'CMS & Content', desc: 'Headless CMS and content backends with free starter tiers.' },
  queue: { label: 'Queues & Cron', desc: 'Background jobs, scheduled tasks, and workflow runners.' },
  security: { label: 'Security', desc: 'Secrets management, WAF, SSL, and vulnerability scanners.' },
  cloud: { label: 'Cloud & VPS', desc: 'Cloud credits and always-free compute tiers.' },
  testing: { label: 'Testing & QA', desc: 'Browser testing, API mocking, and load testing tools.' },
  mobile: { label: 'Mobile', desc: 'Mobile build, push notification, and app distribution tools.' },
  indonesia: { label: 'Indonesian Services', desc: 'Local Indonesian APIs, developer perks, and infrastructure.' },
};

export function translateCategory(c, isEn) {
  if (!isEn || !c) return c;
  const ov = CATALOG_CAT_EN[c.slug];
  if (!ov) return c;
  return { ...c, label: ov.label, desc: ov.desc };
}

export const OS_TOPICS_EN = {
  api: 'APIs & Data',
  backend: 'Backend',
  frontend: 'Frontend',
  mobile: 'Mobile',
  data: 'Data & Region',
  devtools: 'DevTools',
  ai: 'AI & Data Science',
  payment: 'Payments',
  laravel: 'Laravel & PHP',
  ui: 'UI & Frontend',
  cli: 'CLI & DevTools',
  infra: 'Infra',
  lainnya: 'Other',
};
