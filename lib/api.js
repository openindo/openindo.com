// Panggilan ke indo-domains-api lewat openindo.com/api (sesi = cookie openindo_session).
export const PACK = 'vol-1';
export const AUTH = 'https://auth.openindo.com';
export const TLD = ['my.id', 'web.id', 'biz.id'];

export async function api(path, opt = {}) {
  const { timeoutMs = 15000, signal: userSignal, ...rest } = opt;
  const ctrl = new AbortController();
  const timer = timeoutMs > 0 ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  if (userSignal) {
    if (userSignal.aborted) ctrl.abort();
    else userSignal.addEventListener('abort', () => ctrl.abort(), { once: true });
  }
  try {
    const r = await fetch(path, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: rest.body ? { 'Content-Type': 'application/json' } : {},
      ...rest,
      signal: ctrl.signal,
    });
    let j = {};
    try { j = await r.json(); } catch {}
    return { ok: r.ok, status: r.status, ...j };
  } catch (e) {
    const isAbort = e?.name === 'AbortError';
    return {
      ok: false,
      status: 0,
      aborted: isAbort && Boolean(userSignal?.aborted),
      error: isAbort ? 'timeout' : 'network_error',
      message: isAbort
        ? 'Permintaan melebihi batas waktu. Coba lagi sebentar.'
        : 'Gagal terhubung ke server. Periksa koneksi lalu coba lagi.',
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// ?ref=KODE disimpan sampai orangnya masuk.
export function simpanRef() {
  const ref = new URLSearchParams(location.search).get('ref');
  if (ref && /^[A-Za-z0-9]{4,20}$/.test(ref)) try { sessionStorage.setItem('oi_ref', ref); } catch {}
}
const refSimpan = () => { try { return sessionStorage.getItem('oi_ref') || ''; } catch { return ''; } };

// 12 Des 2026: perk domain wajib akun Google, jadi tombol masuk langsung ke Google.
export function urlMasukGoogle(next = '/') {
  const q = new URLSearchParams({ next });
  if (refSimpan()) q.set('ref', refSimpan());
  return `${AUTH}/login/google?${q}`;
}

/** Masuk pakai akun indo.domains lama (email + sandi), lewat halaman masuk indo.domains. */
export function urlMasukIndo(next = '/') {
  const q = new URLSearchParams({ next });
  return `${AUTH}/login/indo?${q}`;
}

export function urlMasuk() {
  const q = new URLSearchParams({ next: '/' });
  if (refSimpan()) q.set('ref', refSimpan());
  return `${AUTH}/login?${q}`;
}
