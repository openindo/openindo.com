'use client';
import { useEffect } from 'react';
import { isTrackableExternalUrl, mediumDariPath, trackOutboundClick, utm, UTM_CAMPAIGN_DEFAULT } from '@/lib/site';

function bacaMetaAnchor(a) {
  const medium = a.getAttribute('data-utm-medium')
    || (a.closest('footer') ? 'footer' : a.closest('nav') ? 'nav' : mediumDariPath(window.location.pathname));
  const campaign = a.getAttribute('data-utm-campaign')
    || (medium === 'partner_card' ? 'openindo_partner' : UTM_CAMPAIGN_DEFAULT);
  const content = a.getAttribute('data-utm-content') || '';
  return { medium, campaign, content };
}

function sematkanUtmKeAnchor(a) {
  const raw = a.getAttribute('href');
  if (!raw || !/^https?:\/\//i.test(raw)) return null;
  if (!isTrackableExternalUrl(raw)) return null;
  const meta = bacaMetaAnchor(a);
  const baru = utm(raw, meta);
  if (baru && baru !== raw) a.setAttribute('href', baru);
  return { url: baru || raw, meta };
}

/**
 * Global Auto-UTM & Outbound Click Tracker (31 Des 2026).
 * Memastikan SEMUA tautan keluar di seluruh halaman openindo.com otomatis membawa
 * utm_source=openindo + utm_medium + utm_campaign + utm_content dan mencatat kliknya ke /api/openindo/track.
 */
export default function AutoUtmTracker() {
  useEffect(() => {
    const pindai = (root) => {
      if (!root || !root.querySelectorAll) return;
      const list = root.querySelectorAll('a[href^="http://"], a[href^="https://"]');
      for (const a of list) sematkanUtmKeAnchor(a);
    };

    pindai(document);

    let antre = false;
    const obs = new MutationObserver(() => {
      if (antre) return;
      antre = true;
      requestAnimationFrame(() => {
        antre = false;
        pindai(document);
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });

    const onKlik = (e) => {
      if (e.type === 'auxclick' && e.button !== 1) return;
      const a = e.target?.closest?.('a[href]');
      if (!a) return;
      const info = sematkanUtmKeAnchor(a);
      if (info) trackOutboundClick(info.url, info.meta);
    };

    document.addEventListener('click', onKlik, true);
    document.addEventListener('auxclick', onKlik, true);
    return () => {
      obs.disconnect();
      document.removeEventListener('click', onKlik, true);
      document.removeEventListener('auxclick', onKlik, true);
    };
  }, []);

  return null;
}
