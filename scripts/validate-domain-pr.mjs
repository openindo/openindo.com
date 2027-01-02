#!/usr/bin/env node
/**
 * Validates OpenIndo GitOps domain PR files in domains/<name>.json.
 * Pure Node 20 ESM (zero external dependencies).
 *
 * Usage:
 *   node scripts/validate-domain-pr.mjs [file1.json file2.json ...]
 *
 * Optional env in GitHub Actions PR:
 *   PR_AUTHOR=<github-login>
 *   MAINTAINERS=kwkuh
 */
import fs from 'node:fs';
import path from 'node:path';

const DOMAINS_DIR = path.resolve('domains');
const IGNORED = new Set(['index.json', 'schema.json']);
const ALLOWED_TOP_KEYS = new Set(['description', 'repo', 'owner', 'record']);
const ALLOWED_OWNER_KEYS = new Set(['username', 'email']);
const ALLOWED_RECORD_KEYS = new Set(['CNAME', 'A', 'AAAA', 'TXT', 'MX', 'NS']);
const BLOCKED_WORDS = ['judol', 'slotgacor', 'gacor', 'togel', 'casino', 'poker', 'phish', 'scam', 'bokep', 'porn'];
const MAINTAINERS = new Set(
  String(process.env.MAINTAINERS || 'kwkuh')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
);
const PR_AUTHOR = String(process.env.PR_AUTHOR || '').trim().toLowerCase();

const IPV4_RE = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const HOST_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const GH_USER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

function isPrivateIpv4(ip) {
  return (
    ip.startsWith('10.') ||
    ip.startsWith('127.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('169.254.') ||
    ip.startsWith('0.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
}

function validateFile(filePath) {
  const errs = [];
  const base = path.basename(filePath);
  if (IGNORED.has(base)) return errs;

  if (!base.endsWith('.json')) {
    errs.push(`File must end with .json: ${base}`);
    return errs;
  }

  const label = base.slice(0, -5);
  if (!/^[a-z0-9][a-z0-9-]{3,61}[a-z0-9]$/.test(label)) {
    errs.push(`Invalid subdomain name "${label}": must be 5-63 chars, lowercase a-z, 0-9, or hyphen (no leading/trailing hyphen).`);
  }
  if (label.includes('--')) {
    errs.push(`Invalid subdomain name "${label}": consecutive hyphens (--) are not allowed.`);
  }
  for (const w of BLOCKED_WORDS) {
    if (label.includes(w)) {
      errs.push(`Subdomain "${label}" violates OpenIndo Acceptable Use Policy.`);
      break;
    }
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    errs.push(`Invalid JSON syntax: ${e.message}`);
    return errs;
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    errs.push('Root JSON value must be an object.');
    return errs;
  }

  for (const k of Object.keys(data)) {
    if (!ALLOWED_TOP_KEYS.has(k)) errs.push(`Unknown top-level key "${k}".`);
  }

  if (typeof data.description !== 'string' || data.description.trim().length < 5 || data.description.length > 160) {
    errs.push('"description" must be a string between 5 and 160 characters.');
  }

  if (data.repo !== undefined) {
    if (typeof data.repo !== 'string' || !data.repo.startsWith('https://')) {
      errs.push('"repo" must start with https://.');
    }
  }

  if (!data.owner || typeof data.owner !== 'object' || Array.isArray(data.owner)) {
    errs.push('"owner" must be an object with "username".');
  } else {
    for (const k of Object.keys(data.owner)) {
      if (!ALLOWED_OWNER_KEYS.has(k)) errs.push(`Unknown owner key "${k}".`);
    }
    if (typeof data.owner.username !== 'string' || !GH_USER_RE.test(data.owner.username)) {
      errs.push('"owner.username" must be a valid GitHub username.');
    } else if (PR_AUTHOR && !MAINTAINERS.has(PR_AUTHOR) && data.owner.username.toLowerCase() !== PR_AUTHOR) {
      errs.push(`Ownership mismatch: "owner.username" (${data.owner.username}) must match PR author (${PR_AUTHOR}).`);
    }
  }

  const rec = data.record;
  if (!rec || typeof rec !== 'object' || Array.isArray(rec) || Object.keys(rec).length === 0) {
    errs.push('"record" must be a non-empty object with at least one DNS record.');
    return errs;
  }

  for (const k of Object.keys(rec)) {
    if (!ALLOWED_RECORD_KEYS.has(k)) errs.push(`Unsupported DNS record type "${k}".`);
  }

  if (rec.CNAME && (rec.A || rec.AAAA || rec.MX || rec.NS)) {
    errs.push('RFC 1034 conflict: CNAME cannot be combined with A, AAAA, MX, or NS on the apex.');
  }

  if (rec.CNAME !== undefined) {
    if (typeof rec.CNAME !== 'string' || !HOST_RE.test(rec.CNAME) || rec.CNAME.toLowerCase().includes('localhost')) {
      errs.push(`Invalid CNAME target "${rec.CNAME}".`);
    }
  }

  if (rec.A !== undefined) {
    if (!Array.isArray(rec.A) || !rec.A.length || rec.A.length > 8) {
      errs.push('"record.A" must be an array of 1 to 8 IPv4 addresses.');
    } else {
      for (const ip of rec.A) {
        if (typeof ip !== 'string' || !IPV4_RE.test(ip) || isPrivateIpv4(ip)) {
          errs.push(`Invalid or private IPv4 address "${ip}".`);
        }
      }
    }
  }

  if (rec.AAAA !== undefined) {
    if (!Array.isArray(rec.AAAA) || !rec.AAAA.length || rec.AAAA.length > 8) {
      errs.push('"record.AAAA" must be an array of 1 to 8 IPv6 addresses.');
    } else {
      for (const ip of rec.AAAA) {
        if (typeof ip !== 'string' || !ip.includes(':') || ip === '::1') {
          errs.push(`Invalid IPv6 address "${ip}".`);
        }
      }
    }
  }

  if (rec.NS !== undefined) {
    if (!Array.isArray(rec.NS) || rec.NS.length < 2 || rec.NS.length > 4) {
      errs.push('"record.NS" must be an array of 2 to 4 nameserver hostnames.');
    } else {
      for (const ns of rec.NS) {
        if (typeof ns !== 'string' || !HOST_RE.test(ns)) {
          errs.push(`Invalid NS hostname "${ns}".`);
        }
      }
    }
  }

  if (rec.MX !== undefined) {
    if (!Array.isArray(rec.MX) || !rec.MX.length || rec.MX.length > 6) {
      errs.push('"record.MX" must be an array of 1 to 6 mail hostnames.');
    } else {
      for (const mx of rec.MX) {
        if (typeof mx !== 'string' || !HOST_RE.test(mx)) {
          errs.push(`Invalid MX hostname "${mx}".`);
        }
      }
    }
  }

  if (rec.TXT !== undefined) {
    const list = typeof rec.TXT === 'string' ? [rec.TXT] : rec.TXT;
    if (!Array.isArray(list) || !list.length || list.length > 10) {
      errs.push('"record.TXT" must be a non-empty string or array of up to 10 strings.');
    } else {
      for (const val of list) {
        if (typeof val !== 'string' || !val.trim() || val.length > 512) {
          errs.push('Each TXT value must be 1 to 512 characters.');
        }
      }
    }
  }

  return errs;
}

const cliFiles = process.argv.slice(2).filter((f) => f.endsWith('.json'));
const targets = cliFiles.length
  ? cliFiles.map((f) => path.resolve(f))
  : fs.existsSync(DOMAINS_DIR)
    ? fs.readdirSync(DOMAINS_DIR).filter((f) => f.endsWith('.json') && !IGNORED.has(f)).map((f) => path.join(DOMAINS_DIR, f))
    : [];

let totalErrors = 0;
for (const file of targets) {
  if (!fs.existsSync(file)) continue;
  const errs = validateFile(file);
  if (errs.length) {
    totalErrors += errs.length;
    console.error(`FAIL ${path.relative(process.cwd(), file)}:`);
    for (const e of errs) console.error(`  - ${e}`);
  } else {
    console.log(`PASS ${path.relative(process.cwd(), file)}`);
  }
}

if (totalErrors > 0) {
  console.error(`\nDomain PR validation failed with ${totalErrors} error(s).`);
  process.exit(1);
}
console.log(`\nValidated ${targets.length} domain file(s) with 0 errors.`);
