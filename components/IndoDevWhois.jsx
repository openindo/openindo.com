'use client';

import { useEffect, useState } from 'react';
import { useBahasa } from './BahasaProvider';
import './indodev.css';

const REGISTRY_API = 'https://registry.openindo.com';

export default function IndoDevWhois() {
  const { t } = useBahasa();
  const [input, setInput] = useState('');
  const [liveCheck, setLiveCheck] = useState(true);
  const [loading, setLoading] = useState(false);
  const [whois, setWhois] = useState(null);
  const [rdap, setRdap] = useState(null);
  const [tab, setTab] = useState('ringkas');
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const qs = new URLSearchParams(window.location.search);
      const d = (qs.get('d') || qs.get('domain') || '').trim();
      if (d) {
        setInput(d);
        cari(d, true);
      }
    } catch {}
  }, []);

  async function cari(rawVal, withLive = liveCheck) {
    const q = String(rawVal ?? input).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!q) return;
    setLoading(true);
    setErr('');
    setWhois(null);
    setRdap(null);
    try {
      const full = q.includes('.') ? q : `${q}.indo.dev`;
      const [wRes, rRes] = await Promise.all([
        fetch(`${REGISTRY_API}/api/whois?domain=${encodeURIComponent(full)}${withLive ? '&live=1' : ''}`, { cache: 'no-store' }),
        fetch(`${REGISTRY_API}/rdap/domain/${encodeURIComponent(full)}`, { cache: 'no-store' }),
      ]);
      const wData = await wRes.json();
      const rData = await rRes.json().catch(() => null);
      if (!wRes.ok || !wData.ok) {
        setErr(wData.error || t('Domain tidak valid untuk ekstensi .indo.dev.', 'Invalid domain name for .indo.dev.'));
      } else {
        setWhois(wData);
        setRdap({ status: rRes.status, body: rData });
      }
    } catch {
      setErr(t('Layanan WHOIS/RDAP sedang tidak terjangkau. Coba beberapa saat lagi.', 'WHOIS/RDAP lookup is temporarily unreachable. Please try again shortly.'));
    } finally {
      setLoading(false);
    }
  }

  function salin(teks) {
    navigator.clipboard?.writeText(teks).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }).catch(() => {});
  }

  const cliCmd = `curl -s https://whois.indo.dev/${whois?.domain || 'budi.indo.dev'}`;

  return (
    <div className="dev-wrap">
      <div className="dev-subnav">
        <a href="/dev/">{t('Ekstensi .indo.dev', '.indo.dev Extension')}</a>
        <a href="/dev/whois/" aria-current="page">WHOIS &amp; RDAP</a>
        <a href="/dev/policies/">{t('Kebijakan', 'Policies')}</a>
        <a href="/dev/report/">{t('Lapor Penyalahgunaan', 'Report Abuse')}</a>
      </div>

      <section className="dev-hero">
        <span className="dev-eyebrow">{t('WHOIS & RDAP Publik · RFC 9083 + RFC 9537', 'Public WHOIS & RDAP · RFC 9083 + RFC 9537')}</span>
        <h1>{t('Cek status, nameserver, dan RDAP .indo.dev', 'Lookup .indo.dev status, nameservers, and RDAP')}</h1>
        <p className="dev-lead">
          {t(
            'Seluruh data pribadi pemilik diredaksi otomatis (REDACTED FOR PRIVACY). Juga tersedia langsung lewat terminal menggunakan ',
            'All personal registrant details are automatically redacted (REDACTED FOR PRIVACY). Also available from your terminal via '
          )}
          <span className="mono">curl https://whois.indo.dev/&lt;{t('nama', 'name')}&gt;</span>.
        </p>

        <form className="dev-search-form" onSubmit={(e) => { e.preventDefault(); cari(input, liveCheck); }}>
          <div className="dev-input-group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('proyekku', 'myproject')}
              aria-label={t('Cari WHOIS .indo.dev', 'Search .indo.dev WHOIS')}
              autoComplete="off"
              spellCheck={false}
            />
            <span className="dev-suffix">.indo.dev</span>
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
            {loading ? t('Mencari...', 'Searching...') : t('Periksa', 'Lookup')}
          </button>
        </form>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 13, color: 'var(--muted-fg)', cursor: 'pointer' }}>
          <input type="checkbox" checked={liveCheck} onChange={(e) => setLiveCheck(e.target.checked)} />
          {t('Sertakan cek status DNS live', 'Include live DNS status check')}
        </label>

        {err && <div className="dev-alert bad">{err}</div>}
      </section>

      {whois && (
        <section className="dev-section">
          <div className="dev-tabs">
            <button type="button" className={`dev-tab ${tab === 'ringkas' ? 'aktif' : ''}`} onClick={() => setTab('ringkas')}>{t('Ringkasan', 'Summary')}</button>
            <button type="button" className={`dev-tab ${tab === 'teks' ? 'aktif' : ''}`} onClick={() => setTab('teks')}>{t('WHOIS Teks (CLI)', 'WHOIS Text (CLI)')}</button>
            <button type="button" className={`dev-tab ${tab === 'rdap' ? 'aktif' : ''}`} onClick={() => setTab('rdap')}>RDAP JSON</button>
          </div>

          {tab === 'ringkas' && (
            <dl className="dev-kv">
              <dt>Domain</dt>
              <dd className="mono"><strong>{whois.domain}</strong></dd>
              <dt>Status</dt>
              <dd>{whois.status} ({(whois.epp_status || []).join(', ')})</dd>
              <dt>Registry</dt>
              <dd>{whois.registry}</dd>
              <dt>Registrar</dt>
              <dd>{whois.registrar || t('Belum terdaftar', 'Unregistered')}</dd>
              <dt>{t('Kontak Abuse', 'Abuse Contact')}</dt>
              <dd className="mono">{whois.abuse_email}</dd>
              {whois.created_at && (<><dt>{t('Tanggal Daftar', 'Registered At')}</dt><dd className="mono">{whois.created_at}</dd></>)}
              {whois.expires_at && (<><dt>{t('Kedaluwarsa', 'Expires At')}</dt><dd className="mono">{whois.expires_at}</dd></>)}
              <dt>Nameservers</dt>
              <dd className="mono">{whois.nameservers?.length ? whois.nameservers.join(', ') : '–'}</dd>
              <dt>{t('Pemilik (Privasi)', 'Registrant (Privacy)')}</dt>
              <dd>{whois.registrant}</dd>
              <dt>RDAP URL</dt>
              <dd className="mono"><a href={whois.rdap_url} target="_blank" rel="noopener">{whois.rdap_url}</a></dd>
              {whois.live_dns && (
                <>
                  <dt>{t('Status DNS Live', 'Live DNS Status')}</dt>
                  <dd className="mono">
                    {whois.live_dns.resolved
                      ? Object.entries(whois.live_dns.checks || {})
                          .filter(([, v]) => v.resolved)
                          .map(([k, v]) => `${k}: ${(v.answers || []).join(', ')}`)
                          .join(' | ')
                      : t('Belum ada jawaban DNS aktif', 'No active DNS records resolved yet')}
                  </dd>
                </>
              )}
            </dl>
          )}

          {tab === 'teks' && (
            <div>
              <pre className="dev-pre">{whois.raw_text}</pre>
            </div>
          )}

          {tab === 'rdap' && (
            <pre className="dev-pre">{JSON.stringify(rdap?.body || {}, null, 2)}</pre>
          )}

          <div className="dev-section" style={{ marginTop: 20 }}>
            <div className="dev-codebox">
              {cliCmd}
              <button type="button" className="btn btn-outline btn-sm dev-copy-btn" onClick={() => salin(cliCmd)}>
                {copied ? t('Tersalin', 'Copied') : t('Salin', 'Copy')}
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
