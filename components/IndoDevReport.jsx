'use client';

import { useEffect, useState } from 'react';
import { useBahasa } from './BahasaProvider';
import './indodev.css';

const STORAGE_KEY = 'oi_indodev_report_draft_v1';
const REGISTRY_API = 'https://registry.openindo.com';

const EMPTY = { domain: '', jenis: 'phishing', url: '', detail: '', email: '' };

export default function IndoDevReport() {
  const { isEn, t } = useBahasa();
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [resMsg, setResMsg] = useState(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') setForm({ ...EMPTY, ...saved });
    } catch {}
  }, []);

  function update(k, v) {
    setForm((prev) => {
      const next = { ...prev, [k]: v };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }

  async function kirim(e) {
    e.preventDefault();
    setSending(true);
    setResMsg(null);
    try {
      const domain = form.domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
      const full = domain.includes('.') ? domain : `${domain}.indo.dev`;
      const r = await fetch(`${REGISTRY_API}/v1/abuse-reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: full,
          jenis: form.jenis,
          url: form.url.trim() || undefined,
          detail: form.detail.trim(),
          email: form.email.trim() || undefined,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setResMsg({ ok: false, text: d?.error?.message || t('Laporan gagal dikirim. Kamu bisa mengirim manual ke abuse@openindo.com.', 'Failed to submit report. You can email abuse@openindo.com directly.') });
      } else {
        setResMsg({
          ok: true,
          text: isEn
            ? `Report #${d.id} received. Our team will review it promptly.`
            : `Laporan #${d.id} diterima. ${d.pesan || 'Tim kami akan meninjau secepatnya.'}`,
        });
        setForm(EMPTY);
        try { localStorage.removeItem(STORAGE_KEY); } catch {}
      }
    } catch {
      setResMsg({ ok: false, text: t('Tidak dapat menghubungi layanan pelaporan. Kirim laporan langsung ke abuse@openindo.com.', 'Could not reach the reporting service. Please email abuse@openindo.com directly.') });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="dev-wrap">
      <div className="dev-subnav">
        <a href="/dev/">{t('Ekstensi .indo.dev', '.indo.dev Extension')}</a>
        <a href="/dev/whois/">WHOIS &amp; RDAP</a>
        <a href="/dev/policies/">{t('Kebijakan', 'Policies')}</a>
        <a href="/dev/report/" aria-current="page">{t('Lapor Penyalahgunaan', 'Report Abuse')}</a>
      </div>

      <section className="dev-hero" style={{ marginBottom: 24 }}>
        <span className="dev-eyebrow">{t('SLA Penanganan · Phishing & Malware <= 24 Jam', 'Response SLA · Phishing & Malware <= 24 Hours')}</span>
        <h1>{t('Laporkan penyalahgunaan .indo.dev', 'Report .indo.dev abuse')}</h1>
        <p className="dev-lead">
          {t(
            'Laporkan domain .indo.dev yang melakukan phishing, malware, penipuan, atau penyalahgunaan lain. Draf formulir disimpan otomatis di browser kamu.',
            'Report any .indo.dev domain involved in phishing, malware, impersonation, or abuse. Your form draft saves automatically in your browser.'
          )}
        </p>
      </section>

      <form className="dev-form" onSubmit={kirim}>
        <div className="dev-field">
          <label htmlFor="rep-domain">{t('Nama domain yang dilaporkan', 'Reported domain name')}</label>
          <input
            id="rep-domain"
            required
            value={form.domain}
            onChange={(e) => update('domain', e.target.value)}
            placeholder={t('contoh.indo.dev', 'example.indo.dev')}
          />
        </div>

        <div className="dev-field">
          <label htmlFor="rep-jenis">{t('Jenis penyalahgunaan', 'Abuse category')}</label>
          <select id="rep-jenis" value={form.jenis} onChange={(e) => update('jenis', e.target.value)}>
            <option value="phishing">{t('Phishing / tiruan halaman login', 'Phishing / spoofed login page')}</option>
            <option value="malware">{t('Malware / distribusi berkas berbahaya', 'Malware / malicious file distribution')}</option>
            <option value="penipuan">{t('Penipuan / pencatutan merek', 'Fraud / brand impersonation')}</option>
            <option value="spam">Spam</option>
            <option value="lainnya">{t('Lainnya', 'Other')}</option>
          </select>
        </div>

        <div className="dev-field">
          <label htmlFor="rep-url">{t('URL bukti (opsional)', 'Evidence URL (optional)')}</label>
          <input
            id="rep-url"
            value={form.url}
            onChange={(e) => update('url', e.target.value)}
            placeholder={t('https://contoh.indo.dev/halaman-bermasalah', 'https://example.indo.dev/abusive-page')}
          />
        </div>

        <div className="dev-field">
          <label htmlFor="rep-detail">{t('Penjelasan singkat', 'Brief description')}</label>
          <textarea
            id="rep-detail"
            required
            minLength={10}
            value={form.detail}
            onChange={(e) => update('detail', e.target.value)}
            placeholder={t('Jelaskan bukti atau kronologi singkat agar tim kami bisa segera menindak.', 'Share brief details or evidence so our team can act quickly.')}
          />
        </div>

        <div className="dev-field">
          <label htmlFor="rep-email">{t('Email pelapor (opsional, tidak ditampilkan di RDAP)', 'Reporter email (optional, kept private)')}</label>
          <input
            id="rep-email"
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder={t('nama@contoh.id', 'you@example.com')}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={sending}>
            {sending ? t('Mengirim laporan...', 'Submitting report...') : t('Kirim laporan', 'Submit report')}
          </button>
          <span style={{ fontSize: 12, color: 'var(--muted-fg)' }}>
            {t('Cadangan email:', 'Fallback email:')} <a href="mailto:abuse@openindo.com">abuse@openindo.com</a>
          </span>
        </div>

        {resMsg && <div className={`dev-alert ${resMsg.ok ? 'ok' : 'bad'}`}>{resMsg.text}</div>}
      </form>
    </div>
  );
}
