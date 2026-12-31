'use client';
import { useEffect, useState } from 'react';
import SalinTautan from './SalinTautan';
import Verifikasi from './Verifikasi';
import './indodev.css';

const tgl = (ms, panjang) => new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: panjang ? 'long' : 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });

// Alamat profil: /m/<id acak>/ sebelum sambung GitHub, /@<username>/ sesudahnya (nginx menyajikan halaman ini juga).
function ambilAlamat() {
  const p = window.location.pathname;
  const m = p.match(/^\/m\/([a-z0-9]{10})\/?$/);
  if (m) return `/api/openindo/anggota/${m[1]}`;
  const g = p.match(/^\/@([a-zA-Z0-9][a-zA-Z0-9-]{0,38})\/?$/);
  if (g) return `/api/openindo/anggota/gh/${g[1].toLowerCase()}`;
  const q = new URLSearchParams(window.location.search).get('id');
  return q && /^[a-z0-9]{10}$/.test(q) ? `/api/openindo/anggota/${q}` : null;
}

export default function ProfilAnggota({ github = {} }) {
  const [st, setSt] = useState({ muat: true });
  useEffect(() => {
    const alamat = ambilAlamat();
    if (!alamat) { setSt({ tidakAda: true }); return; }
    fetch(alamat, { credentials: 'include' })
      .then((r) => (r.status === 404 ? { tidakAda: true } : r.ok ? r.json().then((d) => ({ d, pid: d.pid })) : Promise.reject(r.status)))
      .then(setSt)
      .catch(() => setSt({ gagal: true }));
  }, []);

  if (st.muat) return <section className="pf-atas pm-muat" aria-busy="true"><div className="pf-orang"><span className="pf-foto" /></div></section>;
  if (st.tidakAda || st.gagal) {
    return (
      <section className="pf-ajak pm-hilang">
        <div>
          <h2>{st.gagal ? 'Profil belum bisa dimuat' : 'Profil tidak ditemukan'}</h2>
          <p>{st.gagal ? 'Coba muat ulang halaman sebentar lagi' : 'Alamatnya mungkin salah ketik, atau anggota ini sudah menutup akunnya'}</p>
        </div>
        <a className="btn btn-outline" href="/wall/">Buka Dinding</a>
      </section>
    );
  }
  const { d, pid } = st;
  const judul = d.nama || d.panggilan || d.github?.nama || 'Anggota Starter Pack';
  // GitHub terverifikasi lewat tombol Sambungkan GitHub (realtime) atau lewat pull request Dinding (data statis).
  const ghUser = d.github?.login || (d.kode ? github[d.kode] : null);
  const foto = d.github?.foto ? `${d.github.foto}${d.github.foto.includes('?') ? '&' : '?'}s=240` : ghUser ? `/avatars/${ghUser}.png` : null;
  const tautan = ghUser ? `https://openindo.com/@${ghUser}` : `https://openindo.com/m/${pid}/`;
  return (
    <>
      <section className="pm-atas">
        <span className={`pm-avatar${ghUser ? '' : ' pm-coret'}`}>
          {foto
            ? <span className="pm-petak pm-foto"><img src={foto} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} /><span className="dw-inisial">{d.inisial}</span></span>
            : <span className={`pm-petak dw-w${d.nomor % 8}`}><span className="dw-inisial">{d.inisial}</span></span>}
          {!ghUser && (
            <>
              {/* Balutan coretan tangan: belum terverifikasi GitHub */}
              <svg className="pm-balut" viewBox="0 0 160 160" aria-hidden="true">
                <path d="M80 9c34-2 66 22 69 58 4 39-24 77-66 79-41 2-72-27-73-65C9 43 37 13 77 10c20-1 38 5 51 15" />
                <path d="M84 4c37 2 67 30 66 67" className="pm-balut-2" />
              </svg>
              <span className="pm-tag">kenapa belum ada foto profil?</span>
            </>
          )}
        </span>
        <div>
          <h1>{judul}</h1>
          <p className="pf-sub mono">{d.kota ? `${d.kota} · ` : ''}Anggota Starter Pack sejak {tgl(d.sejak, true)}</p>
          <div className="pm-vf">
            <Verifikasi google={d.google} github={!!ghUser} githubUser={ghUser} aksiGithub={d.milikmu ? '/api/openindo/github/start' : null} />
            {!ghUser && (
              <span className="pm-catatan" aria-hidden="true">
                <svg viewBox="0 0 90 46" width="90" height="46">
                  <path d="M86 6C64 4 40 10 26 24 18 32 13 38 9 42" />
                  <path d="M4 30c2 5 4 9 5 13 5-1 10-2 15-2" />
                </svg>
                <span>{d.milikmu ? <>sambungkan GitHub,<br />fotomu langsung muncul</> : <>belum sambung GitHub,<br />jadi belum ada foto</>}</span>
              </span>
            )}
          </div>
          <div className="pf-aksi">
            <SalinTautan url={tautan} />
            {d.milikmu
              ? <a className="btn btn-primary" href="/wall/?tampil=1">{d.nama ? 'Ubah nama dan kota' : 'Tampilkan namaku'}</a>
              : <a className="btn btn-primary" href="/">Gabung Starter Pack</a>}
          </div>
        </div>
      </section>

      {d.milikmu && !ghUser && (
        <section className="pf-ajak pm-klaim">
          <div>
            <h2>Klaim username kamu</h2>
            <p>Sekarang profilmu pakai alamat acak. Sambungkan GitHub, alamatnya langsung jadi openindo.com/@username dengan foto GitHub. Akun GitHub berumur lebih dari 30 hari dapat bonus domain</p>
          </div>
          <a className="btn btn-primary" href="/api/openindo/github/start">Sambungkan GitHub</a>
        </section>
      )}

      <section className="pf-klaim">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0 }}>Domain .indo.dev</h2>
          {Array.isArray(d.domains) && d.domains.length > 0 && (
            <span className="mono" style={{ fontSize: 12.5, color: 'var(--muted-fg)' }}>
              {d.domain_stats?.active_sites || 0} situs aktif · {d.domains.length} total domain
            </span>
          )}
        </div>
        {Array.isArray(d.domains) && d.domains.length > 0 ? (
          <ul className="pf-dom-list">
            {d.domains.map((dom) => {
              const modeLabel = dom.mode === 'ns'
                ? 'Custom NS'
                : dom.is_live
                  ? (dom.record_types?.length ? dom.record_types.join(' · ') : 'DNS Aktif')
                  : 'Halaman parkir';
              return (
                <li key={dom.domain} className="pf-dom-item">
                  <div className="pf-dom-left">
                    <a href={`https://${dom.domain}`} target="_blank" rel="noopener noreferrer" className="exp-row-domain mono">
                      <span>{dom.label}</span>
                      <span className="dev-sc-ext">.indo.dev</span>
                    </a>
                    <span className={`dev-sc-badge${dom.is_live ? ' is-live' : ''}`}>
                      {dom.is_live ? 'Situs Aktif' : 'Parkir'}
                    </span>
                    <span className="exp-row-dns mono">{modeLabel}</span>
                  </div>
                  <div className="pf-dom-right mono">
                    <span>Daftar {dom.registered_at ? tgl(dom.registered_at) : '–'}</span>
                    <a href={`/dev/whois/?d=${encodeURIComponent(dom.domain)}`} className="exp-row-link">WHOIS</a>
                    <a href={`https://${dom.domain}`} target="_blank" rel="noopener noreferrer" className="exp-row-link">Buka ↗</a>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="pf-kosong">
            Belum ada domain .indo.dev terdaftar.{' '}
            {d.milikmu ? <a href="/dev/">Klaim .indo.dev gratis →</a> : null}
          </p>
        )}
        {d.milikmu && (d.domain_stats?.parked_count || 0) > 0 && (
          <p className="pf-kosong" style={{ marginTop: 10 }}>
            Punya domain yang masih parkir? <a href="/dashboard/">Pasang DNS di Dashboard →</a> agar situs aktif dan naik ke papan Top Builders.
          </p>
        )}
      </section>

      <section className="pf-klaim">
        <h2>Perk yang sudah diklaim</h2>
        {d.perk.length ? (
          <ul>
            {d.perk.map((k) => (
              <li key={k.nama + k.at}>
                <span className="pf-logo">{k.logo ? <img src={k.logo} alt="" /> : null}</span>
                <span className="pf-perk">{k.nama}</span>
                <span className="pf-tgl mono">{tgl(k.at)}</span>
              </li>
            ))}
          </ul>
        ) : <p className="pf-kosong">Belum ada perk yang diklaim</p>}
      </section>

      <section className="pf-sekota" style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <a className="pm-balik" href="/explore/">Explore semua domain &amp; Top Builders</a>
        <a className="pm-balik" href="/wall/">Lihat semua anggota di Dinding</a>
      </section>
    </>
  );
}
