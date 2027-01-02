# Acceptable Use Policy (AUP) for `.indo.dev`

**Effective Date:** January 2, 2027  
**Version:** 1.1  
**Applies To:** All `.indo.dev` domain registrants, DNS records, Developer Wall profiles, and OpenIndo services operated with founding registrar partner [indo.domains](https://indo.domains/).  
**Bahasa Indonesia:** [KEBIJAKAN_PENGGUNAAN.id.md](KEBIJAKAN_PENGGUNAAN.id.md)

---

## 1. Purpose

OpenIndo operates `.indo.dev` as a free, open-source developer domain extension for builders, students, open-source maintainers, and indie makers. To protect the developer community, the public, and the reputation of `.indo.dev` across browsers, security vendors, and internet infrastructure, every registrant must comply with this Acceptable Use Policy (AUP) and applicable Indonesian law (including UU ITE and UU No. 27 Tahun 2022 on Personal Data Protection / UU PDP).

By registering or managing any `.indo.dev` domain, you agree to be bound by this policy.

---

## 2. Strictly Prohibited Uses (Zero Tolerance)

The following activities are **strictly prohibited** on any `.indo.dev` domain, subdomain, redirect, or DNS record:

1. **Fraud, Phishing, and Social Engineering**
   - Fake login pages, credential harvesting, impersonation of banks, e-wallets, payment gateways, government agencies, telecom operators, or well-known brands.
   - Financial scams, fake giveaways, investment fraud, and deceptive checkout or QRIS tampering pages.
2. **Online Gambling (Judol) and Illegal Betting**
   - Online casinos, slot sites, illegal betting platforms, affiliate landing pages, doorway pages, SEO spam, or redirects promoting gambling.
3. **Hate Speech, SARA, Harassment, and Extremism**
   - Content inciting hatred, discrimination, or violence based on ethnicity, religion, race, or inter-group identity (SARA).
   - Doxxing, non-consensual sharing of personal data, targeted harassment, defamation, or promotion of terrorism and violence.
4. **Malware, Cyberattacks, and Infrastructure Abuse**
   - Hosting or distributing malware, ransomware, trojans, spyware, phishing kits, exploit payloads, or command-and-control (C2) servers.
   - Botnet infrastructure, DDoS amplification, unauthorized vulnerability scanning, or bulk unsolicited email (spam).
5. **Illegal Content and Exploitation**
   - Child Sexual Abuse Material (CSAM) or any form of child exploitation (reported immediately to relevant authorities).
   - Pornography, trafficking, narcotics, illegal weapons, stolen credentials, or any content prohibited under Indonesian law.
6. **Trademark Infringement and Abusive Registration**
   - Registering domains in bad faith to impersonate trademarks, public institutions, or other developers (typosquatting or brand impersonation).
   - Automated bulk hoarding or bot-farm registrations intended to abuse free developer quotas.

---

## 3. Proactive Safeguards & Automated Filtering

OpenIndo maintains automated registrar-style safeguards to prevent abuse before it goes live:

- **Reserved & Blocked Naming Rules:** System labels (`www`, `api`, `app`, `mail`, `ns1`, `ns2`, `auth`, `whois`, `rdap`, `admin`, `openindo`), bank/e-wallet names, government institution names, gambling keywords, and high-risk phishing patterns (`login`, `verify`, `secure`, `claim`, etc.) are blocked or reserved.
- **Account Verification:** Registrations require authenticated accounts (Google / GitHub verification) and rate limits to stop automated bot farms.
- **Continuous Moderation Queue:** Live domains are monitored via OpenIndo's moderation console and public community reporting.

---

## 4. Enforcement & Registrar-Style Actions

OpenIndo reserves the right to investigate and take immediate action against any `.indo.dev` domain suspected of violating this policy, without prior notice in urgent cases:

| Severity Tier | Violations Covered | Action Taken | Target SLA |
| :--- | :--- | :--- | :--- |
| **Tier 1 (Emergency)** | Phishing, active fraud, malware/C2, online gambling (judol), CSAM, imminent harm | Immediate **`serverHold`** (DNS records removed / resolution suspended) + account suspension | **< 6 hours** (max 24 hours) |
| **Tier 2 (Standard)** | Brand/trademark impersonation, SARA / hate speech, spam, abusive redirects | Review and **`serverHold`** or 24-hour notice to cure | **24 to 72 hours** |
| **Tier 3 (Repeat / Severe)** | Repeat offenders, bot-farm accounts, evasion of prior takedowns | Permanent account ban, revocation of all `.indo.dev` domains, permanent label blocklist | Immediate upon confirmation |

Actions use standard registry lifecycle statuses (`serverHold`, `clientHold`, revocation) and are logged internally for auditability.

---

## 5. Appeals Process

If you believe your `.indo.dev` domain was suspended in error:

1. Email **`abuse@openindo.com`** within **14 calendar days** of the suspension notice.
2. Include your domain name, account email / GitHub username, and clear evidence explaining why the domain complies with this policy (or confirming that compromised content has been cleaned up).
3. Maintainers will review appeals within **5 business days**.

---

## 6. Privacy, WHOIS/RDAP Redaction, and Legal Cooperation

- Public WHOIS (`whois.indo.dev`) and RDAP (`rdap.indo.dev`) redact personal registrant data (`REDACTED FOR PRIVACY`) in accordance with RFC 9537 and Indonesia's UU PDP.
- OpenIndo cooperates with legitimate takedown requests and lawful inquiries from Indonesian authorities (including Komdigi, BSSN, and law enforcement) as well as recognized security and anti-abuse organizations (such as Google Safe Browsing, PhishTank, Netcraft, VirusTotal, and Cloudflare Trust & Safety).

---

## 7. Reporting Violations

See [ABUSE_AND_TAKEDOWN.md](ABUSE_AND_TAKEDOWN.md) or submit a report immediately at:

- **Web Form:** https://openindo.com/dev/report/
- **Email:** `abuse@openindo.com`
