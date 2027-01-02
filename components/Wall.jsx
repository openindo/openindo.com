'use client';
import { useEffect, useMemo, useState } from 'react';
import { REPO } from '@/lib/site';
import { api, urlMasukGoogle } from '@/lib/api';
import { useBahasa } from './BahasaProvider';
import Overlay from './Overlay';
import PetaHidup from './PetaHidup';
import { KOTA, rapikanKota } from '@/lib/kota.mjs';
import { uniqueMembers } from '@/lib/wall-members.mjs';
import './indodev.css';

const USER = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/;
const awal = (s) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
function Form({ buka, onTutup }) {
  const [f, setF] = useState({ user: '', nama: '', kota: '', kode: '' });
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const user = f.user.trim().replace(/^@/, '').toLowerCase();
  const siap = USER.test(user) && f.nama.trim() && f.kota.trim();
  const isi = `name: ${JSON.stringify(f.nama.trim())}\ncity: ${JSON.stringify(f.kota.trim())}\n${f.kode.trim() ? `code: ${f.kode.trim().toUpperCase()}\n` : ''}`;
  const url = `${REPO}/new/main/wall?filename=${encodeURIComponent(user)}.yml&value=${encodeURIComponent(isi)}`;
  return (
    <Overlay buka={buka} onTutup={onTutup} labelId="dwJudul">
      <form className="dw-form" onSubmit={(e) => { e.preventDefault(); if (siap) window.open(url, '_blank', 'noopener'); }}>
        <h2 id="dwJudul">Tambah namamu</h2>
        <p className="sub">GitHub membuka berkas yang sudah terisi. Klik Commit changes, lalu Create pull request</p>
        <div className="dw-baris">
          <label>Username GitHub<input value={f.user} onChange={ubah('user')} placeholder="budi-santoso" autoComplete="off" spellCheck="false" /></label>
          <label>Kota<input value={f.kota} onChange={ubah('kota')} placeholder="Bandung" maxLength={40} /></label>
        </div>
        <label>Nama<input value={f.nama} onChange={ubah('nama')} placeholder="Budi Santoso" maxLength={40} /></label>
        <label>Kode ajakan<input value={f.kode} onChange={ubah('kode')} placeholder="Opsional" maxLength={20} autoComplete="off" />
          <span className="dw-ket">Ada di <a href="/">Starter Pack</a>. Isi supaya dapat bonus satu domain</span>
        </label>
        <button className="btn btn-primary" type="submit" disabled={!siap}>Lanjut ke GitHub</button>
      </form>
    </Overlay>
  );
}

// Anggota Starter Pack memilih tampil dengan nama + kota, tanpa pull request.
function FormTampil({ buka, onTutup, onBerubah }) {
  const { t } = useBahasa();
  const [st, setSt] = useState({ muat: true });
  const [f, setF] = useState({ nama: '', kota: '' });
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  useEffect(() => {
    if (!buka) return;
    const controller = new AbortController();
    setPesan(''); setSt({ muat: true });
    api('/api/openindo/dinding/saya', { signal: controller.signal }).then((r) => {
      if (controller.signal.aborted) return;
      if (r.status === 401) return setSt({ tamu: true });
      if (!r.ok || r.anggota == null) return setSt({ galat: true });
      setSt({ anggota: r.anggota, nomor: r.nomor, tampil: r.tampil });
      setF({ nama: r.nama || '', kota: r.kota || '' });
    }).catch(() => {
      if (!controller.signal.aborted) setSt({ galat: true });
    });
    return () => controller.abort();
  }, [buka]);
  const ubahTampilan = async (tampil) => {
    setKirim(true); setPesan('');
    const r = await api('/api/openindo/dinding/saya', tampil
      ? { method: 'POST', body: JSON.stringify({ nama: f.nama, kota: f.kota }) }
      : { method: 'DELETE' }).catch(() => null);
    setKirim(false);
    if (!r?.ok) return setPesan(r?.message || (tampil
      ? t('Gagal menyimpan. Coba lagi', 'Could not save your changes. Try again.')
      : t('Gagal menyembunyikan nama. Coba lagi', 'Could not hide your name. Try again.')));
    setSt((x) => ({ ...x, tampil }));
    setPesan(tampil
      ? t('Namamu sudah tampil di Dinding', 'Your name is now visible on the Wall.')
      : t('Namamu disembunyikan, kembali tampil sebagai inisial', 'Your initials now appear in place of your name.'));
    onBerubah();
  };
  const siap = f.nama.trim().length >= 2 && f.kota.trim().length >= 2;
  return (
    <Overlay buka={buka} onTutup={onTutup} labelId="dwTampilJudul">
      <form className="dw-form" onSubmit={(e) => { e.preventDefault(); if (siap && !kirim) ubahTampilan(true); }}>
        <h2 id="dwTampilJudul">Tampilkan namaku</h2>
        {st.muat && <p className="sub">Memeriksa akunmu</p>}
        {st.galat && <p className="sub" role="alert">{t('Tidak bisa memeriksa akunmu sekarang. Coba lagi sebentar', 'Could not load your account. Try again shortly.')}</p>}
        {st.tamu && (<>
          <p className="sub">Masuk dengan akun Google yang kamu pakai untuk Starter Pack</p>
          <a className="btn btn-primary" href={urlMasukGoogle('/wall/?tampil=1')}>Masuk dengan Google</a>
        </>)}
        {st.anggota === false && (<>
          <p className="sub">Dinding ini untuk anggota Starter Pack. Klaim satu perk dulu, lalu kembali ke sini</p>
          <a className="btn btn-primary" href="/">Buka Starter Pack</a>
        </>)}
        {st.anggota && (<>
          <p className="sub">Nama dan kota ini tampil publik di Dinding, bisa disembunyikan kapan saja</p>
          <label>Nama<input value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} maxLength={40} placeholder="Budi Santoso" /></label>
          <label>Kota<input value={f.kota} onChange={(e) => setF({ ...f, kota: e.target.value })} maxLength={40} placeholder="Bandung" /></label>
          {pesan && <p className="dw-ket" role="status">{pesan}</p>}
          <button className="btn btn-primary" type="submit" disabled={!siap || kirim}>{st.tampil ? 'Simpan perubahan' : 'Tampilkan di Dinding'}</button>
          {st.tampil && <button className="dw-reset dw-sembunyi" type="button" onClick={() => ubahTampilan(false)} disabled={kirim}>Sembunyikan namaku</button>}
        </>)}
      </form>
    </Overlay>
  );
}

function Foto({ o, segera }) {
  const [gagal, setGagal] = useState(!o.foto);
  return gagal ? <span className="dw-inisial">{awal(o.nama)}</span>
    : <img src={`/avatars/${o.user}.png`} alt="" loading={segera ? 'eager' : 'lazy'} onError={() => setGagal(true)} />;
}

// Jumlah kolom petak di layar lebar; kotak kosong mengisi baris terakhir sampai penuh.
const KOLOM = 20;

// Nama dari data IP sering setingkat kecamatan (Candi Prambanan, Utan): tempelkan ke kota terdekat
// di daftar koordinat kalau jaraknya dekat, supaya titiknya menyatu dengan kota yang dikenal orang.
function kotaTerdekat(k) {
  const rapi = rapikanKota(k.nama);
  if (KOTA[rapi] || !k.ll) return rapi;
  let best = null, jarak = 0.45;
  for (const [nama, [la, lo]] of Object.entries(KOTA)) {
    const d = Math.hypot(la - k.ll[0], lo - k.ll[1]);
    if (d < jarak) { jarak = d; best = nama; }
  }
  return best || rapi;
}

export default function Wall({ orang, kota }) {
  const { isEn, t } = useBahasa();
  const [mode, setMode] = useState('peta'); // 'peta' (default full 3D map) | 'daftar' (avatar list + top builders)
  const [pilih, setPilih] = useState(null);
  const [buka, setBuka] = useState(false);
  // Anggota Starter Pack (masuk lewat Google): inisial + nomor anggota saja, tanpa nama lengkap.
  const [anggota, setAnggota] = useState([]);
  const [totalAnggota, setTotalAnggota] = useState(0);
  const [totalGithub, setTotalGithub] = useState(0);
  const [bukaTampil, setBukaTampil] = useState(false);
  const [explore, setExplore] = useState(null);
  const [exploreFailed, setExploreFailed] = useState(false);
  // Kota anggota yang tidak mengisi kota sendiri, dihitung server dari IP masuk terakhir (cuma nama kota + jumlah).
  const [kotaIp, setKotaIp] = useState([]);
  const muatAnggota = () => fetch('/api/openindo/dinding', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (Array.isArray(j?.anggota)) setAnggota(j.anggota);
      if (typeof j?.total_anggota === 'number') setTotalAnggota(j.total_anggota);
      if (typeof j?.total_github === 'number') setTotalGithub(j.total_github);
    }).catch(() => {});
  useEffect(() => {
    const refresh = () => {
      muatAnggota();
      fetch('/api/openindo/explore', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (!j?.ok || !Array.isArray(j.builders)) return setExploreFailed(true);
          setExplore(j);
          setExploreFailed(false);
        }).catch(() => setExploreFailed(true));
    };
    refresh();
    fetch('/peta-ip.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (Array.isArray(j?.kota)) setKotaIp(j.kota); }).catch(() => {});
    const poll = setInterval(refresh, 15000);
    // Balik dari halaman masuk: buka formulir tampil langsung.
    if (new URLSearchParams(location.search).get('tampil') === '1') { setBukaTampil(true); history.replaceState(null, '', '/wall/'); }
    else if (location.hash === '#tambah') { setBuka(true); history.replaceState(null, '', '/wall/'); }
    return () => clearInterval(poll);
  }, []);
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') { setBuka(false); setBukaTampil(false); } };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);
  const tampil = useMemo(() => (pilih ? orang.filter((o) => o.kota === pilih) : orang), [orang, pilih]);
  // Kota anggota yang memilih tampil ikut peta dan peringkat, dirapikan dengan aturan yang sama dengan Dinding GitHub.
  const anggotaUnik = useMemo(() => uniqueMembers(orang, anggota), [orang, anggota]);
  const kotaSemua = useMemo(() => {
    const hit = new Map(kota.map((k) => [k.nama, k.n]));
    for (const a of anggotaUnik) if (a.kotaRapi) hit.set(a.kotaRapi, (hit.get(a.kotaRapi) || 0) + 1);
    const llIp = new Map();
    for (const k of kotaIp) {
      const nama = kotaTerdekat(k);
      hit.set(nama, (hit.get(nama) || 0) + k.n);
      if (!KOTA[nama] && k.ll) llIp.set(nama, k.ll);
    }
    return [...hit].map(([nama, n]) => ({ nama, n, ll: KOTA[nama] || llIp.get(nama) || null })).sort((x, y) => y.n - x.n || x.nama.localeCompare(y.nama, 'id'));
  }, [kota, anggotaUnik, kotaIp]);
  // Dinding selalu terasa penuh: sisa petak kosong sampai kelipatan baris, minimal 3 baris.
  const petakAnggota = pilih ? anggotaUnik.filter((a) => a.kotaRapi === pilih) : anggotaUnik;
  const terisi = tampil.length + petakAnggota.length;
  const totalJoined = orang.length + anggotaUnik.length;
  const kosong = Math.max(36 - terisi, (KOLOM - (terisi % KOLOM)) % KOLOM);
  return (
    <>
      <div className="dw-bar-top">
        <div className="dw-aksi" style={{ margin: 0 }}>
          <button className="btn btn-primary" type="button" onClick={() => setBukaTampil(true)}>{t('Tampilkan namaku', 'Display my name')}</button>
          <a className="btn btn-outline" href="/api/openindo/github/start">{t('Sambungkan GitHub', 'Connect GitHub')}</a>
        </div>

        <div className="dw-view-switch" role="tablist" aria-label={t('Pilih tampilan dinding', 'Choose wall view')}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'peta'}
            className={`dw-view-tab${mode === 'peta' ? ' is-active' : ''}`}
            onClick={() => setMode('peta')}
          >
            <span>{t('Globe 3D', '3D Globe')}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'daftar'}
            className={`dw-view-tab${mode === 'daftar' ? ' is-active' : ''}`}
            onClick={() => setMode('daftar')}
          >
            <span>{t('Daftar Avatar', 'Avatar List')}</span>
            <span className="dw-view-badge mono">{totalJoined.toLocaleString('id-ID')}</span>
          </button>
        </div>
      </div>

      {mode === 'peta' ? (
        <>
          <PetaHidup
            orang={orang}
            anggota={anggotaUnik}
            kotaSemua={kotaSemua}
            explore={explore}
            totalAnggota={totalAnggota || anggotaUnik.length}
            totalJoined={totalJoined}
            pilihKota={pilih}
            onPilihKota={(n) => setPilih(n)}
            onBukaDaftar={() => setMode('daftar')}
          />
          {kotaIp.length > 0 && (
            <p className="dw-sumber mono" style={{ marginTop: -12, marginBottom: 20 }}>
              {t('Sebaran kota yang belum diisi pengguna diperkirakan secara agregat dari jaringan saat masuk. ', 'Cities for members without a set city are estimated in aggregate from sign-in location. ')}
              <a href="https://db-ip.com" rel="noopener">IP geolocation by DB-IP</a>
            </p>
          )}
        </>
      ) : (
        <>
          <section className="dw-dinding" aria-label={t('Developer di dinding', 'Developers on the wall')}>
            <div className="dw-judul">
              <h2>
                {pilih
                  ? (isEn ? `Developers from ${pilih}` : `Developer dari ${pilih}`)
                  : <><span className="dw-jumlah">{totalJoined.toLocaleString('id-ID')}</span> {t('developer sudah gabung', 'developers joined')}</>}
              </h2>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                {pilih && <button type="button" className="dw-reset" onClick={() => setPilih(null)}>{t('Tampilkan semua', 'Show all')}</button>}
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setMode('peta')}>
                  {t('← Kembali ke Globe 3D', '← Back to 3D Globe')}
                </button>
              </div>
            </div>
            <ul className="dw-mosaik">
              {tampil.map((o, i) => (
                <li key={o.user}>
                  <a href={`/@${o.user}`} aria-label={`${o.nama}, ${o.kota}`}>
                    <Foto o={o} segera={i < 48} />
                    <span className="dw-cap"><b>{o.nama}</b>{o.kota}</span>
                  </a>
                </li>
              ))}
              {petakAnggota.map((a) => (
                <li key={`a${a.nomor}`} className={a.gh ? 'dw-anggota dw-gh' : `dw-anggota dw-w${a.nomor % 8}`}>
                  <a href={a.gh ? `/@${a.gh}/` : a.pid ? `/m/${a.pid}/` : undefined} aria-label={a.nama ? `${a.nama}, ${a.kota}` : (a.panggilan || a.gh || 'Anggota Starter Pack')}>
                    {a.gh && a.gh_foto ? <img src={`${a.gh_foto}${a.gh_foto.includes('?') ? '&' : '?'}s=96`} alt="" loading="lazy" /> : <span className="dw-inisial">{a.inisial}</span>}
                    <span className="dw-cap"><b>{a.nama || a.panggilan || 'Anggota'}</b>{a.kotaRapi || 'Starter Pack'}</span>
                  </a>
                </li>
              ))}
              <li><button type="button" className="dw-tempat" onClick={() => setBuka(true)} aria-label="Tambah namamu">+</button></li>
              {Array.from({ length: Math.max(0, kosong - 1) }, (_, i) => <li key={`k${i}`} className="dw-kosong" aria-hidden="true" />)}
            </ul>
          </section>

          <section className="dw-top-strip" aria-label={t('Top Builders .indo.dev', '.indo.dev Top Builders')}>
            <div className="dw-top-head">
              <div>
                <h2>{t('Top Builders .indo.dev (Situs Aktif Terbanyak)', '.indo.dev Top Builders (Most Active Sites)')}</h2>
                <p>
                  {t(
                    'Urutan Top dihitung dari jumlah situs .indo.dev yang benar-benar aktif (DNS/NS terpasang), bukan sekadar domain parkir.',
                    'Top ranking counts live .indo.dev sites with configured DNS or Custom NS, not idle parked domains.'
                  )}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <a className="btn btn-outline btn-sm" href="/explore/">
                  {t('Explore Semua Domain →', 'Explore All Domains →')}
                </a>
              </div>
            </div>
            {explore?.builders?.some((b) => b.is_top) ? (
              <div className="exp-builder-grid">
                {explore.builders.filter((b) => b.is_top).slice(0, 6).map((b) => {
                  const liveRatio = b.total_domains > 0 ? Math.min(100, Math.round((b.active_sites / b.total_domains) * 100)) : 0;
                  return (
                    <article key={b.handle} className={`exp-builder-card${b.rank <= 3 ? ` is-rank-${b.rank}` : ''}`}>
                      <div className="exp-builder-head">
                        <span className="exp-rank mono">#{b.rank}</span>
                        <div className="exp-builder-id">
                          <a href={b.profile_url || '/wall/'} className="exp-builder-name">{b.name}</a>
                          <span className="exp-builder-handle mono">
                            {b.github_login ? `@${b.github_login}` : t('Anggota', 'Member')}
                            {b.kota ? ` · ${b.kota}` : ''}
                          </span>
                        </div>
                        <div className="exp-builder-stat mono">
                          <span className="exp-stat-live">{b.active_sites} {t('aktif', 'live')}</span>
                          <span className="exp-stat-tot">/ {b.total_domains}</span>
                        </div>
                      </div>
                      <div className="exp-ratio-track" aria-hidden="true">
                        <span className="exp-ratio-fill" style={{ width: `${liveRatio}%` }} />
                      </div>
                      <div className="exp-builder-domains">
                        {(b.domains || []).slice(0, 3).map((d) => (
                          <a key={d.domain} href={`https://${d.domain}`} target="_blank" rel="noopener noreferrer" className={`exp-dom-pill mono${d.is_live ? ' is-live' : ''}`}>
                            <span className={`exp-dot-sm${d.is_live ? ' is-live' : ''}`} aria-hidden="true" />
                            <span>{d.domain}</span>
                          </a>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : explore?.stats?.active_sites === 0 && Number.isFinite(explore.stats.total_domains) ? (
              <div className="exp-empty">
                <div>
                  <strong>{t('Posisi Top #1 Builder masih kosong', 'The #1 Top Builder spot is open')}</strong>
                  <p>
                    {t(
                      `Saat ini ada ${explore?.stats?.total_domains ?? 0} domain .indo.dev terdaftar, dan belum ada yang diarahkan ke situs aktif. Pasang DNS di Dashboard untuk jadi Top #1.`,
                      `${explore?.stats?.total_domains ?? 0} .indo.dev domains are registered so far, all still parked. Point your DNS in Dashboard to claim #1.`
                    )}
                  </p>
                </div>
                <a className="btn btn-primary btn-sm" href="/dashboard/">{t('Atur DNS di Dashboard', 'Configure DNS')}</a>
              </div>
            ) : (
              <p className="dw-meta" role="status">
                {exploreFailed || explore
                  ? t('Peringkat belum tersedia. Kami akan mencoba lagi.', 'Rankings are unavailable. We’ll retry automatically.')
                  : t('Memuat peringkat...', 'Loading rankings...')}
              </p>
            )}
          </section>
        </>
      )}

      <Form buka={buka} onTutup={() => setBuka(false)} />
      <FormTampil buka={bukaTampil} onTutup={() => setBukaTampil(false)} onBerubah={muatAnggota} />
    </>
  );
}
