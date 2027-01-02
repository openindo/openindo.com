// Keep the submitted label separate from URLs pasted into the search box.
export function domainLabel(value) {
  return String(value ?? '').trim().toLowerCase()
    .replace(/^https?:\/\//, '')
    .split(/[/?#]/, 1)[0]
    .replace(/:\d+$/, '')
    .replace(/\.$/, '')
    .replace(/\.indo\.dev$/, '');
}

export function priceIdr(value) {
  const n = typeof value === 'string' && value.trim() ? Number(value) : value;
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function displayPrice(value, isEn) {
  const n = priceIdr(value);
  if (n === null) return isEn ? 'Unavailable' : 'Tidak tersedia';
  if (n === 0) return isEn ? 'Free' : 'Gratis';
  return 'Rp ' + n.toLocaleString(isEn ? 'en-US' : 'id-ID');
}

export function matchesLookup(data, label) {
  return data?.ok === true && typeof data.available === 'boolean'
    && typeof data.domain === 'string' && data.domain.toLowerCase() === label + '.indo.dev'
    && (data.label == null || (typeof data.label === 'string' && data.label.toLowerCase() === label));
}

// A new lookup, even for the same label, needs its own confirmation.
export function freeClaim(result, acceptedResult, via) {
  if (!result?.available || result !== acceptedResult || priceIdr(result.price_create_idr) !== 0) return null;
  return {
    domain_name: result.domain,
    duration_years: 1,
    via,
    aup_accepted: true,
    aup_version: '1.1',
  };
}
