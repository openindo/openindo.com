# Abuse Reporting, Takedown & Transparency Policy

**Effective Date:** January 2, 2027  
**Version:** 1.1  
**Policy Parent:** [ACCEPTABLE_USE_POLICY.md](ACCEPTABLE_USE_POLICY.md) | [KEBIJAKAN_PENGGUNAAN.id.md](KEBIJAKAN_PENGGUNAAN.id.md)

---

## 1. How to Report Abuse

Anyone (developers, citizens, brands, security researchers, or authorities) can report an abusive `.indo.dev` domain through:

1. **Web Abuse Form (Fastest):** https://openindo.com/dev/report/
2. **Dedicated Abuse Email:** `abuse@openindo.com`
3. **Security Advisories (Platform Bugs Only):** https://github.com/openindo/openindo.com/security/advisories/new

Please **do not** post personal data (KTP, phone numbers, private addresses) of reporters or victims in public GitHub issues.

---

## 2. Information to Include for Faster Takedown

To help us verify and suspend abusive domains quickly, please include:

- **Target domain / full URL** (e.g., `example.indo.dev/login`)
- **Violation category** (phishing/scam, online gambling/judol, malware, SARA/hate speech, trademark impersonation, illegal content)
- **Evidence** (screenshot, page archive, redirect target, email header, or security scanner link such as VirusTotal / urlscan.io)
- **Timestamp** when observed (WIB / UTC)

---

## 3. Response & Takedown SLA

| Category | Acknowledgment | Verification & Action (`serverHold`) |
| :--- | :--- | :--- |
| **Emergency** (phishing, active scam, malware, judol, CSAM) | Within **6 hours** | **< 6 hours** target (max **24 hours**) |
| **Standard** (brand impersonation, SARA, spam, abusive redirects) | Within **24 hours** | **24 to 72 hours** |
| **Official Authority / CERT Notice** (Komdigi, BSSN, Police, CSIRT) | Priority queue | Expedited handling per applicable Indonesian law |

---

## 4. What Happens During a Takedown

1. **Triage & Evidence Check:** Maintainers verify the live target, DNS records, and redirect chain.
2. **Immediate `serverHold`:** Confirmed violations have their DNS records suspended immediately so the domain stops resolving.
3. **Account Review:** The registrant account is notified; deliberate or repeat abusers are permanently banned and all associated abusive domains are revoked.
4. **Blocklist Preservation:** Revoked abusive labels are placed on a permanent blocklist so they cannot be re-registered for abuse.

---

## 5. Transparency Commitment

To maintain public trust in `.indo.dev` as an open-source developer registry:

- OpenIndo publishes its abuse policies and enforcement procedures openly in this repository (`policies/`).
- Aggregate moderation statistics (number of reports received, confirmed `serverHold` actions by category, and average response time) will be published periodically without disclosing private personal data (in compliance with UU PDP).
