// Repo publik katalog. Tautan GitHub baru tampil kalau NEXT_PUBLIC_REPO_PUBLIC=1 saat build.
export const REPO = 'https://github.com/openindo/openindo.com';
export const REPO_PUBLIC = process.env.NEXT_PUBLIC_REPO_PUBLIC === '1';
export const UTM_SOURCE = 'openindo';
export const UTM_CAMPAIGN_DEFAULT = 'openindo_2027';

const INTERNAL_HOSTS = new Set(['openindo.com', 'www.openindo.com', 'auth.openindo.com']);
const SHARE_INTENT_RE = /^https?:\/\/(?:www\.)?(?:wa\.me|x\.com\/intent|twitter\.com\/intent|threads\.net\/intent|facebook\.com\/sharer|t\.me\/share)/i;

/** Cek apakah URL adalah tautan keluar yang layak diberi UTM & dilacak kliknya. */
export function isTrackableExternalUrl(raw) {
  if (!raw || typeof raw !== 'string') return false;
  if (SHARE_INTENT_RE.test(raw)) return false;
  try {
    const x = new URL(raw, typeof window !== 'undefined' ? window.location.origin : 'https://openindo.com');
    if (x.protocol !== 'https:' && x.protocol !== 'http:') return false;
    const host = x.hostname.toLowerCase();
    if (INTERNAL_HOSTS.has(host)) return false;
    if (typeof window !== 'undefined' && host === window.location.hostname.toLowerCase()) return false;
    return true;
  } catch {
    return false;
  }
}

/** Tebak utm_medium default dari pathname halaman saat ini. */
export function mediumDariPath(pathname = '/') {
  const p = String(pathname || '/').toLowerCase();
  if (p === '/' || p === '/en' || p === '/en/') return 'starter_pack';
  if (p.startsWith('/free')) return 'free_catalog';
  if (p.startsWith('/open-source')) return 'open_source';
  if (p.startsWith('/dashboard')) return 'dashboard';
  if (p.startsWith('/premium')) return 'premium';
  if (p.startsWith('/wall') || p.startsWith('/@') || p.startsWith('/u/') || p.startsWith('/m/')) return 'wall';
  if (p.startsWith('/card')) return 'member_card';
  if (p.startsWith('/dev')) return 'indo_dev';
  return 'site';
}

/**
 * Tautan keluar dari openindo.com otomatis membawa utm_source, utm_medium, utm_campaign, utm_content.
 * Parameter yang sudah ada di URL tidak ditimpa.
 */
export function utm(u, opts = {}) {
  if (!isTrackableExternalUrl(u)) return u;
  try {
    const x = new URL(u);
    const source = opts.source || UTM_SOURCE;
    const medium = opts.medium || (typeof window !== 'undefined' ? mediumDariPath(window.location.pathname) : 'site');
    const campaign = opts.campaign || UTM_CAMPAIGN_DEFAULT;
    const content = opts.content || x.hostname.toLowerCase().replace(/^www\./, '');
    if (!x.searchParams.has('utm_source')) x.searchParams.set('utm_source', source);
    if (medium && !x.searchParams.has('utm_medium')) x.searchParams.set('utm_medium', medium);
    if (campaign && !x.searchParams.has('utm_campaign')) x.searchParams.set('utm_campaign', campaign);
    if (content && !x.searchParams.has('utm_content')) x.searchParams.set('utm_content', content);
    return x.toString();
  } catch {
    return u;
  }
}

/** Kirim beacon klik keluar non-blocking ke /api/openindo/track (0 ms delay). */
export function trackOutboundClick(finalUrl, opts = {}) {
  if (typeof window === 'undefined' || !isTrackableExternalUrl(finalUrl)) return;
  try {
    const x = new URL(finalUrl);
    let ref = null;
    try { ref = sessionStorage.getItem('oi_ref') || null; } catch {}
    const payload = JSON.stringify({
      url: x.toString(),
      page_path: window.location.pathname || '/',
      utm_source: opts.source || x.searchParams.get('utm_source') || UTM_SOURCE,
      utm_medium: opts.medium || x.searchParams.get('utm_medium') || mediumDariPath(window.location.pathname),
      utm_campaign: opts.campaign || x.searchParams.get('utm_campaign') || UTM_CAMPAIGN_DEFAULT,
      utm_content: opts.content || x.searchParams.get('utm_content') || x.hostname.toLowerCase().replace(/^www\./, ''),
      ref,
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/openindo/track', new Blob([payload], { type: 'text/plain;charset=UTF-8' }));
    } else {
      fetch('/api/openindo/track', { method: 'POST', body: payload, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, keepalive: true }).catch(() => {});
    }
  } catch {}
}

/** Navigasi / redirect JS ke tautan luar dengan UTM lengkap + pelacakan klik otomatis. */
export function navigasiUtm(u, opts = {}) {
  const finalUrl = utm(u, opts);
  trackOutboundClick(finalUrl, opts);
  if (opts.newTab) window.open(finalUrl, '_blank', 'noopener');
  else window.location.href = finalUrl;
}
