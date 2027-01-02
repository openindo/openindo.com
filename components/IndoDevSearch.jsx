'use client';

import { useEffect, useRef, useState } from 'react';
import { displayPrice, domainLabel, freeClaim, matchesLookup, priceIdr } from '@/lib/indo-dev.mjs';
import { navigasiUtm } from '@/lib/site';
import { useBahasa } from './BahasaProvider';

export function useDomainSearch() {
  const { t } = useBahasa();
  const [input, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const pending = useRef(null);
  useEffect(() => () => pending.current?.abort(), []);

  function setInput(value) {
    pending.current?.abort();
    setValue(value);
    setLoading(false);
    setResult(null);
    setErr('');
  }

  async function check(value) {
    const label = domainLabel(value);
    setInput(label || value);
    if (!label || label.includes('.')) {
      setErr(t('Masukkan satu nama .indo.dev.', 'Enter one .indo.dev name.'));
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    setLoading(true);
    try {
      const r = await fetch('https://registry.openindo.com/api/check?name=' + encodeURIComponent(label + '.indo.dev'), { cache: 'no-store', signal });
      const data = await r.json();
      if (signal.aborted) return;
      if (!r.ok || !matchesLookup(data, label)) {
        setErr(data?.error || t('Nama domain tidak dapat diperiksa. Coba lagi.', 'Could not check this domain. Please try again.'));
      } else {
        setResult({ ...data, label, claimed: false });
      }
    } catch {
      if (!signal.aborted) setErr(t('Layanan pengecekan sedang tidak terjangkau. Coba beberapa saat lagi.', 'Lookup service is temporarily unreachable. Please try again shortly.'));
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }

  return { input, setInput, check, loading, result, setResult, err, setErr };
}

// Shared by the portal and dashboard. GitHub verification only confirms the Star step.
export function useDomainClaim({ user, ghStatus, setGhStatus, via = 'openindo', medium, onSuccess, confirmCheckout = true }) {
  const { t } = useBahasa();
  const search = useDomainSearch();
  const { result, setResult, setErr } = search;
  const [accepted, setAccepted] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const confirmed = !!result && accepted === result;
  const checkout = priceIdr(result?.price_create_idr) > 0;
  const needsConsent = !checkout || confirmCheckout;
  const canSubmit = result?.available && (!needsConsent || confirmed) && !claiming;

  async function claim(verified = false) {
    if (!canSubmit || (gateOpen && !verified)) return;
    if (checkout) {
      navigasiUtm(`https://app.indo.domains/search/?q=${encodeURIComponent(result.domain)}`, { medium, content: 'indo-domains' });
      return;
    }
    const body = freeClaim(result, accepted, via);
    if (!body) return;
    if (!verified && (!user || !ghStatus?.connected || !ghStatus?.starred)) {
      setGateOpen(true);
      return;
    }
    setClaiming(true);
    setErr('');
    try {
      const r = await fetch('/api/domains/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (!r.ok || !data || typeof data !== 'object' || !Object.keys(data).length || data.ok === false || data.error) {
        if (data?.error === 'wajib_github' || data?.error === 'wajib_star_github') {
          setGhStatus({ connected: data.error === 'wajib_star_github', login: data.github_login || null, starred: false });
          setGateOpen(true);
          return;
        }
        setErr(data?.message || data?.error || t('Pendaftaran belum bisa diproses.', 'Registration could not be completed.'));
        return;
      }
      setResult({ ...result, available: false, status: 'active', claimed: true });
      onSuccess?.(result.domain);
    } catch {
      setErr(t('Pendaftaran belum terkonfirmasi. Periksa dasbor sebelum mencoba lagi.', 'Registration is unconfirmed. Check your dashboard before retrying.'));
    } finally {
      setClaiming(false);
    }
  }

  return {
    ...search,
    claiming,
    approval: {
      confirmed,
      needsConsent,
      canSubmit: canSubmit && !gateOpen,
      disabled: claiming || gateOpen,
      onChange: (checked) => setAccepted(checked ? result : null),
      onClaim: () => claim(),
    },
    gateProps: {
      open: gateOpen && confirmed,
      domain: result?.domain || '',
      user,
      githubStatus: ghStatus,
      onStatusChange: setGhStatus,
      onClose: () => setGateOpen(false),
      onProceed: () => {
        setGateOpen(false);
        claim(true);
      },
    },
  };
}

export function DomainResult({ result, approval, children }) {
  const { isEn, t } = useBahasa();
  const { domain, available, status, notes, price_create_idr, price_renew_idr } = result;
  const price = displayPrice(price_create_idr, isEn);
  const renewal = displayPrice(price_renew_idr, isEn);
  const priced = priceIdr(price_create_idr) !== null;
  return (
    <div className={`hero-dock-result ${available ? 'ok' : 'bad'}`}>
      <div>
        <p className="dev-res-domain">
          {domain}
          <span className={`dev-res-badge ${available ? 'ok' : status === 'active' ? 'bad' : 'warn'}`}>
            {available ? t('Tersedia', 'Available') : status === 'active' ? t('Terdaftar', 'Registered') : status === 'reserved' ? t('Dicadangkan', 'Reserved') : t('Dibatasi', 'Restricted')}
          </span>
        </p>
        <p className="dev-res-meta">
          {!available ? notes : !priced
            ? t('Harga belum tersedia. Coba cek lagi.', 'Price unavailable. Please check again.')
            : t(`${price} / tahun pertama · Perpanjangan ${renewal}/tahun`, `${price} / first year · Renewal ${renewal}/yr`)}
        </p>
      </div>
      <div className="dev-res-actions">
        {!available ? (
          <a className="btn btn-outline btn-sm" href={`/dev/whois/?d=${encodeURIComponent(domain)}`}>
            {t('Lihat WHOIS & RDAP', 'View WHOIS & RDAP')}
          </a>
        ) : priced && children}
      </div>
      {available && priced && approval?.needsConsent && (
        <label className="dev-consent">
          <input type="checkbox" checked={approval.confirmed} disabled={approval.disabled} onChange={(e) => approval.onChange(e.target.checked)} />
          <span>
            {t('Saya menyetujui ', 'I agree to the ')}
            <a href="/dev/policies/" target="_blank" rel="noopener noreferrer">
              {t('Kebijakan Penggunaan (AUP) & Penafian Hukum OpenIndo', 'OpenIndo Acceptable Use Policy (AUP) & Legal Disclaimer')}
            </a>
            {t(', memahami larangan penipuan/phishing, judi online (judol), SARA, malware & konten ilegal (', ', understand that fraud/phishing, online gambling, hate speech, malware and illegal content are prohibited (immediate ')}
            <code>serverHold</code>{t(' segera), serta ', '), and accept ')}
            <strong>{t('bertanggung jawab penuh secara hukum', 'full legal responsibility')}</strong>
            {t(' atas domain ini (pendaftaran terdata dalam log audit).', ' for this domain. Registration is recorded in the audit log.')}
          </span>
        </label>
      )}
    </div>
  );
}
