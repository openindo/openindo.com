# Public Blocklist & Moderation Transparency Log

Auto-synced from the live OpenIndo registry (`https://openindo.com/api/openindo/transparency`). Do not edit manually.

> **Privacy Notice (UU PDP & RFC 9537):** This log contains **zero personal data** (no registrant names, emails, or IP addresses). Only aggregate counts, active pre-registration block rules, and publicly suspended (`serverHold`) domain labels are listed.

## Live Protection Summary (Policy v1.1)

| Metric | Live Count |
| :--- | :---: |
| **Total Active Protection & Block Rules** | **142,258** |
| Reserved & Protected Dictionary Labels | 141,784 |
| Exact Forbidden Brand / Bank / Gov Labels | 423 |
| Active Anti-Phishing / Judol / Illegal Pattern Rules | 51 |
| Suspended / `serverHold` Domains Logged | 0 |
| Explicit AUP Consents Logged (since v1.1) | 0 |

- **Machine-readable JSON:** [`policies/blocklist.json`](blocklist.json)
- **Report an abusive domain (`< 6h` emergency SLA):** https://openindo.com/dev/report/ or `abuse@openindo.com`

## Suspended / `serverHold` Domains (0)

| Domain | Status | Category / Reason | Date |
| :--- | :---: | :--- | :---: |
| – | – | No suspended domains recorded yet | – |

## Active Blocked Substring Patterns (51)

Any registration attempt matching these anti-phishing, online gambling (judol), illegal lending (pinjol), social-aid scam (bansos), banking impersonation, or illegal content patterns is automatically rejected before registration:

`login`, `signin`, `signup`, `secure`, `verify`, `verifikasi`, `aktivasi`, `update-?akun`, `wallet`, `bonus`, `claim`, `klaim`, `hadiah`, `undian`, `airdrop`, `recovery`, `unlock`, `support-?center`, `customer-?service`, `cs-?resmi`, `resmi`, `slot-?gacor`, `gacor`, `maxwin`, `slot88`, `sbobet`, `mahjong-?ways`, `pragmatic`, `scatter`, `kasino`, `casino`, `judol`, `togel`, `pinjol`, `bansos`, `cekbansos`, `prakerja`, `bantuan-?sosial`, `dana-?kaget`, `mybca`, `brimo`, `livin`, `wondr`, `bokep`, `porno`, `porn`, `hentai`, `narkoba`, `sabu`, `phish`, `scam`

## Exact Protected Brand, Bank & Government Labels (423)

`acer`, `acid`, `adobe`, `adult`, `airasia`, `ajaib`, `akulaku`, `alibaba`, `allo`, `alodokter`, `alphabet`, `amazon`, `amd`, `amex`, `android`, `anteraja`, `anthropic`, `antigravity`, `apple`, `appstore`, `asn`, `asus`, `atlassian`, `audible`, `automattic`, `aws`, `axis`, `azure`, `baidu`, `bankindonesia`, `bareksa`, `bawaslu`, `bca`, `beacukai`, `bet`, `betting`, `bi`, `bibit`, `binance`, `bing`, `bisnis`, `bitbucket`, `biznet`, `biznetgio`, `bkn`, `blibli`, `blu`, `bluebird`, `bluesky`, `bmkg`, `bni`, `bokep`, `bpjs`, `bpjskesehatan`, `bpjstk`, `bps`, `bri`, `brimo`, `brin`, `bsi`, `bssn`, `btn`, `bukalapak`, `bumn`, `bun`, `bybit`, `bytedance`, `byu`, `canva`, `capcut`, `casino`, `chatgpt`, `chrome`, `cimb`, `cisco`, `citilink`, `claude`, `cloudflare`, `cloudkilat`, `cnbcindonesia`, `cnnindonesia`, `codex`, `cohere`, `coinbase`, `confluence`, `coolify`, `copilot`, `coretax`, `cpanel`, `cpns`, `crack`, `cratesjs`, `cursor`, `dailysocial`, `dana`, `danamon`, `datadog`, `ddos`, `debian`, `deepmind`, `deepseek`, `deno`, `detik`, `dewaweb`, `dicoding`, `digitalocean`, `dirjenpajak`, `discord`, `disney`, `djp`, `docker`, `doku`, `domainesia`, `dpd`, `dpr`, `dukcapil`, `dynadot`, `elastic`, `elevenlabs`, `epicgames`, `exabytes`, `facebook`, `figma`, `firebase`, `firefox`, `firstmedia`, `flip`, `flyio`, `gacor`, `garuda`, `gemini`, `github`, `gitlab`, `gmail`, `go`, `godaddy`, `goid`, `gojek`, `google`, `gopay`, `goto`, `gov`, `grab`, `grok`, `groq`, `hack`, `hacker`, `halodoc`, `hentai`, `heroku`, `hetzner`, `huawei`, `hubspot`, `huggingface`, `hulu`, `iana`, `ibm`, `icann`, `icloud`, `idcloudhost`, `im3`, `imigrasi`, `indihome`, `indodax`, `indosat`, `instagram`, `intel`, `intercom`, `ipad`, `iphone`, `jago`, `jagoanhosting`, `jenius`, `jira`, `jne`, `jnt`, `judi`, `judol`, `k8s`, `kai`, `kaskus`, `katadata`, `kejaksaan`, `kemdikbud`, `kemendagri`, `kemendikbud`, `kemenhan`, `kemenhub`, `kemenkes`, `kemenkeu`, `kemenlu`, `kemenparekraf`, `kementerian`, `kemkominfo`, `keretaapi`, `keygen`, `kilat`, `klikbca`, `komdigi`, `kominfo`, `kompas`, `kpk`, `kpu`, `kraken`, `kredivo`, `ktp`, `kubernetes`, `kumparan`, `lazada`, `lemon`, `lenovo`, `linear`, `linkaja`, `linkedin`, `linode`, `linux`, `lionair`, `liputan6`, `livin`, `lps`, `macos`, `mahkamah`, `mailchimp`, `malware`, `mandiri`, `mastercard`, `maxwin`, `maybank`, `mega`, `meta`, `microsoft`, `midjourney`, `midtrans`, `milid`, `minecraft`, `mistral`, `mkri`, `modal`, `mongodb`, `mozilla`, `mpr`, `mybca`, `myrepublic`, `mysql`, `namecheap`, `neobank`, `neon`, `netflix`, `netlify`, `nextjs`, `niagahoster`, `nintendo`, `nkri`, `nodejs`, `notion`, `npmjs`, `nude`, `nvidia`, `ocbc`, `office`, `ojk`, `okx`, `olympus`, `onlyfans`, `openai`, `oppo`, `oracle`, `outlook`, `ovo`, `oxygen`, `paddle`, `pajak`, `pancasila`, `pandi`, `panin`, `payoneer`, `paypal`, `pelni`, `pemda`, `pemerintah`, `pemilu`, `pemkab`, `pemkot`, `pemprov`, `permata`, `perplexity`, `pertamina`, `phishing`, `pinjol`, `pinterest`, `pintu`, `planetscale`, `playstation`, `plesk`, `pln`, `pluang`, `poker`, `polri`, `porkbun`, `porn`, `porno`, `posindonesia`, `postgres`, `pragmatic`, `presiden`, `prisma`, `proton`, `pypi`, `qris`, `qualcomm`, `qwords`, `railway`, `ransomware`, `reactjs`, `realme`, `reddit`, `redhat`, `redis`, `render`, `replicate`, `replit`, `resend`, `roblox`, `ruangguru`, `rumahweb`, `runway`, `salesforce`, `samsung`, `sap`, `sav`, `sbobet`, `scam`, `scatter`, `schid`, `seabank`, `sentry`, `setneg`, `sex`, `shopee`, `shopeepay`, `shopify`, `sicepat`, `signal`, `skype`, `slack`, `slot`, `slot88`, `slotgacor`, `smartfren`, `snapchat`, `sociolla`, `sony`, `spacex`, `spotify`, `sscasn`, `stability`, `starlink`, `steam`, `stockbit`, `stripe`, `supabase`, `svelte`, `tailwind`, `techinasia`, `telegram`, `telkom`, `telkomsel`, `tempo`, `tencent`, `tesla`, `threads`, `tiket`, `tiki`, `tiktok`, `tni`, `togel`, `together`, `tokocrypto`, `tokopedia`, `toshiba`, `toto`, `traveloka`, `trello`, `tri`, `tribun`, `triv`, `turso`, `twilio`, `twitch`, `twitter`, `ubuntu`, `upstash`, `valve`, `vercel`, `verisign`, `visa`, `vivo`, `vuejs`, `vultr`, `wapres`, `warez`, `whatsapp`, `whmcs`, `whop`, `windows`, `windsurf`, `wise`, `woocommerce`, `wordpress`, `x`, `xai`, `xbox`, `xcorp`, `xendit`, `xiaomi`, `xl`, `xlaxiata`, `xxx`, `youtube`, `zalora`, `zendesk`, `zeus`, `zoom`
