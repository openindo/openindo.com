#!/usr/bin/env node
import fs from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';

import {
  buildMessages, claimsOf, explain, judge, pageText, renderReport, selectBatch, updateEntry,
} from '../lib/catalog-refresh.mjs';
import { loadCatalog } from '../lib/catalog.mjs';

const PAGE_TIMEOUT_MS = 20000;
const MODEL_TIMEOUT_MS = 120000;
const MAX_RETRIES = 2;
const RETRY_BASE_SECONDS = 5;
const MAX_RETRY_SECONDS = 60;

class ModelError extends Error {}

const { CATALOG_AI_URL, CATALOG_AI_MODEL, CATALOG_AI_KEY } = process.env;

async function fetchPage(url) {
  const response = await fetch(url, {
    headers: { Accept: 'text/markdown, text/html;q=0.9', 'User-Agent': 'OpenIndo-Catalog-Refresh/1.0' },
    signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`source returned HTTP ${response.status}`);
  return pageText(await response.text());
}

async function askModel(messages, attempt = 0) {
  const response = await fetch(`${CATALOG_AI_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${CATALOG_AI_KEY}` },
    body: JSON.stringify({
      model: CATALOG_AI_MODEL,
      messages,
      response_format: { type: 'json_object' },
      temperature: 0,
    }),
    signal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
  }).catch((error) => {
    throw new ModelError(`model request failed: ${error.message}`);
  });
  if (response.ok) return (await response.json()).choices?.[0]?.message?.content;

  const retryable = response.status === 429 || response.status >= 500;
  const delay = Number(response.headers.get('retry-after')) || RETRY_BASE_SECONDS * 2 ** attempt;
  if (!retryable || attempt === MAX_RETRIES || delay > MAX_RETRY_SECONDS) {
    throw new ModelError(`model returned HTTP ${response.status}`);
  }
  await sleep(delay * 1000);
  return askModel(messages, attempt + 1);
}

async function audit(entry, today) {
  const raw = fs.readFileSync(entry.file, 'utf8');
  const claims = claimsOf(raw);
  const page = await fetchPage(entry.source);
  const reply = await askModel(buildMessages(entry.name, claims, page));
  const findings = judge(claims, reply, page);
  const outcomes = new Set(findings.map(({ outcome }) => outcome));

  if (outcomes.has('unsupported')) return { ...entry, status: 'review', reasons: explain(findings) };
  return {
    ...entry,
    findings,
    raw,
    updated: updateEntry(raw, findings, today),
    status: outcomes.has('changed') ? 'changed' : 'confirmed',
  };
}

function save(results) {
  const accepted = results.filter(({ updated }) => updated);
  for (const { file, updated } of accepted) fs.writeFileSync(file, updated);

  const { errors } = loadCatalog();
  return results.map((result) => {
    const prefix = `${result.file}: `;
    const reasons = errors.filter((error) => error.startsWith(prefix)).map((error) => error.slice(prefix.length));
    if (!result.updated || !reasons.length) return result;
    fs.writeFileSync(result.file, result.raw);
    return { ...result, status: 'review', reasons };
  });
}

async function main() {
  const { values: options } = parseArgs({
    options: {
      queue: { type: 'string', default: 'queue.json' },
      report: { type: 'string', default: 'report.md' },
      batch: { type: 'string', default: '40' },
      round: { type: 'string', default: '0' },
    },
  });
  if (!CATALOG_AI_URL || !CATALOG_AI_MODEL || !CATALOG_AI_KEY) {
    throw new Error('Set CATALOG_AI_URL, CATALOG_AI_MODEL and CATALOG_AI_KEY.');
  }

  const { stale } = JSON.parse(fs.readFileSync(options.queue, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);
  const results = [];
  const modelErrors = [];
  let answered = 0;

  for (const entry of selectBatch(stale, Number(options.batch), Number(options.round))) {
    try {
      results.push(await audit(entry, today));
      answered += 1;
    } catch (error) {
      if (error instanceof ModelError) modelErrors.push(error);
      results.push({ ...entry, status: 'review', reasons: [error.message] });
    }
    console.log(`${results.at(-1).status.padEnd(9)} ${entry.file}`);
  }
  if (modelErrors.length && !answered) throw modelErrors[0];

  fs.writeFileSync(options.report, renderReport(save(results)));
}

main().catch((error) => {
  console.error('[refresh-catalog]', error.message);
  process.exit(1);
});
