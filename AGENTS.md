# openindo.com

Open-source developer infrastructure, `.indo.dev` community registry portal, CLI, and developer directories for Indonesia ([openindo.com](https://openindo.com)).

- **Web Portal**: Next.js 14 App Router (`output: 'export'`, static build in `out/`). Routes: `/`, `/dev`, `/dashboard`, `/wall`, `/free`, `/open-source`, `/card`.
- **Zero-Dependency CLI**: `bin/openindo.mjs` (`check`, `whois`, `rdap`, `showcase`, `free`, `preset`, `mcp`). Runtime `dependencies` in `package.json` stay empty (`{}`); web build packages live in `devDependencies`.
- **Community Data**:
  - Free-tier catalog: `catalog/<category>/<id>.yml`, official logos in `public/logos/<id>.png|svg`.
  - Nusantara Wall: `wall/<github-username>.yml`.
  - Indonesian Open Source: `open-source/<owner>--<repo>.yml`.
- **AI Agent Discovery**: `public/llms.txt`, `public/skills.md`, and `docs/mcp-and-agents.md`.
- **Conventions**: English URL slugs, no em-dash (U+2014), outbound links go through `utm()` in `lib/site.js`, dark/light theme stored in `oi_tema`.

```bash
npm ci
npm test        # node --test tests/*.test.mjs (CLI, freshness auditor, SVG XML)
npm run check   # validate catalog/, wall/, and open-source/ YAML schemas
npm run dev     # http://localhost:4988
NEXT_PUBLIC_REPO_PUBLIC=1 npm run build
```

Internal deployment notes are intentionally excluded from this public repository.
