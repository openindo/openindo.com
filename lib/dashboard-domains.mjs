// A handoff can arrive before the new domain appears in the account list.
export function selectedDomain(domains, name) {
  if (!name) return domains[0] || null;
  return domains.find((d) => d.domain_name.toLowerCase() === name.toLowerCase()) || null;
}

export function mxPriority(raw) {
  const value = String(raw ?? '').trim() || '10';
  return /^\d+$/.test(value) && Number(value) <= 65535 ? Number(value) : null;
}

// Existing matching records count as ready. Retrying a partial preset skips them.
export async function applyPreset(records, preset, saveRecord) {
  let ready = 0;
  let error = '';
  for (const rec of preset) {
    const exists = records.some((x) =>
      String(x.type).toUpperCase() === rec.type &&
      String(x.name || '@').toLowerCase() === rec.name.toLowerCase() &&
      String(x.value || x.content || '').trim().toLowerCase() === rec.value.toLowerCase()
    );
    if (exists) {
      ready++;
      continue;
    }
    try {
      const response = await saveRecord(rec);
      if (response.ok) ready++;
      else error = response.message || response.error || '';
    } catch {
      // The server may have saved this record. Refresh before retrying.
      break;
    }
  }
  return { ready, complete: ready === preset.length, error };
}
