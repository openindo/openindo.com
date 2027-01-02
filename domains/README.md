# OpenIndo `.indo.dev` GitOps Registry (`domains/`)

Register or manage your free `.indo.dev` subdomain directly via a GitHub Pull Request.

Every merged PR adds you as an official contributor to `openindo/openindo.com` and marks your site as a verified community build on [openindo.com/explore](https://openindo.com/explore/).

## How to Submit via Pull Request

1. **Star & Fork** [`openindo/openindo.com`](https://github.com/openindo/openindo.com).
2. Create a file at `domains/<your-name>.json` (lowercase letters, numbers, hyphens, minimum 5 characters).
3. Add your GitHub username and DNS target:

```json
{
  "description": "Portfolio and open-source projects",
  "repo": "https://github.com/your-username/your-project",
  "owner": {
    "username": "your-username"
  },
  "record": {
    "CNAME": "your-project.pages.dev"
  }
}
```

### Supported DNS Record Types

- **`CNAME`**: `"your-app.vercel.app"`, `"your-site.pages.dev"`, `"your-site.netlify.app"`, `"your-app.up.railway.app"`, `"your-app.onrender.com"`
- **`A`**: `["185.199.108.153", "185.199.109.153", "185.199.110.153", "185.199.111.153"]` (GitHub Pages or VPS IPv4)
- **`AAAA`**: `["2606:50c0:8000::153"]`
- **`TXT`**: `"vc-domain-verify=..."` or array of strings
- **`MX`**: `["mx1.example.com"]`
- **`NS`**: `["ns1.example.com", "ns2.example.com"]` (Custom Nameservers)

4. Test locally (optional):

```bash
node scripts/validate-domain-pr.mjs domains/<your-name>.json
```

5. Open a **Pull Request** to `main`. GitHub Actions will automatically validate your JSON schema, DNS syntax, ownership (`owner.username` must match your GitHub username), and anti-abuse policy.

## Rules & Legal Compliance

- Minimum **5 characters** for free `.indo.dev` names (`a-z`, `0-9`, `-`).
- Your `owner.username` must match the GitHub account opening the PR.
- No private/loopback IP addresses (`127.0.0.1`, `10.x`, `192.168.x`, `localhost`).
- All `.indo.dev` domains are subject to the [OpenIndo Acceptable Use Policy & Anti-Abuse Policy](../policies/) and Indonesian law (UU ITE / UU PDP). Phishing, fraud, online gambling, hate speech, malware, and illegal content are strictly prohibited and will be immediately suspended (`serverHold`).
