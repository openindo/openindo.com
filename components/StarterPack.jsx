'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Logo } from './Logo';
import { IkonGoogle, IkonKeluar, IkonPlus } from './Ikon';
import TombolTema from './TombolTema';
import { TombolBahasa, useBahasa } from './BahasaProvider';
import { NavLinks, SiteFooter } from './SiteNav';
import Overlay from './Overlay';
import DialogDomain from './DialogDomain';
import TrackerPerk from './TrackerPerk';
import Notif from './Notif';
import { notif } from '@/lib/notif';
import KartuBagikan from './KartuBagikan';
import KartuAnggota from './KartuAnggota';
import AjakGulir from './AjakGulir';
import Salin from './Salin';
import IndoDevHeroSearch from './IndoDevHeroSearch';
import OpenIndoAgentCard from './OpenIndoAgentCard';
import TanpacodingEcosystemCard from './TanpacodingEcosystemCard';
import { PACK, api, simpanRef, urlMasukGoogle } from '@/lib/api';
import { translatePerk } from '@/lib/i18n';
import { navigasiUtm, utm } from '@/lib/site';
import './dashboard.css';

const TUTUP_AWAL = Date.parse('2027-01-31T23:59:59+07:00');
const masuk = () => { location.href = urlMasukGoogle(); };

function TombolMasuk() {
  const { isEn } = useBahasa();
  return (
    <button className="btn btn-outline btn-nav perluMasuk" type="button" onClick={masuk}>
      <IkonGoogle size={14} />
      <span>{isEn ? 'Sign in' : 'Masuk'}<span className="nav-login-ext">{isEn ? ' with Google' : ' dengan Google'}</span></span>
    </button>
  );
}

const SUBJEK_PARTNER = encodeURIComponent('Slot partner Starter Pack OpenIndo');
function KartuPartner({ lebar = false }) {
  const { t } = useBahasa();
  return (
    <div className={`card kartu-partner${lebar ? ' kartu-partner-wide' : ''}`}>
      <div className="kepala">
        <div className="logo"><IkonPlus /></div>
        <div className="judul"><h3>{t('Slot partner', 'Partner slot')}</h3></div>
        <a className="btn btn-outline btn-sm" href={`mailto:halo@openindo.com?subject=${SUBJEK_PARTNER}`}>{t('Ajukan', 'Apply')}</a>
      </div>
      <p className="desc">{t('Punya produk buat developer dan pembuat di Indonesia? Taruh kredit, masa gratis, atau potongan harga di Starter Pack.', 'Building a product for developers in Indonesia? Offer credits, free tiers, or discounts in Starter Pack.')}</p>
      <div className="strip redup">{t('Slot tersedia', 'Slot available')}</div>
    </div>
  );
}
const slotPartner = (perks) => {
  const nonFeat = Array.isArray(perks) ? perks.filter((x) => !x?.featured).length : Number(perks || 0);
  if (nonFeat % 2 === 1) return [<KartuPartner key="partner-0" />];
  return [<KartuPartner key="partner-wide" lebar />];
};

function KartuGithub({ buka = false, services }) {
  const { t } = useBahasa();
  return (
    <div className="kartu-github">
      <p className="label">{t('Bangun bareng di GitHub', 'Build together on GitHub')}</p>
      <p className="sub">
        {buka
          ? t('Semua isi OpenIndo dirawat terbuka. Beri ⭐ Star untuk membuka klaim .indo.dev gratis, atau kirim PR untuk menambah jatah.', 'Everything on OpenIndo is maintained openly. Star the repo to unlock free .indo.dev claims, or submit PRs to grow the directory.')
          : t('Semua isi OpenIndo dirawat terbuka oleh komunitas (MIT License). Beri ⭐ Star untuk klaim .indo.dev gratis dan ikut lengkapi direktori langsung di GitHub.', 'Everything on OpenIndo is maintained openly under MIT License. Star the repo to unlock free .indo.dev claims and contribute directly on GitHub.')}
      </p>
      <ul>
        <li><a href="/wall/">{t('Masuk Dinding Developer', 'Join the Developer Wall')}</a>{buka ? <b>+5</b> : <span className="mono" style={{ fontSize: 12, color: 'var(--muted-fg)' }}>-&gt;</span>}</li>
        <li><a href="/free/">{t(`Tambah layanan ke katalog (${services}+)`, `Add a service to the catalog (${services}+)`)}</a>{buka ? <b>+2</b> : <span className="mono" style={{ fontSize: 12, color: 'var(--muted-fg)' }}>-&gt;</span>}</li>
        <li><a href="/open-source/">{t('Tambah repo open source Indonesia (64+)', 'Submit an Indonesian open-source repo (64+)')}</a>{buka ? <b>+1</b> : <span className="mono" style={{ fontSize: 12, color: 'var(--muted-fg)' }}>-&gt;</span>}</li>
        <li><a href="https://www.threads.com/search?q=indo.domains&serp_type=default" target="_blank" rel="noopener noreferrer">{t('Lihat ratusan post "indo.domains" di Threads', 'Browse hundreds of "indo.domains" posts on Threads')}</a><span className="mono" style={{ fontSize: 12, color: 'var(--muted-fg)' }}>↗</span></li>
      </ul>
      <a className="btn btn-primary btn-sm" href="https://github.com/openindo/openindo.com" target="_blank" rel="noopener noreferrer">{t('★ Star repo di GitHub', '★ Star repo on GitHub')}</a>
    </div>
  );
}

function useSisaWaktu(sampai) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return '...';
  const ms = Math.max(0, sampai - now); const j = Math.floor(ms / 3600000); const m = Math.floor((ms % 3600000) / 60000);
  return ms <= 0 ? 'sudah tutup' : j ? `${j} jam ${m} menit lagi` : `${m} menit lagi`;
}

function PanelLangkah({ me, perkDomain, buka, tutupAt, jamTutup, onKlaim, onPilih, sibuk }) {
  const sisaWaktu = useSisaWaktu(tutupAt);
  const diklaim = !!perkDomain?.diklaim;
  const sisa = me?.domain?.sisa_slot ?? 0;
  const terpakai = me?.domain?.terpakai ?? 0;
  const selesai2 = diklaim && sisa === 0 && terpakai > 0;
  const aktif = !diklaim ? 1 : sisa > 0 ? 2 : 3;
  const langkah = [
    {
      no: 1, judul: 'Klaim jatah domain', ok: diklaim,
      isi: diklaim ? `${perkDomain.slot || 3} domain gratis masuk ke akunmu` : `${perkDomain?.slot || 3} domain .my.id, .web.id, atau .biz.id gratis untuk akunmu sendiri, tahun pertama`,
      aksi: diklaim ? null : <button className="btn btn-primary btn-sm" type="button" onClick={onKlaim} disabled={!buka || sibuk}>{sibuk ? 'Sebentar…' : 'Klaim sekarang'}</button>,
    },
    {
      no: 2, judul: 'Pilih nama domain', ok: selesai2,
      isi: !diklaim ? 'Terbuka setelah jatah diklaim' : sisa > 0 ? `Masih ada ${sisa} domain yang bisa kamu daftarkan` : terpakai ? `${terpakai} domain sudah terdaftar atas namamu` : 'Jatah sudah habis',
      aksi: diklaim && sisa > 0 ? <button className="btn btn-primary btn-sm" type="button" onClick={onPilih} disabled={!buka}>Pilih domain</button>
        : terpakai ? <a className="btn btn-outline btn-sm" href="https://app.indo.domains/domains/" target="_blank" rel="noopener">Kelola domain</a> : null,
    },
    {
      no: 3, judul: 'Tambah jatah', ok: false,
      isi: 'Bagikan di sosmed, ajak teman, atau kontribusi di GitHub',
      aksi: <a className={`btn btn-sm ${aktif === 3 ? 'btn-primary' : 'btn-outline'}`} href="#tambah">Lihat caranya</a>,
    },
  ];
  return (
    <section className="langkah" aria-label="Langkah Starter Pack">
      <header className="langkah-kepala">
        <div>
          <h1>Starter Pack kamu</h1>
          <p>{buka ? <>Tutup {jamTutup()} WIB, <b>{sisaWaktu}</b>. Domain yang belum dipilih hangus.</> : 'Vol. 2 sudah ditutup. Domain yang sudah terdaftar tetap milikmu.'}</p>
        </div>
        <div className="langkah-sisa"><b className="mono">{sisa}</b><span>domain siap dipilih</span></div>
      </header>
      <ol className="langkah-daftar">
        {langkah.map((l) => (
          <li key={l.no} className={`${l.ok ? 'ok' : ''}${aktif === l.no && buka ? ' aktif' : ''}`}>
            <span className="langkah-no mono" aria-hidden="true">{l.ok ? '✓' : l.no}</span>
            <span className="langkah-teks"><b>{l.judul}</b><span>{l.isi}</span></span>
            <span className="langkah-aksi">{l.ok ? <span className="langkah-selesai">Selesai</span> : l.aksi}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

const VOLUME = [
  { id: '3', nama: 'Vol. 3', bulan: '31 Des 2026' },
  { id: '2', nama: 'Vol. 2', bulan: '12–13 Des 2026' },
  { id: '1', nama: 'Vol. 1', bulan: '28 Okt 2026' },
];
function PilihVol({ vol, onPilih }) {
  const { isEn, t } = useBahasa();
  const list = isEn
    ? [
        { id: '3', nama: 'Vol. 3', bulan: 'Dec 31, 2026' },
        { id: '2', nama: 'Vol. 2', bulan: 'Dec 12–13, 2026' },
        { id: '1', nama: 'Vol. 1', bulan: 'Oct 28, 2026' },
      ]
    : VOLUME;
  const tombol = useRef([]);
  const geser = (e, i) => {
    const arah = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!arah) return;
    e.preventDefault();
    const j = (i + arah + list.length) % list.length;
    onPilih(list[j].id); tombol.current[j]?.focus();
  };
  return (
    <div className="vol-pilih" role="tablist" aria-label={t('Volume Starter Pack', 'Starter Pack Editions')}>
      {list.map((v, i) => (
        <button key={v.id} ref={(el) => { tombol.current[i] = el; }} type="button" role="tab" aria-selected={vol === v.id}
          tabIndex={vol === v.id ? 0 : -1} onClick={() => onPilih(v.id)} onKeyDown={(e) => geser(e, i)}>
          {v.nama}<span>{v.bulan}</span>
        </button>
      ))}
    </div>
  );
}

function ArsipVol2({ me, onKembali }) {
  const { t } = useBahasa();
  return (
    <>
      <div className="hero">
        <div className="lockup">
          <Logo className="logo-hero" />
          <h2>Starter Pack</h2>
          <span className="vol">{t('Vol. 2 · 12–13 Des 2026 · SELESAI', 'Vol. 2 · Dec 12–13, 2026 · ENDED')}</span>
        </div>
        <p className="lead">{t('10 domain gratis (.my.id, .web.id, .biz.id) dari indo.domains plus domain premium pilihan anggota dari pulaudomain. Vol. 2 sudah selesai pada 13 Des 2026 pukul 22.45 WIB; domain yang terdaftar tetap milik pemiliknya.', '10 free domains (.my.id, .web.id, .biz.id) from indo.domains plus curated premium domains from pulaudomain. Vol. 2 closed on Dec 13, 2026 at 22:45 WIB; registered domains remain yours.')}</p>
        <div className="aksi">
          <button className="btn btn-outline btn-lg" type="button" onClick={onKembali}>{t('Lihat Vol. 3 (31 Des 2026)', 'View Vol. 3 (Dec 31, 2026)')}</button>
        </div>
      </div>
      <div className="grid">
        <div className="card">
          <div className="kepala">
            <div className="logo"><img src="/aset/indo-domains-ikon.svg" alt="indo.domains" /></div>
            <div className="judul"><h3>indo.domains</h3></div>
            {me && <a className="btn btn-outline btn-sm" href={utm('https://app.indo.domains/domains/', { medium: 'starter_pack_archive', content: 'vol2-indo-domains' })} target="_blank" rel="noopener">{t('Lihat domain', 'View domains')}</a>}
          </div>
          <p className="desc">{t('Platform domain Indonesia dengan DNS, Custom Nameserver, dan API/MCP yang siap untuk AI agent.', 'Indonesian domain platform with DNS, Custom Nameservers, and API/MCP ready for AI agents.')}</p>
          <div className="strip redup">{t('10 domain .my.id / .web.id / .biz.id gratis tahun pertama · Selesai 13 Des 2026', '10 free first-year .my.id / .web.id / .biz.id domains · Ended Dec 13, 2026')}</div>
        </div>
        <div className="card">
          <div className="kepala">
            <div className="logo"><img src="/aset/pulaudomain.svg" alt="pulaudomain" /></div>
            <div className="judul"><h3>pulaudomain</h3></div>
            <a className="btn btn-outline btn-sm" href={utm('https://pulaudomain.com/', { medium: 'starter_pack_archive', content: 'vol2-pulaudomain' })} target="_blank" rel="noopener">{t('Kunjungi', 'Visit')}</a>
          </div>
          <p className="desc">{t('Marketplace nama domain Indonesia pilihan dengan katalog khusus anggota Starter Pack.', 'Curated Indonesian domain marketplace with member-only Starter Pack picks.')}</p>
          <div className="strip redup">{t('Domain premium khusus anggota OpenIndo · Selesai 13 Des 2026', 'Member-exclusive premium domains · Ended Dec 13, 2026')}</div>
        </div>
      </div>
    </>
  );
}

function ArsipVol1({ me, onKembali }) {
  const { t } = useBahasa();
  return (
    <>
      <div className="hero">
        <div className="lockup">
          <Logo className="logo-hero" />
          <h2>Starter Pack</h2>
          <span className="vol">{t('Vol. 1 · 28 Okt 2026 · SELESAI', 'Vol. 1 · Oct 28, 2026 · ENDED')}</span>
        </div>
        <p className="lead">{t('Domain gratis dari indo.domains pada edisi perdana 28 Oktober 2026. Vol. 1 sudah selesai, domain yang terdaftar tetap milik pemiliknya.', 'Free domains from indo.domains in the inaugural Oct 28, 2026 edition. Vol. 1 has ended; registered domains remain yours.')}</p>
        <div className="aksi">
          <button className="btn btn-outline btn-lg" type="button" onClick={onKembali}>{t('Lihat Vol. 3 (31 Des 2026)', 'View Vol. 3 (Dec 31, 2026)')}</button>
        </div>
      </div>
      <div className="grid">
        <div className="card">
          <div className="kepala">
            <div className="logo"><img src="/aset/indo-domains-ikon.svg" alt="indo.domains" /></div>
            <div className="judul"><h3>indo.domains</h3></div>
            {me && <a className="btn btn-outline btn-sm" href={utm('https://app.indo.domains/domains/', { medium: 'starter_pack_archive', content: 'vol1-indo-domains' })} target="_blank" rel="noopener">{t('Lihat domain', 'View domains')}</a>}
          </div>
          <p className="desc">{t('Platform domain Indonesia yang bisa dipakai lewat dashboard maupun AI agent.', 'Indonesian domain platform built for both dashboard and AI agents.')}</p>
          <div className="strip redup">{t('Domain .my.id, .web.id, .biz.id gratis tahun pertama · Selesai 28 Okt 2026', 'Free first-year .my.id, .web.id, .biz.id domains · Ended Oct 28, 2026')}</div>
        </div>
      </div>
    </>
  );
}

export default function StarterPack({ children, catalog }) {
  const { isEn, t } = useBahasa();
  const [data, setData] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [perkKode, setPerkKode] = useState(null);
  const [menu, setMenu] = useState(false);
  const [sibuk, setSibuk] = useState(null);
  const [kilau, setKilau] = useState(null);
  const [vol, setVol] = useState('3');
  const [myDomains, setMyDomains] = useState([]);
  const akunRef = useRef(null);

  const me = data?.me || null;
  const tutupAt = data?.pack?.tutup_at || TUTUP_AWAL;
  const [kini, setKini] = useState(null);
  useEffect(() => {
    setKini(Date.now());
    const t = setInterval(() => setKini(Date.now()), 10000);
    return () => clearInterval(t);
  }, []);
  const buka = data?.pack?.status === 'buka' && (kini === null || kini < tutupAt);
  const perkDomain = data?.perks?.find((p) => p.jenis === 'domain') || null;

  const muat = useCallback(async () => {
    const r = await api(`/api/pack/${PACK}`);
    if (!r.ok || !r.perks) { setGagal(true); return null; }
    setGagal(false); setData(r);
    return r;
  }, []);

  useEffect(() => { simpanRef(); muat(); }, [muat]);
  useEffect(() => { document.body.classList.toggle('masuk', !!me); }, [me]);
  useEffect(() => {
    if (!me) { setMyDomains([]); return; }
    api('/api/domains').then((d) => {
      if (d?.ok && Array.isArray(d.domains)) setMyDomains(d.domains.filter((x) => x.status === 'active'));
    }).catch(() => {});
  }, [me]);

  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') { setDialog(null); setMenu(false); } };
    const luar = (e) => { if (akunRef.current && !akunRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener('keydown', esc);
    document.addEventListener('click', luar);
    return () => { document.removeEventListener('keydown', esc); document.removeEventListener('click', luar); };
  }, []);

  async function keluar() {
    await api('/api/openindo/logout', { method: 'POST' });
    location.reload();
  }

  const jamTutup = () => new Date(tutupAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).replace(':', '.');
  function tampilKode(p) { setPerkKode(p); setDialog('kode'); }

  async function klaim(p) {
    setSibuk(p.slug);
    const r = await api(`/api/pack/${PACK}/perks/${encodeURIComponent(p.slug)}/claim`, { method: 'POST' });
    setSibuk(null);
    if (r.status === 401 || r.error === 'wajib_google') { masuk(); return; }
    if (!r.ok) { notif({ jenis: 'gagal', judul: 'Klaim belum berhasil', isi: r.message || 'Coba lagi sebentar.' }); await muat(); return; }
    const baru = { ...p, ...r.perk };
    setKilau(p.slug); setTimeout(() => setKilau(null), 1400);
    if (baru.jenis === 'domain') {
      const slot = r.domain?.sisa_slot ?? baru.slot;
      notif({ judul: r.sudah ? 'Sudah kamu klaim' : 'Jatah domain masuk', isi: `Pilih nama sekarang, berlaku sampai ${jamTutup()} WIB`, angka: !r.sudah && slot ? `+${slot}` : null });
    } else if (baru.jenis === 'code') notif({ judul: `Kode ${p.brand || p.nama} siap`, isi: 'Salin dan pakai di situs mereka' });
    else notif({ judul: `Perk ${p.brand || p.nama} diambil`, isi: 'Katalognya terbuka di tab baru. Tombol Buka tetap ada di kartunya.' });
    setData((d) => ({
      ...d,
      perks: d.perks.map((x) => (x.slug === p.slug ? baru : x)),
      me: r.domain && d.me ? { ...d.me, domain: r.domain } : d.me,
    }));
    if (baru.jenis === 'domain') setDialog('domain');
    else if (baru.jenis === 'code') tampilKode(baru);
    else if (baru.jenis === 'link' && baru.url) navigasiUtm(baru.url, { medium: 'partner_card', campaign: baru.utm_campaign || 'openindo_partner', content: baru.slug, newTab: true });
  }

  function tombolPerk(p) {
    const mati = !me || !buka;
    const label = sibuk === p.slug ? t('Sebentar…', 'Wait...') : null;
    const tombol = (teks, onClick, disabled) => (
      <button className="btn btn-outline btn-sm" type="button" onClick={onClick} disabled={disabled || sibuk === p.slug}>{label || teks}</button>
    );
    if (p.jenis === 'soon') return tombol(t('Klaim', 'Claim'), null, true);
    if (p.jenis === 'code') {
      if (p.diklaim) return tombol(t('Lihat kode', 'View code'), () => tampilKode(p));
      if (p.habis) return tombol(t('Habis', 'Sold out'), null, true);
      if (!me) return tombol(t('Ambil kode', 'Get code'), () => masuk(), !buka);
      return tombol(t('Ambil kode', 'Get code'), () => klaim(p), !buka);
    }
    if (p.jenis === 'link') {
      if (p.url) {
        const campaign = p.utm_campaign || 'openindo_partner';
        const ctaText = isEn ? (p.cta_en || p.cta || 'Open') : (p.cta || 'Buka');
        const href = utm(p.url, { medium: 'partner_card', campaign, content: p.slug });
        return (
          <a
            className={p.featured ? 'btn btn-primary btn-featured' : 'btn btn-outline btn-sm'}
            href={href}
            data-utm-medium="partner_card"
            data-utm-campaign={campaign}
            data-utm-content={p.slug}
            target="_blank"
            rel="noopener"
          >
            {ctaText}
          </a>
        );
      }
      return tombol(t('Segera', 'Soon'), null, true);
    }
    if (p.jenis === 'domain') {
      if (p.diklaim) {
        return me?.domain?.sisa_slot > 0 && buka
          ? tombol(t('Pilih domain', 'Pick domain'), () => setDialog('domain'))
          : <a className="btn btn-outline btn-sm" href={utm('https://app.indo.domains/domains/', { medium: 'starter_pack', content: 'indo-domains' })} data-utm-medium="starter_pack" data-utm-content="indo-domains" target="_blank" rel="noopener">{t('Lihat domain', 'View domains')}</a>;
      }
      if (me && me.google === false) return tombol(t('Sambungkan Google', 'Connect Google'), masuk, !buka);
      return tombol(t('Klaim', 'Claim'), () => klaim(p), mati);
    }
    return null;
  }

  function kartu(rawPerk) {
    const p = translatePerk(rawPerk, isEn);
    const strip = p.jenis === 'domain' && p.diklaim && me?.domain
      ? isEn
        ? `${me.domain.sisa_slot} free domains left${me.domain.sisa_slot && buka ? ', until Dec 13 22:45 WIB' : ''}`
        : `Sisa ${me.domain.sisa_slot} domain gratis${me.domain.sisa_slot && buka ? ', sampai 13 Des 22.45 WIB' : ''}`
      : p.strip;
    const badgeText = p.featured ? (isEn ? (p.badge_en || 'FEATURED PARTNER') : (p.badge || 'PARTNER UTAMA')) : null;
    return (
      <div className={`card${p.featured ? ' card-featured' : ''}${kilau === p.slug ? ' kilau' : ''}`} key={p.slug}>
        <div className="kepala">
          <div className="logo">{p.logo ? <img src={p.logo} alt={p.nama || ''} /> : <span style={{ fontWeight: 600 }}>{(p.brand || '?')[0]}</span>}</div>
          <div className="judul">
            {badgeText && <span className="featured-badge">{badgeText}</span>}
            <h3>{p.nama}</h3>
            {p.jenis === 'code' && p.habis && !p.diklaim && <p className="habis">{t('Jatah sudah habis', 'Out of slots')}</p>}
          </div>
          {tombolPerk(p)}
        </div>
        <p className="desc">{p.deskripsi || ''}</p>
        <div className={`strip${p.jenis === 'soon' ? ' redup' : ''}`}>{strip || ''}</div>
      </div>
    );
  }

  const namaAkun = me ? me.nama || me.email : '';
  const huruf = (namaAkun.trim()[0] || '?').toUpperCase();

  return (
    <>
      <div className="nav-wrap">
        <nav className="top" aria-label="Navigasi utama">
          <div className="kiri-nav">
            <a className="merk" href="/" aria-label="OpenIndo"><Logo className="logo-svg" label="" /></a>
            <NavLinks aktif="pack" />
          </div>
          <div className="kanan">
            <TombolBahasa />
            <TombolTema />
            {!me && <TombolMasuk />}
            <div className="akun" ref={akunRef}>
              <button className="avatar" type="button" aria-haspopup="menu" aria-expanded={menu} aria-label={t('Akun', 'Account')} onClick={() => setMenu((m) => !m)}>
                {me?.foto
                  ? <img src={me.foto} alt="" referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', borderRadius: 999, objectFit: 'cover' }} />
                  : huruf}
              </button>
              <div className={`menu${menu ? ' buka' : ''}`} role="menu">
                <div className="nama"><span className="mini">{huruf}</span><span>{namaAkun}</span></div>
                <hr />
                <a role="menuitem" href="/dashboard/" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 4, fontSize: 14, textDecoration: 'none' }}>Dashboard</a>
                <a role="menuitem" href="/card/" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 4, fontSize: 14, textDecoration: 'none' }}>{t('Kartu Anggota', 'Member Card')}</a>
                <button role="menuitem" type="button" onClick={keluar}><IkonKeluar />{t('Keluar', 'Sign out')}</button>
              </div>
            </div>
          </div>
        </nav>
      </div>

      <main>
        {/* 1. Hero .indo.dev + Pixel-LED Emblem + Search Dock + 3-Card Trio ala a-i.sh */}
        <IndoDevHeroSearch me={me} catalog={catalog} />

        {/* 1b. Ringkasan cepat domain tersinkron saat sudah masuk (Starter Pack tetap di bawah!) */}
        {me && (
          <section className="sp-reg-strip" aria-label="Domain kamu di OpenIndo">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="rs-pill-badge">SYNC</span>
                <strong style={{ fontSize: 16 }}>{t('Domain kamu (tersinkron dari indo.domains)', 'Your domains (synced from indo.domains)')}</strong>
                <span className="mono" style={{ fontSize: 12.5, color: 'var(--muted-fg)' }}>
                  · {myDomains.length} {t('domain aktif', 'active domains')} ({myDomains.filter((d) => d.domain_name.endsWith('.indo.dev')).length} .indo.dev)
                </span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--muted-fg)' }}>
                {t('Kelola domain, sambungkan ke website atau aplikasimu, dan atur DNS langsung dari Dashboard OpenIndo.', 'Manage your domains, connect websites or apps, and update DNS directly from OpenIndo Dashboard.')}
              </p>
              {myDomains.length > 0 && (
                <div className="sp-reg-chips">
                  {myDomains.slice(0, 4).map((d) => (
                    <a key={d.id} className="sp-reg-chip" href={`/dashboard/?open=${encodeURIComponent(d.domain_name)}`}>
                      <span className="dev-dot" />
                      <span>{d.domain_name}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flexShrink: 0 }}>
              <a className="rs-btn-chrome rs-btn-sm" href="/dashboard/">{t('Buka Dashboard', 'Open Dashboard')}</a>
              <a className="btn btn-outline btn-sm" href="/dashboard/?tab=domains">{t('Kelola DNS', 'Manage DNS')}</a>
            </div>
          </section>
        )}

        {/* 2. Starter Pack OpenIndo terpadu langsung di bawah Hero */}
        <section id="starter-pack" className="sp-section" aria-label="OpenIndo Starter Pack">
          <div className="oi-sec-head" style={{ marginTop: 0 }}>
            <span className="rs-pill" style={{ marginBottom: 14 }}>
              <span className="rs-pill-badge">PACK</span>
              OpenIndo Starter Pack
            </span>
            <h2 className="oi-sec-title">{t('Perk produk lokal buat pembuat di Indonesia', 'Local product perks for Indonesian builders')}</h2>
            <p className="oi-sec-sub">
              {t('Kumpulan domain, kredit, dan potongan harga dari produk lokal. Satu akun OpenIndo berlaku untuk Starter Pack dan .indo.dev.', 'Curated domains, credits, and discounts from Indonesian indie products. One OpenIndo account covers both Starter Pack and .indo.dev.')}
            </p>
          </div>

          <PilihVol vol={vol} onPilih={setVol} />

          {vol === '1' ? <ArsipVol1 me={me} onKembali={() => setVol('3')} /> : vol === '2' ? <ArsipVol2 me={me} onKembali={() => setVol('3')} /> : <>
            {me && data && perkDomain && (
              <PanelLangkah me={me} perkDomain={perkDomain} buka={buka} tutupAt={tutupAt} jamTutup={jamTutup}
                onKlaim={() => perkDomain && klaim(perkDomain)} onPilih={() => setDialog('domain')} sibuk={!!perkDomain && sibuk === perkDomain.slug} />
            )}

            {me && (
              <section className="sp-kartu" id="kartu" aria-label={t('Kartu anggota', 'Member card')}>
                <h2 className="blok-judul">{t('Kartu anggota kamu', 'Your member card')}</h2>
                <p className="blok-sub">{t('Nomor join dan kotamu di peta. Simpan jadi gambar lalu bagikan ke sosmed, orang yang gabung lewat kamu tercatat di akunmu', 'Your join number and city on the map. Save as an image and share it on social media.')}</p>
                <KartuAnggota />
                <a className="ka-ajak" href="/wall/?tampil=1">
                  <span><b>{t('Kamu sudah ada di Dinding Developer Indonesia', 'You are on the Indonesian Developer Wall')}</b><small>{t('Tampilkan nama dan kotamu, titik kotamu ikut menyala di peta', 'Show your name and city so your city lights up on the map')}</small></span>
                  <span className="tracker-pil">{t('Buka Dinding', 'Open Wall')}</span>
                </a>
              </section>
            )}

            {!me && (
              <div className="hero">
                <div className="lockup">
                  <Logo className="logo-hero" />
                  <h2>Starter Pack</h2>
                  <span className="vol">{t('Vol. 3 · 31 Des 2026 – 31 Jan 2027 · DIBUKA', 'Vol. 3 · Dec 31, 2026 – Jan 31, 2027 · OPEN')}</span>
                </div>
                <p className="lead">
                  {data?.pack?.status === 'tutup'
                    ? t('Vol. 3 sudah ditutup. Terima kasih sudah ikut. Vol. berikutnya diumumkan di sini.', 'Vol. 3 has closed. Thanks for joining! The next edition will be announced here.')
                    : t('Unlimited domain .indo.dev gratis (⭐ Star GitHub) plus kode diskon eksklusif Pabrik Video, Claude Code Motion, wafa.st, dan a-i.sh. Masuk sekali, klaim semuanya.', 'Unlimited free .indo.dev domains (⭐ GitHub Star) plus exclusive discount codes for Pabrik Video, Claude Code Motion, wafa.st, and a-i.sh. Sign in once and claim them all.')}
                </p>
              </div>
            )}

            {!me && (
              data ? (
                <div className="grid">{data.perks.map(kartu)}{slotPartner(data.perks)}</div>
              ) : gagal ? (
                <div className="grid"><div className="kosong">{t('Daftar perk gagal dimuat. Muat ulang halaman sebentar lagi.', 'Failed to load perks. Please refresh in a moment.')}</div>{slotPartner(1)}</div>
              ) : (
                <div className="grid skeleton" aria-busy="true"><div className="card" /><div className="card" />{slotPartner(2)}</div>
              )
            )}

            {!me && data && (
              <section className="tambah-jatah" aria-label={t('Dashboard dan kontribusi', 'Dashboard and contributions')}>
                <div className="kartu-tamu">
                  <p className="label">
                    {buka
                      ? t('Klaim perk & kelola domain di satu tempat', 'Claim perks & manage domains in one place')
                      : t('Kelola .indo.dev & tunggu Vol. berikutnya', 'Manage .indo.dev & watch for the next Vol.')}
                  </p>
                  <p className="sub">
                    {buka
                      ? t('Tiap kontribusi ke OpenIndo dicatat di akunmu. Saat Starter Pack dibuka lagi, perknya beda lagi dari produk lokal lain.', 'Every contribution to OpenIndo is tracked in your account, with fresh perks from local products each edition.')
                      : t('Starter Pack Vol. 2 sudah ditutup. Kamu tetap bisa klaim nama .indo.dev gratis tahun pertama dan mengelola domain yang tersinkron dari indo.domains.', 'Starter Pack Vol. 2 has ended. You can still manage your .indo.dev names and domains synced from indo.domains in one dashboard.')}
                  </p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <a className="btn btn-primary btn-sm" href="/dashboard/">{t('Buka Dashboard', 'Open Dashboard')}</a>
                    <a className="btn btn-outline btn-sm" href="/card/">{t('Kartu Anggota', 'Member Card')}</a>
                  </div>
                </div>
                <KartuGithub buka={buka} services={catalog.services} />
              </section>
            )}

            {me && buka && perkDomain && (
              <div id="tambah" className="tambah-blok">
                <h2 className="blok-judul">Tambah jatah domain</h2>
                <p className="blok-sub">Tiap cara di bawah menambah jatah sampai {jamTutup()} WIB. Angka di kanan menunjukkan berapa domain yang kamu dapat.</p>
                <TrackerPerk versi={`${me.domain?.sisa_slot ?? ''}:${me.domain?.terpakai ?? ''}`} onKlaim={() => perkDomain && klaim(perkDomain)} />
                <section className="tambah-jatah" id="bagikan" aria-label="Bagikan">
                  <KartuBagikan me={me} onBonus={muat} />
                  <KartuGithub buka services={catalog.services} />
                </section>
              </div>
            )}

            {me && data && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                  <h2 className="blok-judul" style={{ margin: 0 }}>{t('Perk dari produk lokal', 'Local product perks')}</h2>
                  <span className="vol">{t('Vol. 3 · 31 Des 2026 – 31 Jan 2027 · DIBUKA', 'Vol. 3 · Dec 31, 2026 – Jan 31, 2027 · OPEN')}</span>
                </div>
                <div className="grid">{data.perks.map(kartu)}{slotPartner(data.perks)}</div>
              </>
            )}
          </>}
        </section>

        {/* 2b. Ekosistem OpenIndo x Tanpacoding (0 bingung, 2 situs 1 kesatuan) */}
        <TanpacodingEcosystemCard source="home" />

        {/* 3. YC-style AI Agent Connect Card ala a-i.sh */}
        <OpenIndoAgentCard />

        {/* 3b. Kebijakan Penggunaan, Penafian Hukum & Anti-Penyalahgunaan (Ala Registrar) */}
        <section
          id="kebijakan-hukum"
          aria-labelledby="legalJudul"
          style={{
            marginTop: 56,
            marginBottom: 40,
            padding: '28px 24px',
            borderRadius: 16,
            border: '1px solid var(--border)',
            background: 'var(--card)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#ef3340',
                  marginBottom: 6,
                }}
              >
                {t('Kepatuhan Registri & Perlindungan Publik', 'Registry Compliance & Public Safety')}
              </span>
              <h2 id="legalJudul" className="blok-judul" style={{ margin: 0 }}>
                {t('Kebijakan Penggunaan, Penafian Hukum & Anti-Penyalahgunaan', 'Acceptable Use, Legal Disclaimer & Anti-Abuse Policy')}
              </h2>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a className="btn btn-primary" href="/dev/report/">
                {t('Lapor Penyalahgunaan', 'Report Abuse')}
              </a>
              <a className="btn btn-ghost" href="/dev/policies/">
                {t('Kebijakan Lengkap', 'Full Policies')}
              </a>
              <a
                className="btn btn-ghost"
                href="https://github.com/openindo/openindo.com/blob/main/policies/BLOCKLIST_AND_TRANSPARENCY.md"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('Daftar Blokir & Transparansi ↗', 'Blocklist & Transparency ↗')}
              </a>
              <a
                className="btn btn-ghost"
                href="https://github.com/openindo/openindo.com/tree/main/policies"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('Dokumen di GitHub ↗', 'GitHub Legal Docs ↗')}
              </a>
            </div>
          </div>

          <p style={{ margin: '0 0 20px', fontSize: 14, lineHeight: 1.65, color: 'var(--muted-fg)' }}>
            {t(
              'OpenIndo dan indo.domains beroperasi semata-mata sebagai penyedia infrastruktur pencatatan & resolusi DNS teknis yang netral. Kami menerapkan standar anti-penyalahgunaan ala registrar untuk melindungi publik, developer, dan reputasi ekstensi .indo.dev.',
              'OpenIndo and indo.domains operate strictly as neutral technical DNS naming intermediaries. We enforce registrar-grade anti-abuse policies to protect the public, developers, and the integrity of .indo.dev.'
            )}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 14,
            }}
          >
            <div style={{ padding: 16, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 700, color: 'var(--fg)' }}>
                {t('Nol Toleransi Konten Ilegal', 'Zero Tolerance for Illegal Use')}
              </h3>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--muted-fg)' }}>
                {t(
                  'Dilarang keras untuk penipuan/phishing, judi online (judol), SARA/ujaran kebencian, malware, CSAM, dan pencatutan merek/instansi. Dilindungi 142.000+ aturan blokir otomatis & tindakan serverHold segera (< 6 jam SLA).',
                  'Strictly prohibited for fraud/phishing, online gambling (judol), hate speech/SARA, malware, CSAM, and brand impersonation. Protected by 142,000+ automated block rules & immediate serverHold (< 6h SLA).'
                )}
              </p>
            </div>

            <div style={{ padding: 16, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 700, color: 'var(--fg)' }}>
                {t('Tanggung Jawab Penuh Pendaftar', 'Sole Registrant Liability')}
              </h3>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--muted-fg)' }}>
                {t(
                  'Pemilik subdomain .indo.dev bertanggung jawab penuh secara perdata dan pidana atas seluruh konten & aktivitasnya, serta membebaskan OpenIndo dan mitra infrastruktur dari klaim pihak ketiga (UU ITE & Permenkominfo 5/2020).',
                  'Each .indo.dev registrant bears full civil and criminal liability for all content and activities under their subdomain and indemnifies OpenIndo and its infrastructure partners against third-party claims.'
                )}
              </p>
            </div>

            <div style={{ padding: 16, borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 700, color: 'var(--fg)' }}>
                {t('Log Audit & Kerja Sama Hukum', 'Audit Trail & Lawful Cooperation')}
              </h3>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--muted-fg)' }}>
                {t(
                  'WHOIS/RDAP publik meredaksi data pribadi (UU PDP No. 27/2022), namun seluruh pendaftaran terdata dalam log audit (akun terverifikasi, IP, waktu) dan dapat diserahkan ke aparat penegak hukum atas permintaan sah.',
                  'Public WHOIS/RDAP redacts personal data (UU PDP / RFC 9537), while registration audit logs (verified account, IP, timestamps) are retained for lawful disclosure to competent authorities.'
                )}
              </p>
            </div>
          </div>
        </section>

        {/* 4. FAQ */}
        {children}
      </main>

      <SiteFooter />

      <Overlay buka={dialog === 'why'} onTutup={() => setDialog(null)} labelId="whyJudul">
        <h2 id="whyJudul">Kenapa harus masuk?</h2>
        <p className="sub">Supaya satu orang satu jatah. Masuk dengan Google, perk masuk ke akun OpenIndo kamu. Sudah punya akun indo.domains? Masuk dengan email dan sandi yang biasa kamu pakai, jatah dan profilmu langsung jadi.</p>
      </Overlay>

      <Notif />
      <AjakGulir />
      <DialogDomain buka={dialog === 'domain'} onTutup={() => setDialog(null)} me={me} tutupAt={tutupAt} muatUlang={muat} aturan={perkDomain?.aturan} />

      <Overlay buka={dialog === 'kode'} onTutup={() => setDialog(null)} labelId="kodeJudul" dialogStyle={{ maxWidth: 440 }}>
        <h2 id="kodeJudul">Kode {perkKode?.brand}</h2>
        <p className="sub">{perkKode?.strip || ''}</p>
        <div className="isi">
          <div className="kode"><code className="kupon">{perkKode?.kode || '–'}</code><Salin teks={perkKode?.kode || ''} style={{ alignSelf: 'center' }} /></div>
          {perkKode?.url && <a className="btn btn-primary btn-lg" href={utm(perkKode.url)} target="_blank" rel="noopener" style={{ marginTop: 16, display: 'flex' }}>Pakai di situsnya</a>}
        </div>
      </Overlay>
    </>
  );
}
