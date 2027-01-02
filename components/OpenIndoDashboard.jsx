'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Logo } from './Logo';
import { IkonGoogle, IkonKeluar } from './Ikon';
import TombolTema from './TombolTema';
import { TombolBahasa, useBahasa } from './BahasaProvider';
import OpenIndoAgentCard from './OpenIndoAgentCard';
import { GitHubStarModal, fetchGitHubStarStatus } from './GitHubStarGate';
import SyncBridge from './SyncBridge';
import OpenIndoTopologyCanvas from './OpenIndoTopologyCanvas';
import { navigasiUtm } from '@/lib/site';
import { PACK, api, urlMasukGoogle, urlMasukIndo } from '@/lib/api';
import { translatePerk } from '@/lib/i18n';
import { utm } from '@/lib/site';
import './dashboard.css';
import './indodev.css';

const REGISTRY_API = 'https://registry.openindo.com';
const CHIPS = ['proyek', 'studio', 'karya', 'warung', 'pelita'];
const rp = (n) => (Number(n) === 0 ? 'Gratis' : 'Rp ' + Number(n).toLocaleString('id-ID'));

const VALID_TABS = new Set(['overview', 'domains', 'register', 'starterpack', 'agent']);
const SUB_TO_SLUG = { dns: 'dns', ns: 'nameservers', settings: 'settings' };
const SLUG_TO_SUB = { dns: 'dns', nameservers: 'ns', ns: 'ns', settings: 'settings' };

function parseDashboardRoute(pathname = '/dashboard/', search = '') {
  const cleanPath = String(pathname || '/dashboard/').replace(/\/+$/, '');
  const qs = new URLSearchParams(search || '');
  const domMatch = cleanPath.match(/^\/dashboard\/domains\/([^/]+)(?:\/(dns|nameservers|ns|settings))?$/i);
  if (domMatch) {
    let slug = '';
    try { slug = decodeURIComponent(domMatch[1]).trim().toLowerCase(); } catch { slug = domMatch[1].trim().toLowerCase(); }
    const subKey = domMatch[2] ? (SLUG_TO_SUB[domMatch[2].toLowerCase()] || 'dns') : 'dns';
    return { tab: 'domains', domainSlug: slug, domainSub: subKey, registerMode: 'single', legacyQuery: false };
  }
  if (/^\/dashboard\/register\/bulk$/i.test(cleanPath)) {
    return { tab: 'register', domainSlug: '', domainSub: 'dns', registerMode: 'bulk', legacyQuery: false };
  }
  const tabMatch = cleanPath.match(/^\/dashboard\/(domains|register|starterpack|agent)$/);
  if (tabMatch) {
    return { tab: tabMatch[1], domainSlug: '', domainSub: 'dns', registerMode: 'single', legacyQuery: false };
  }
  const open = (qs.get('open') || qs.get('domain') || '').trim().toLowerCase();
  if (open) return { tab: 'domains', domainSlug: open, domainSub: 'dns', registerMode: 'single', legacyQuery: true };
  const qTab = (qs.get('tab') || '').trim().toLowerCase();
  if (qTab && VALID_TABS.has(qTab)) return { tab: qTab, domainSlug: '', domainSub: 'dns', registerMode: 'single', legacyQuery: true };
  return { tab: 'overview', domainSlug: '', domainSub: 'dns', registerMode: 'single', legacyQuery: false };
}

function buildDashboardPath(tab, domainSlug = '', extraSearch = '', domainSub = 'dns', registerMode = 'single') {
  let base = '/dashboard/';
  if (tab === 'domains' && domainSlug) {
    const subSlug = SUB_TO_SLUG[domainSub] || 'dns';
    base = `/dashboard/domains/${encodeURIComponent(domainSlug.toLowerCase())}/${subSlug}/`;
  } else if (tab === 'register' && registerMode === 'bulk') {
    base = '/dashboard/register/bulk/';
  } else if (tab && tab !== 'overview' && VALID_TABS.has(tab)) {
    base = `/dashboard/${tab}/`;
  }
  return extraSearch ? `${base}${extraSearch.startsWith('?') ? extraSearch : `?${extraSearch}`}` : base;
}

const QUICK_CONNECT = [
  {
    id: 'vercel',
    label: 'Vercel',
    logo: '/logos/vercel.png',
    sub: '1-Klik · Instan / Custom',
    badge: 'Instan',
    mode: 'vercel',
    placeholder: 'proyekku.vercel.app atau cname.vercel-dns.com',
    defaultTarget: 'cname.vercel-dns.com',
    dashUrl: 'https://vercel.com/dashboard',
    dashLabel: 'Buka Vercel ↗',
    hint: 'Paste alamat .vercel.app biar langsung live dalam 5 detik, atau pakai cname.vercel-dns.com + tempel TXT vc-domain-verify (otomatis terbit di _vercel.indo.dev).',
  },
  {
    id: 'cfpages',
    label: 'Cloudflare Pages',
    logo: '/logos/cloudflare-pages.png',
    sub: '1-Klik · *.pages.dev',
    badge: 'Instan',
    mode: 'cname',
    placeholder: 'proyekku.pages.dev',
    defaultTarget: '',
    dashUrl: 'https://dash.cloudflare.com/',
    dashLabel: 'Buka Cloudflare ↗',
    hint: 'Paste alamat *.pages.dev kamu. Otomatis aktif lewat Edge Proxy dengan SSL penuh tanpa bentrok Error 1014.',
  },
  {
    id: 'ghpages',
    label: 'GitHub Pages',
    logo: '/logos/github-pages.png',
    sub: '1-Klik · 4 IP Resmi',
    badge: '1-Klik',
    mode: 'ghpages',
    placeholder: 'username GitHub (opsional, untuk www)',
    defaultTarget: '',
    dashUrl: 'https://github.com/',
    dashLabel: 'Buka GitHub ↗',
    hint: 'Otomatis pasang 4 IP resmi GitHub Pages sekaligus (+ CNAME www jika isi username). Lalu simpan domain di Settings -> Pages repo kamu.',
  },
  {
    id: 'netlify',
    label: 'Netlify',
    logo: '/logos/netlify.png',
    sub: '1-Klik · Direct SSL',
    badge: '1-Klik',
    mode: 'cname',
    placeholder: 'namasite.netlify.app atau apex-loadbalancer.netlify.com',
    defaultTarget: 'apex-loadbalancer.netlify.com',
    dashUrl: 'https://app.netlify.com/',
    dashLabel: 'Buka Netlify ↗',
    hint: 'Tempel alamat *.netlify.app atau gunakan apex-loadbalancer.netlify.com, lalu klik Sambungkan Sekarang.',
  },
  {
    id: 'railway',
    label: 'Railway',
    logo: '/logos/railway.png',
    sub: '1-Klik · up.railway.app',
    badge: 'Instan',
    mode: 'cname',
    placeholder: 'proyek.up.railway.app',
    defaultTarget: '',
    dashUrl: 'https://railway.com/dashboard',
    dashLabel: 'Buka Railway ↗',
    hint: 'Tempel domain *.up.railway.app dari tab Networking proyek Railway kamu, lalu klik Sambungkan.',
  },
  {
    id: 'render',
    label: 'Render',
    logo: '/logos/render.svg',
    sub: '1-Klik · onrender.com',
    badge: 'Instan',
    mode: 'cname',
    placeholder: 'proyek.onrender.com',
    defaultTarget: '',
    dashUrl: 'https://dashboard.render.com/',
    dashLabel: 'Buka Render ↗',
    hint: 'Tempel alamat *.onrender.com dari layanan Web Service atau Static Site Render kamu.',
  },
  {
    id: 'firebase',
    label: 'Firebase Hosting',
    logo: '/logos/firebase-hosting.png',
    sub: '1-Klik · web.app',
    badge: 'Instan',
    mode: 'cname',
    placeholder: 'proyek.web.app',
    defaultTarget: '',
    dashUrl: 'https://console.firebase.google.com/',
    dashLabel: 'Buka Firebase ↗',
    hint: 'Tempel alamat *.web.app atau *.firebaseapp.com dari Firebase Hosting kamu.',
  },
  {
    id: 'vps',
    label: 'VPS / Server IP',
    logo: '',
    sub: '1-Klik · A Record IPv4',
    badge: 'SSL Gratis',
    mode: 'ip',
    placeholder: '43.173.x.x',
    defaultTarget: '',
    dashUrl: '',
    dashLabel: '',
    hint: 'Masukkan IPv4 publik server VPS/Docker/Coolify kamu. Langsung dapat HTTPS Cloudflare gratis.',
  },
];

const DNS_PRESETS = [
  { label: 'Vercel TXT Verifikasi', logo: '/logos/vercel.png', type: 'TXT', name: '_vercel', value: 'vc-domain-verify=', hint: 'Tempel nilai verifikasi TXT dari Vercel. Sistem otomatis menerbitkan ke _vercel.indo.dev.' },
  { label: 'Cloudflare Tunnel', logo: '/logos/cloudflare-quick-tunnels.png', type: 'CNAME', name: '@', value: 'xxx.trycloudflare.com', hint: 'Tempel host trycloudflare.com atau cfargotunnel.com kamu.' },
  { label: 'Fly.io', logo: '/logos/fly-io.png', type: 'CNAME', name: '@', value: 'proyek.fly.dev', hint: 'Tempel alamat *.fly.dev dari aplikasi Fly.io kamu.' },
  { label: 'Deno Deploy', logo: '/logos/deno-deploy.png', type: 'CNAME', name: '@', value: 'proyek.deno.dev', hint: 'Tempel alamat *.deno.dev dari proyek Deno Deploy kamu.' },
];

function cleanHostInput(raw) {
  return String(raw || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .replace(/\.$/, '')
    .toLowerCase();
}

function isDomainLive(d) {
  if (!d) return false;
  if (Number(d.jumlah_record || 0) > 0) return true;
  const ns = Array.isArray(d.nameservers) ? d.nameservers : [];
  if (!ns.length) return false;
  return !ns.every((x) => String(x).toLowerCase().endsWith('.openindo.com') || String(x).toLowerCase().endsWith('.indo.domains'));
}

const NS_PRESETS = [
  { label: 'DNS Bawaan OpenIndo', logo: '', mode: 'hosted', ns: ['ns1.openindo.com', 'ns2.openindo.com'] },
  { label: 'Vercel DNS', logo: '/logos/vercel.png', mode: 'custom', ns: ['ns1.vercel-dns.com', 'ns2.vercel-dns.com'] },
  { label: 'Cloudflare DNS', logo: '/logos/cloudflare-dns.png', mode: 'custom', ns: ['ns1.cloudflare.com', 'ns2.cloudflare.com'] },
  { label: 'Bunny DNS', logo: '/logos/bunny-net.png', mode: 'custom', ns: ['kiki.bunny.net', 'coco.bunny.net'] },
  { label: 'DigitalOcean', logo: '', mode: 'custom', ns: ['ns1.digitalocean.com', 'ns2.digitalocean.com', 'ns3.digitalocean.com'] },
];

function fmtDate(ms) {
  if (!ms) return '–';
  const n = Number(ms);
  const d = new Date(n > 1e11 ? n : n * 1000);
  if (Number.isNaN(d.getTime())) return '–';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function daysLeft(ms) {
  if (!ms) return null;
  const n = Number(ms);
  const t = n > 1e11 ? n : n * 1000;
  return Math.ceil((t - Date.now()) / 86400000);
}

function lifePercent(regMs, expMs) {
  const r = Number(regMs);
  const e = Number(expMs);
  if (!r || !e || e <= r) return null;
  const pct = ((e - Date.now()) / (e - r)) * 100;
  return Math.max(4, Math.min(100, pct));
}

function Ikon({ d, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d}
    </svg>
  );
}

const IC = {
  grid: <><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /></>,
  globe: <><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></>,
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  gift: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" /></>,
  term: <><polyline points="4 17 10 11 4 5" /><line x1="12" x2="20" y1="19" y2="19" /></>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m9 12 2 2 4-4" /></>,
  card: <><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></>,
  menu: <><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="18" y2="18" /></>,
  panel: <><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /></>,
};

function DomainControlDrawer({ dom, activeSub = 'dns', onChangeSub, initialDns = null, onRefresh, onNotice }) {
  const sub = activeSub || 'dns';
  const setSub = (next) => { if (onChangeSub) onChangeSub(next); };
  const [records, setRecords] = useState(() => (Array.isArray(initialDns?.records) ? initialDns.records : []));
  const [recLoading, setRecLoading] = useState(() => !initialDns);
  const [recErr, setRecErr] = useState('');
  const [delegasiKita, setDelegasiKita] = useState(() => (initialDns ? initialDns.delegasi_ke_kita !== false : true));
  const reqSeqRef = useRef(0);
  const hydratedRef = useRef(Boolean(initialDns));

  const [recType, setRecType] = useState('CNAME');
  const [recName, setRecName] = useState('@');
  const [recVal, setRecVal] = useState('');
  const [recTtl, setRecTtl] = useState('300');
  const [recPrio, setRecPrio] = useState('10');
  const [recSaving, setRecSaving] = useState(false);
  const [quickBusy, setQuickBusy] = useState('');
  const [presetHint, setPresetHint] = useState('');

  // Inline edit state
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('@');
  const [editVal, setEditVal] = useState('');
  const [editTtl, setEditTtl] = useState('300');
  const [editPrio, setEditPrio] = useState('10');
  const [editSaving, setEditSaving] = useState(false);

  const valInputRef = useRef(null);

  useEffect(() => {
    try {
      const qs = new URLSearchParams(window.location.search);
      const qDom = (qs.get('domain') || qs.get('open') || '').trim().toLowerCase();
      const qType = (qs.get('type') || '').trim().toUpperCase();
      const qName = (qs.get('name') || '@').trim();
      const qVal = (qs.get('value') || '').trim();
      if (qDom && qDom === dom.domain_name.toLowerCase() && qType && qVal) {
        setRecType(qType);
        setRecName(qName || '@');
        setRecVal(qVal);
        setPresetHint('Record DNS sudah diisi otomatis dari tautan handoff. Cek nilainya lalu klik + Tambah.');
      }
    } catch {}
  }, [dom.domain_name]);

  const [dohBusy, setDohBusy] = useState(false);
  const [dohData, setDohData] = useState(null);

  const isIndoDev = dom.domain_name.endsWith('.indo.dev');
  const currentNs = Array.isArray(dom.nameservers) ? dom.nameservers : [];
  const defaultIsHosted =
    !currentNs.length ||
    currentNs.every((x) => String(x).toLowerCase().endsWith('.openindo.com') || String(x).toLowerCase().endsWith('.indo.domains'));

  const [nsMode, setNsMode] = useState(defaultIsHosted ? 'hosted' : 'custom');
  const [nsList, setNsList] = useState(defaultIsHosted ? ['', ''] : currentNs);
  const [nsSaving, setNsSaving] = useState(false);

  const [lockVal, setLockVal] = useState(!!dom.transfer_lock);
  const [lockBusy, setLockBusy] = useState(false);

  // Interactive 1-Click Connect wizard state
  const [activePresetId, setActivePresetId] = useState('');
  const [presetTarget, setPresetTarget] = useState('');
  const [presetExtra, setPresetExtra] = useState('');
  const activePreset = useMemo(() => QUICK_CONNECT.find((q) => q.id === activePresetId) || null, [activePresetId]);

  const loadDns = useCallback(async () => {
    const seq = ++reqSeqRef.current;
    setRecLoading(true);
    setRecErr('');
    try {
      const r = await api(`/api/domains/${encodeURIComponent(dom.domain_name)}/dns`);
      if (seq !== reqSeqRef.current) return;
      if (r.ok) {
        setRecords(r.records || []);
        setDelegasiKita(r.delegasi_ke_kita !== false);
      } else {
        setRecErr(r.message || r.error || 'Gagal memuat record DNS. Coba muat ulang.');
      }
    } finally {
      if (seq === reqSeqRef.current) setRecLoading(false);
    }
  }, [dom.domain_name]);

  useEffect(() => {
    if (hydratedRef.current && initialDns) {
      hydratedRef.current = false;
      setRecords(initialDns.records || []);
      setDelegasiKita(initialDns.delegasi_ke_kita !== false);
      setRecLoading(false);
      setRecErr('');
    } else {
      loadDns();
    }
    setDohData(null);
    setLockVal(!!dom.transfer_lock);
    setActivePresetId('');
    setPresetTarget('');
    setPresetExtra('');
  }, [loadDns, dom.domain_name, dom.transfer_lock]);

  function selectQuickPreset(q) {
    if (activePresetId === q.id) {
      setActivePresetId('');
      return;
    }
    setActivePresetId(q.id);
    setPresetTarget(q.defaultTarget || '');
    setPresetExtra('');
    setPresetHint('');
  }

  async function submitQuickConnect(e) {
    e.preventDefault();
    if (!activePreset) return;
    const q = activePreset;
    const targetClean = cleanHostInput(presetTarget);
    const toCreate = [];

    if (q.mode === 'ghpages') {
      toCreate.push(
        { type: 'A', name: '@', value: '185.199.108.153', ttl: 300 },
        { type: 'A', name: '@', value: '185.199.109.153', ttl: 300 },
        { type: 'A', name: '@', value: '185.199.110.153', ttl: 300 },
        { type: 'A', name: '@', value: '185.199.111.153', ttl: 300 }
      );
      const ghUser = targetClean.replace(/^@/, '').replace(/\.github\.io$/, '');
      if (ghUser && /^[a-z0-9-]+$/i.test(ghUser)) {
        toCreate.push({ type: 'CNAME', name: 'www', value: `${ghUser}.github.io`, ttl: 300 });
      }
    } else if (q.mode === 'vercel') {
      const host = targetClean || 'cname.vercel-dns.com';
      toCreate.push({ type: 'CNAME', name: '@', value: host, ttl: 300 });
      const txt = String(presetExtra || '').trim();
      if (txt) {
        toCreate.push({ type: 'TXT', name: '_vercel', value: txt, ttl: 300 });
      }
    } else if (q.mode === 'ip') {
      if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(targetClean)) {
        onNotice({ ok: false, text: 'Masukkan alamat IPv4 publik yang valid (contoh: 43.173.x.x).' });
        return;
      }
      toCreate.push({ type: 'A', name: '@', value: targetClean, ttl: 300 });
    } else {
      if (!targetClean || !targetClean.includes('.')) {
        onNotice({ ok: false, text: `Masukkan alamat tujuan ${q.label} yang valid (contoh: ${q.placeholder}).` });
        return;
      }
      toCreate.push({ type: 'CNAME', name: '@', value: targetClean, ttl: 300 });
    }

    setQuickBusy(q.id);
    try {
      // Remove conflicting apex A / CNAME records automatically so 1-click never fails on CNAME-vs-A collision
      const replacingApex = toCreate.some((r) => r.name === '@' && (r.type === 'A' || r.type === 'CNAME'));
      if (replacingApex) {
        const apexConflicts = records.filter(
          (x) =>
            (String(x.name || '@').toLowerCase() === '@' || String(x.name || '').toLowerCase() === dom.domain_name.toLowerCase()) &&
            (String(x.type).toUpperCase() === 'A' || String(x.type).toUpperCase() === 'CNAME')
        );
        for (const oldRec of apexConflicts) {
          const stillWanted = toCreate.some(
            (n) =>
              n.name === '@' &&
              n.type === String(oldRec.type).toUpperCase() &&
              n.value.toLowerCase() === String(oldRec.value || oldRec.content || '').trim().toLowerCase()
          );
          if (!stillWanted) {
            await api(`/api/domains/${encodeURIComponent(dom.domain_name)}/dns/${encodeURIComponent(oldRec.id)}`, { method: 'DELETE' });
          }
        }
      }

      let okCount = 0;
      let lastErr = '';
      for (const rec of toCreate) {
        const exists = records.some(
          (x) =>
            String(x.type).toUpperCase() === rec.type &&
            String(x.name || '@').toLowerCase() === rec.name.toLowerCase() &&
            String(x.value || x.content || '').trim().toLowerCase() === rec.value.toLowerCase()
        );
        if (exists) { okCount++; continue; }
        const r = await api(`/api/domains/${encodeURIComponent(dom.domain_name)}/dns`, {
          method: 'POST',
          body: JSON.stringify(rec),
        });
        if (r.ok) okCount++;
        else lastErr = r.message || r.error || 'Gagal menyimpan record.';
      }
      if (okCount > 0) {
        onNotice({
          ok: true,
          text: `${q.label} tersambung (${okCount} record) ke ${dom.domain_name}! Situs siap dibuka dalam beberapa detik.`,
        });
        setActivePresetId('');
        await loadDns();
        onRefresh({ silent: true });
      } else {
        onNotice({ ok: false, text: lastErr || `Gagal menyambungkan ${q.label}.` });
      }
    } finally {
      setQuickBusy('');
    }
  }

  async function addDns(e) {
    e.preventDefault();
    if (!recVal.trim()) return;
    setRecSaving(true);
    try {
      const body = {
        type: recType,
        name: recName.trim() || '@',
        value: recVal.trim(),
        ttl: Number(recTtl) || 300,
      };
      if (recType === 'MX') body.priority = Number(recPrio) || 10;
      const r = await api(`/api/domains/${encodeURIComponent(dom.domain_name)}/dns`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        onNotice({ ok: false, text: r.message || r.error || 'Record DNS gagal ditambahkan.' });
      } else {
        setRecVal('');
        setPresetHint('');
        onNotice({ ok: true, text: `Record ${recType} untuk ${dom.domain_name} tersimpan dan langsung disinkronkan.` });
        await loadDns();
        onRefresh({ silent: true });
      }
    } finally {
      setRecSaving(false);
    }
  }

  function startEdit(rec) {
    setEditId(rec.id);
    setEditName(rec.name || '@');
    setEditVal(rec.value || rec.content || '');
    setEditTtl(String(rec.ttl || 300));
    setEditPrio(String(rec.priority ?? 10));
  }

  async function saveEdit(rec) {
    if (!editVal.trim()) return;
    setEditSaving(true);
    try {
      const body = {
        type: rec.type,
        name: editName.trim() || '@',
        value: editVal.trim(),
        ttl: Number(editTtl) || 300,
      };
      if (rec.type === 'MX') body.priority = Number(editPrio) || 10;
      const r = await api(`/api/domains/${encodeURIComponent(dom.domain_name)}/dns/${encodeURIComponent(rec.id)}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        onNotice({ ok: false, text: r.message || r.error || 'Gagal memperbarui record DNS.' });
      } else {
        setEditId(null);
        onNotice({ ok: true, text: `Record ${rec.type} diperbarui.` });
        await loadDns();
        onRefresh({ silent: true });
      }
    } finally {
      setEditSaving(false);
    }
  }

  async function delDns(id) {
    const r = await api(`/api/domains/${encodeURIComponent(dom.domain_name)}/dns/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!r.ok) {
      onNotice({ ok: false, text: r.message || r.error || 'Gagal menghapus record DNS.' });
    } else {
      if (editId === id) setEditId(null);
      onNotice({ ok: true, text: 'Record DNS dihapus.' });
      await loadDns();
      onRefresh({ silent: true });
    }
  }

  async function runDoh() {
    setDohBusy(true);
    try {
      const r = await api(`/api/domains/${encodeURIComponent(dom.domain_name)}/verify-dns`);
      setDohData(r);
    } finally {
      setDohBusy(false);
    }
  }

  async function saveNs(e) {
    e.preventDefault();
    setNsSaving(true);
    try {
      const clean = nsMode === 'hosted' ? [] : nsList.map((s) => s.trim().toLowerCase()).filter(Boolean);
      const r = await api(`/api/domains/${encodeURIComponent(dom.domain_name)}/nameservers`, {
        method: 'PUT',
        body: JSON.stringify({ nameservers: clean }),
      });
      if (!r.ok) {
        onNotice({ ok: false, text: r.message || r.error || 'Gagal mengubah nameserver.' });
      } else {
        onNotice({
          ok: true,
          text: nsMode === 'hosted'
            ? `${dom.domain_name} dikembalikan ke DNS bawaan OpenIndo.`
            : `Nameserver kustom untuk ${dom.domain_name} disimpan.`,
        });
        await loadDns();
        onRefresh({ silent: true });
      }
    } finally {
      setNsSaving(false);
    }
  }

  async function toggleLock() {
    setLockBusy(true);
    try {
      const next = !lockVal;
      const r = await api(`/api/domains/${encodeURIComponent(dom.domain_name)}/lock`, {
        method: 'PUT',
        body: JSON.stringify({ transfer: next }),
      });
      if (!r.ok) {
        onNotice({ ok: false, text: r.message || r.error || 'Gagal mengubah kunci transfer.' });
      } else {
        setLockVal(next);
        onNotice({ ok: true, text: next ? 'Kunci transfer diaktifkan.' : 'Kunci transfer dibuka.' });
        onRefresh({ silent: true });
      }
    } finally {
      setLockBusy(false);
    }
  }

  const liveNow = records.length > 0 || !delegasiKita;

  return (
    <div className="oid-drawer">
      <div className="oid-drawer-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="oid-dom-name" style={{ fontSize: 20 }}>{dom.domain_name}</span>
            <span className={`oid-status-pill ${liveNow ? 'ok' : 'parked'}`}>
              {liveNow ? 'Situs Live' : 'Parkir · Belum diarahkan'}
            </span>
          </div>
          <div className="oid-dom-sub">
            Terdaftar {fmtDate(dom.registered_at)} · Berlaku sampai {fmtDate(dom.expires_at)} ·{' '}
            {delegasiKita ? 'DNS Bawaan' : 'Custom Nameserver'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a
            className="btn btn-primary btn-sm"
            href={`https://${dom.domain_name}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka Situs ↗
          </a>
          {isIndoDev && (
            <a className="btn btn-outline btn-sm" href={`/dev/whois/?d=${encodeURIComponent(dom.domain_name)}`}>
              WHOIS &amp; RDAP
            </a>
          )}
          <a
            className="btn btn-outline btn-sm"
            href={`https://app.indo.domains/domains/manage/?name=${encodeURIComponent(dom.domain_name)}`}
            target="_blank"
            rel="noopener"
          >
            indo.domains
          </a>
        </div>
      </div>

      <div className="oid-tabs" role="tablist">
        <a
          href={buildDashboardPath('domains', dom.domain_name, '', 'dns')}
          className={`oid-tab${sub === 'dns' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
          onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); setSub('dns'); }}
        >
          DNS Records ({records.length})
        </a>
        <a
          href={buildDashboardPath('domains', dom.domain_name, '', 'ns')}
          className={`oid-tab${sub === 'ns' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
          onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); setSub('ns'); }}
        >
          Nameservers
        </a>
        <a
          href={buildDashboardPath('domains', dom.domain_name, '', 'settings')}
          className={`oid-tab${sub === 'settings' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
          onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); setSub('settings'); }}
        >
          Pengaturan
        </a>
      </div>

      {sub === 'dns' && (
        <div>
          {!delegasiKita && (
            <div className="dev-alert bad" style={{ marginBottom: 16, maxWidth: '100%' }}>
              Domain ini sedang memakai Custom Nameserver. Kembalikan ke DNS bawaan di tab Nameservers agar record di bawah ini aktif.
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--fg)' }}>
              Sambungkan situs dalam 1 klik
            </div>
            <span style={{ fontSize: 11.5, color: 'var(--muted-fg)' }}>
              Otomatis ganti record bentrok + SSL gratis
            </span>
          </div>
          <div className="oid-quick-grid">
            {QUICK_CONNECT.map((q) => {
              const isOpen = activePresetId === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`oid-quick-card${isOpen ? ' is-open' : ''}`}
                  disabled={quickBusy === q.id}
                  onClick={() => selectQuickPreset(q)}
                >
                  <span className="oid-quick-logo">
                    {q.logo ? (
                      <img src={q.logo} alt={q.label} width={22} height={22} loading="lazy" />
                    ) : (
                      <span className="oid-quick-vps-ico" aria-hidden="true">IP</span>
                    )}
                  </span>
                  <span className="oid-quick-body">
                    <span className="oid-quick-title">{quickBusy === q.id ? 'Menyambungkan...' : q.label}</span>
                    <span className="oid-quick-sub">{q.sub}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {activePreset && (
            <form className="oid-connect-box" onSubmit={submitQuickConnect}>
              <div className="oid-connect-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="oid-quick-logo is-lg">
                    {activePreset.logo ? (
                      <img src={activePreset.logo} alt={activePreset.label} width={24} height={24} />
                    ) : (
                      <span className="oid-quick-vps-ico" aria-hidden="true">IP</span>
                    )}
                  </span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--fg)' }}>
                      Sambungkan {dom.domain_name} ke {activePreset.label}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted-fg)' }}>{activePreset.hint}</div>
                  </div>
                </div>
                {activePreset.dashUrl && (
                  <a className="btn btn-outline btn-sm" href={activePreset.dashUrl} target="_blank" rel="noopener noreferrer">
                    {activePreset.dashLabel}
                  </a>
                )}
              </div>

              <div className="oid-connect-fields">
                <input
                  className="oid-input"
                  value={presetTarget}
                  onChange={(e) => setPresetTarget(e.target.value)}
                  placeholder={activePreset.placeholder}
                  aria-label={`Target ${activePreset.label}`}
                  autoFocus
                />
                {activePreset.mode === 'vercel' && (
                  <input
                    className="oid-input"
                    value={presetExtra}
                    onChange={(e) => setPresetExtra(e.target.value)}
                    placeholder="Opsional: tempel TXT vc-domain-verify=... (auto ke _vercel.indo.dev)"
                    aria-label="Vercel TXT verifikasi"
                  />
                )}
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ height: 38 }} disabled={quickBusy === activePreset.id}>
                    {quickBusy === activePreset.id ? 'Menyambungkan...' : `⚡ Sambungkan ke ${activePreset.label}`}
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" style={{ height: 38 }} onClick={() => setActivePresetId('')}>
                    Batal
                  </button>
                </div>
              </div>
            </form>
          )}

          <div style={{ fontSize: 12, color: 'var(--muted-fg)', marginBottom: 6 }}>Preset tambahan:</div>
          <div className="oid-presets">
            {DNS_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="oid-preset-btn"
                onClick={() => {
                  setActivePresetId('');
                  setRecType(p.type);
                  setRecName(p.name);
                  setRecVal(p.value);
                  setPresetHint(p.hint || '');
                  setTimeout(() => valInputRef.current?.focus(), 40);
                }}
              >
                {p.logo && <img src={p.logo} alt="" width={15} height={15} className="oid-preset-ico" />}
                <span>{p.label}</span>
              </button>
            ))}
          </div>
          {presetHint && (
            <div style={{ fontSize: 12.5, color: 'var(--text-2)', marginBottom: 12, padding: '10px 12px', borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--line-2)' }}>
              {presetHint}
            </div>
          )}

          <form className="oid-dns-form" onSubmit={addDns}>
            <select className="oid-select" value={recType} onChange={(e) => setRecType(e.target.value)} aria-label="Tipe record">
              <option value="A">A</option>
              <option value="AAAA">AAAA</option>
              <option value="CNAME">CNAME</option>
              <option value="TXT">TXT</option>
              <option value="MX">MX</option>
              <option value="CAA">CAA</option>
            </select>
            <input
              className="oid-input"
              value={recName}
              onChange={(e) => setRecName(e.target.value)}
              placeholder="@ atau www"
              aria-label="Nama host"
            />
            <input
              ref={valInputRef}
              className="oid-input oid-dns-val"
              value={recVal}
              onChange={(e) => setRecVal(e.target.value)}
              placeholder={
                recType === 'A' ? '203.0.113.10'
                : recType === 'CNAME' ? 'cname.vercel-dns.com'
                : recType === 'TXT' ? 'v=spf1 include:_spf.google.com ~all'
                : recType === 'CAA' ? '0 issue "letsencrypt.org"'
                : 'Nilai record'
              }
              aria-label="Nilai record"
            />
            {recType === 'MX' ? (
              <input className="oid-input" value={recPrio} onChange={(e) => setRecPrio(e.target.value)} placeholder="Prio 10" aria-label="Prioritas MX" />
            ) : (
              <input className="oid-input" value={recTtl} onChange={(e) => setRecTtl(e.target.value)} placeholder="TTL 300" aria-label="TTL" />
            )}
            <button type="submit" className="btn btn-primary btn-sm" style={{ height: 40 }} disabled={recSaving || !recVal.trim()}>
              {recSaving ? 'Menyimpan...' : '+ Tambah'}
            </button>
          </form>

          <div className="oid-rec-list">
            {recLoading ? (
              <div className="oid-empty">Memuat record DNS...</div>
            ) : recErr ? (
              <div className="oid-empty" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <span style={{ color: '#ef4444' }}>{recErr}</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={loadDns}>Muat ulang DNS</button>
              </div>
            ) : !records.length ? (
              <div className="oid-empty">Domain masih parkir. Klik salah satu tombol 1-klik di atas (Vercel, GitHub Pages, Netlify) atau tambah record manual untuk menghidupkan situsmu.</div>
            ) : (
              records.map((rec) =>
                editId === rec.id ? (
                  <div className="oid-rec-edit-row" key={rec.id}>
                    <span className="oid-rec-type">{rec.type}</span>
                    <input className="oid-input" value={editName} onChange={(e) => setEditName(e.target.value)} aria-label="Edit host" />
                    <input className="oid-input" value={editVal} onChange={(e) => setEditVal(e.target.value)} aria-label="Edit nilai" />
                    {rec.type === 'MX' ? (
                      <input className="oid-input" value={editPrio} onChange={(e) => setEditPrio(e.target.value)} aria-label="Edit prioritas" />
                    ) : (
                      <input className="oid-input" value={editTtl} onChange={(e) => setEditTtl(e.target.value)} aria-label="Edit TTL" />
                    )}
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-primary btn-sm" disabled={editSaving} onClick={() => saveEdit(rec)}>
                        {editSaving ? '...' : 'Simpan'}
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditId(null)}>
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="oid-rec-row" key={rec.id}>
                    <span className="oid-rec-type">{rec.type}</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{rec.name || '@'}</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-2)' }}>
                      {rec.priority != null && rec.type === 'MX' ? `${rec.priority} ` : ''}{rec.value || rec.content}
                    </span>
                    <span className="oid-rec-ttl" style={{ color: 'var(--muted-fg)' }}>{rec.ttl || 300}s</span>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(rec)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => delDns(rec.id)}>
                        Hapus
                      </button>
                    </div>
                  </div>
                )
              )
            )}
          </div>

          {isIndoDev && (
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="rs-btn rs-btn-sm" disabled={dohBusy} onClick={runDoh}>
                  {dohBusy ? 'Memeriksa status DNS...' : 'Cek Status DNS Live'}
                </button>
                <span style={{ fontSize: 12, color: 'var(--muted-fg)' }}>
                  Cek propagasi global langsung lewat DNS-over-HTTPS.
                </span>
              </div>
              {dohData && (
                <div className={`oid-doh-card ${dohData.resolved ? 'ok' : 'warn'}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <strong>
                      {dohData.resolved
                        ? 'DNS sudah aktif & terpropagasi secara global!'
                        : 'DNS belum terpropagasi atau masih parkir'}
                    </strong>
                    {dohData.resolved && (
                      <a className="btn btn-primary btn-sm" href={`https://${dom.domain_name}`} target="_blank" rel="noopener noreferrer">
                        Buka https://{dom.domain_name} ↗
                      </a>
                    )}
                  </div>
                  {dohData.checks && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                      {Object.entries(dohData.checks).map(([tipe, info]) => (
                        <span key={tipe} className="oid-doh-chip mono">
                          <b>{tipe}:</b> {info?.answers?.length ? info.answers.join(', ') : 'belum ada'}
                        </span>
                      ))}
                    </div>
                  )}
                  <details style={{ marginTop: 10 }}>
                    <summary style={{ fontSize: 12, cursor: 'pointer', color: 'var(--muted-fg)' }}>Lihat detail teknis JSON</summary>
                    <pre className="dev-pre" style={{ marginTop: 8 }}>{JSON.stringify(dohData, null, 2)}</pre>
                  </details>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {sub === 'ns' && (
        <form onSubmit={saveNs}>
          <div style={{ fontSize: 12.5, color: 'var(--muted-fg)', marginBottom: 8 }}>Preset nameserver:</div>
          <div className="oid-presets">
            {NS_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="oid-preset-btn"
                onClick={() => {
                  setNsMode(p.mode);
                  if (p.mode === 'custom') setNsList(p.ns);
                }}
              >
                {p.logo && <img src={p.logo} alt="" width={15} height={15} className="oid-preset-ico" />}
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
            <button type="button" className={`oid-tab${nsMode === 'hosted' ? ' active' : ''}`} style={{ border: '1px solid var(--line-2)' }} onClick={() => setNsMode('hosted')}>
              DNS Bawaan ({isIndoDev ? 'OpenIndo' : 'Default'})
            </button>
            <button type="button" className={`oid-tab${nsMode === 'custom' ? ' active' : ''}`} style={{ border: '1px solid var(--line-2)' }} onClick={() => setNsMode('custom')}>
              Custom Nameservers (2 sampai 6 NS)
            </button>
          </div>

          {nsMode === 'hosted' ? (
            <p style={{ fontSize: 13.5, color: 'var(--muted-fg)', margin: '0 0 16px' }}>
              Menggunakan DNS bawaan. Semua record di tab DNS Records langsung aktif untuk domainmu.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 8, maxWidth: 480, marginBottom: 16 }}>
              {nsList.map((ns, idx) => (
                <input
                  key={idx}
                  className="oid-input"
                  value={ns}
                  onChange={(e) => setNsList((prev) => prev.map((x, i) => (i === idx ? e.target.value : x)))}
                  placeholder={`ns${idx + 1}.example.com`}
                />
              ))}
              {nsList.length < 6 && (
                <button type="button" className="btn btn-outline btn-sm" style={{ justifySelf: 'start' }} onClick={() => setNsList((p) => [...p, ''])}>
                  + Tambah NS
                </button>
              )}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-sm" disabled={nsSaving}>
            {nsSaving ? 'Menyimpan...' : 'Simpan Nameservers'}
          </button>
        </form>
      )}

      {sub === 'settings' && (
        <div style={{ display: 'grid', gap: 14, maxWidth: 560 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: 16, borderRadius: 14, background: 'var(--n-well)', border: '1px solid var(--line)' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Kunci Transfer (Transfer Lock)</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted-fg)', marginTop: 2 }}>
                Mencegah pemindahan domain tanpa izin ke pihak lain.
              </div>
            </div>
            <button type="button" className={`btn btn-sm ${lockVal ? 'btn-primary' : 'btn-outline'}`} disabled={lockBusy} onClick={toggleLock}>
              {lockBusy ? 'Menyimpan...' : lockVal ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: 16, borderRadius: 14, background: 'var(--n-well)', border: '1px solid var(--line)' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Privasi Data Pemilik</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted-fg)', marginTop: 2 }}>
                Aktif otomatis agar data pribadimu tidak tampil di pencarian publik.
              </div>
            </div>
            <span className="oid-status-pill ok">Dilindungi</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: 16, borderRadius: 14, background: 'var(--n-well)', border: '1px solid var(--line)' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Perpanjangan, Invoice &amp; Saldo</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted-fg)', marginTop: 2 }}>
                Dikelola melalui akun indo.domains yang sama.
              </div>
            </div>
            <a className="btn btn-outline btn-sm" href={`https://app.indo.domains/domains/manage/?name=${encodeURIComponent(dom.domain_name)}`} target="_blank" rel="noopener">
              Buka Tagihan
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OpenIndoDashboard() {
  const { isEn, t } = useBahasa();
  const [packData, setPackData] = useState(null);
  const [domains, setDomains] = useState([]);
  const [domainsLoaded, setDomainsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncingManual, setSyncingManual] = useState(false);
  const [tab, setTab] = useState('overview'); // overview | domains | register | starterpack | agent
  const [collapsed, setCollapsed] = useState(false);
  const [mobOpen, setMobOpen] = useState(false);
  const [selectedName, setSelectedName] = useState('');
  const [domainSub, setDomainSub] = useState('dns');
  const [directDom, setDirectDom] = useState(null);
  const [directDns, setDirectDns] = useState(null);
  const [directLoading, setDirectLoading] = useState(false);
  const [directMissing, setDirectMissing] = useState(false);
  const [filterTld, setFilterTld] = useState('all'); // all | indodev | other
  const [filterQ, setFilterQ] = useState('');
  const [notice, setNotice] = useState(null);

  // State tab Daftar Baru (.indo.dev) + Bulk Check & Bulk Register
  const [registerMode, setRegisterMode] = useState('single'); // single | bulk
  const [regInput, setRegInput] = useState('');
  const [regBusy, setRegBusy] = useState(false);
  const [regResult, setRegResult] = useState(null);
  const [regErr, setRegErr] = useState('');
  const [claiming, setClaiming] = useState(false);
  const [bulkInput, setBulkInput] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkResults, setBulkResults] = useState([]);
  const [bulkSelected, setBulkSelected] = useState([]);
  const [bulkErr, setBulkErr] = useState('');
  const [bulkRegBusy, setBulkRegBusy] = useState(false);
  const [bulkSummary, setBulkSummary] = useState(null);
  const [bulkElig, setBulkElig] = useState(null);
  const [starGateOpen, setStarGateOpen] = useState(false);
  const [ghStatus, setGhStatus] = useState(null);

  const me = packData?.me || null;
  const directSeqRef = useRef(0);

  const goRoute = useCallback((nextTab, nextSlug = '', { replace = false, preserveHandoff = false, sub = 'dns', mode = 'single' } = {}) => {
    const cleanTab = VALID_TABS.has(nextTab) ? nextTab : 'overview';
    const cleanSlug = cleanTab === 'domains' ? String(nextSlug || '').trim().toLowerCase() : '';
    const cleanSub = SUB_TO_SLUG[sub] ? sub : 'dns';
    const cleanMode = cleanTab === 'register' && mode === 'bulk' ? 'bulk' : 'single';
    let extra = '';
    if (preserveHandoff && typeof window !== 'undefined') {
      const cur = new URLSearchParams(window.location.search);
      const keep = new URLSearchParams();
      for (const k of ['type', 'name', 'value']) {
        if (cur.get(k)) keep.set(k, cur.get(k));
      }
      if (keep.toString()) extra = `?${keep.toString()}`;
    }
    const url = buildDashboardPath(cleanTab, cleanSlug, extra, cleanSub, cleanMode);
    if (typeof window !== 'undefined') {
      const curFull = window.location.pathname + window.location.search;
      if (curFull !== url) {
        try { window.history[replace ? 'replaceState' : 'pushState']({ tab: cleanTab, domainSlug: cleanSlug, domainSub: cleanSub, registerMode: cleanMode }, '', url); } catch {}
      }
      if (cleanSlug !== selectedName || cleanTab !== tab) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
    setTab(cleanTab);
    setSelectedName(cleanSlug);
    setDomainSub(cleanSub);
    setRegisterMode(cleanMode);
    if (!cleanSlug) {
      setDirectDom(null);
      setDirectDns(null);
      setDirectMissing(false);
    }
  }, [selectedName, tab]);

  const loadSingleDomain = useCallback(async (slug) => {
    if (!slug) return;
    const seq = ++directSeqRef.current;
    setDirectLoading(true);
    setDirectMissing(false);
    try {
      const bust = `?_=${Date.now()}`;
      const [domRes, dnsRes] = await Promise.all([
        api(`/api/domains/${encodeURIComponent(slug)}?fast=1&_=${Date.now()}`),
        api(`/api/domains/${encodeURIComponent(slug)}/dns${bust}`),
      ]);
      if (seq !== directSeqRef.current) return;
      if (domRes.ok && domRes.domain) {
        setDirectDom(domRes.domain);
        setDirectDns(dnsRes.ok ? { records: dnsRes.records || [], delegasi_ke_kita: dnsRes.delegasi_ke_kita !== false } : null);
        setDirectMissing(false);
      } else if (domRes.status === 404) {
        setDirectDom(null);
        setDirectDns(null);
        setDirectMissing(true);
      }
    } finally {
      if (seq === directSeqRef.current) setDirectLoading(false);
    }
  }, []);

  const loadAll = useCallback(async ({ manual = false, silent = false, fastSlug = '' } = {}) => {
    if (manual) setSyncingManual(true);
    else if (!silent) setLoading(true);
    try {
      const bust = `?_=${Date.now()}`;
      // Jalur cepat saat buka langsung /dashboard/domains/<slug>/:
      // Fetch sesi + detail domain + DNS secara paralel tanpa tunggu /api/pack atau daftar semua domain.
      if (fastSlug && !manual) {
        const [meRes, domRes, dnsRes] = await Promise.all([
          api(`/api/openindo/me${bust}`),
          api(`/api/domains/${encodeURIComponent(fastSlug)}?fast=1&_=${Date.now()}`),
          api(`/api/domains/${encodeURIComponent(fastSlug)}/dns${bust}`),
        ]);
        const resolvedMe = meRes?.ok && meRes?.user ? {
          nama: meRes.user.nama || meRes.user.name || null,
          email: meRes.user.email || '',
          foto: meRes.user.foto || meRes.user.avatar_url || null,
          google: true,
          ref: meRes.user.ref || null,
          domain: { sisa_slot: 0, sampai: null },
        } : null;
        if (resolvedMe) {
          setPackData((prev) => ({ ...(prev || {}), me: resolvedMe }));
          if (domRes.ok && domRes.domain) {
            setDirectDom(domRes.domain);
            setDirectDns(dnsRes.ok ? { records: dnsRes.records || [], delegasi_ke_kita: dnsRes.delegasi_ke_kita !== false } : null);
            setDirectMissing(false);
          } else if (domRes.status === 404) {
            setDirectDom(null);
            setDirectDns(null);
            setDirectMissing(true);
          }
          setLoading(false);
          // Hidrasi daftar domain & pack di latar belakang tanpa memblokir layar
          Promise.all([api(`/api/pack/${PACK}${bust}`), api(`/api/domains${bust}`)]).then(([p, d]) => {
            if (p?.ok || p?.me) setPackData((prev) => ({ ...(prev || {}), ...p, me: p?.me || resolvedMe }));
            if (Array.isArray(d?.domains)) {
              setDomains(d.domains);
              setDomainsLoaded(true);
            }
          });
          fetchGitHubStarStatus(false).then((st) => { if (st) setGhStatus(st); });
          return [];
        }
      }

      const [p, meRes, dRes] = await Promise.all([
        api(`/api/pack/${PACK}${bust}`),
        api(`/api/openindo/me${bust}`),
        api(`/api/domains${bust}`),
      ]);
      const resolvedMe = p?.me || (meRes?.ok && meRes?.user ? {
        nama: meRes.user.nama || meRes.user.name || null,
        email: meRes.user.email || '',
        foto: meRes.user.foto || meRes.user.avatar_url || null,
        google: true,
        ref: meRes.user.ref || null,
        domain: { sisa_slot: 0, sampai: null },
      } : null);
      const mergedPack = { ...(p || {}), me: resolvedMe };
      setPackData(mergedPack);
      let list = [];
      if (resolvedMe) {
        list = Array.isArray(dRes?.domains) ? dRes.domains : [];
        setDomains(list);
        setDomainsLoaded(true);
        fetchGitHubStarStatus(false).then((st) => { if (st) setGhStatus(st); });
      } else {
        setDomains([]);
        setDomainsLoaded(true);
      }
      return list;
    } finally {
      if (manual) setSyncingManual(false);
      else if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let initialSlug = '';
    try {
      setCollapsed(localStorage.getItem('oi_dash_collapsed') === '1');
      const parsed = parseDashboardRoute(window.location.pathname, window.location.search);
      setTab(parsed.tab);
      setSelectedName(parsed.domainSlug);
      setDomainSub(parsed.domainSub || 'dns');
      setRegisterMode(parsed.registerMode || 'single');
      initialSlug = parsed.domainSlug;
      if (parsed.legacyQuery || (parsed.tab === 'domains' && parsed.domainSlug && !/\/(dns|nameservers|settings)\/?$/.test(window.location.pathname))) {
        goRoute(parsed.tab, parsed.domainSlug, { replace: true, preserveHandoff: true, sub: parsed.domainSub || 'dns', mode: parsed.registerMode || 'single' });
      }
    } catch {}
    loadAll({ fastSlug: initialSlug });

    const onPopState = () => {
      const parsed = parseDashboardRoute(window.location.pathname, window.location.search);
      setTab(parsed.tab);
      setSelectedName(parsed.domainSlug);
      setDomainSub(parsed.domainSub || 'dns');
      setRegisterMode(parsed.registerMode || 'single');
      if (parsed.tab === 'domains' && parsed.domainSlug) {
        setDirectDns(null);
      }
    };
    const onPageShow = (e) => { if (e.persisted) loadAll({ silent: true }); };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [loadAll, goRoute]);

  useEffect(() => {
    if (tab !== 'domains' || !selectedName || !me) return;
    const inList = domains.find((d) => d.domain_name.toLowerCase() === selectedName.toLowerCase());
    if (inList) {
      setDirectDom(inList);
      setDirectMissing(false);
      return;
    }
    if (!directDom || directDom.domain_name.toLowerCase() !== selectedName.toLowerCase()) {
      loadSingleDomain(selectedName);
    }
  }, [tab, selectedName, me, domains, directDom, loadSingleDomain]);

  function toggleCollapse() {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem('oi_dash_collapsed', next ? '1' : '0'); } catch {}
  }

  async function logout() {
    await api('/api/openindo/logout', { method: 'POST' });
    window.location.href = '/';
  }

  async function cekIndoDev(rawVal) {
    const clean = String(rawVal ?? regInput).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/\.indo\.dev$/, '');
    if (!clean) return;
    setRegBusy(true);
    setRegErr('');
    try {
      const r = await fetch(`${REGISTRY_API}/api/check?name=${encodeURIComponent(clean + '.indo.dev')}`, { cache: 'no-store' });
      const d = await r.json();
      if (!r.ok || !d.ok) {
        setRegResult(null);
        setRegErr(d.error || 'Format nama tidak sah. Pakai huruf kecil, angka, dan tanda hubung (minimal 5 karakter).');
      } else {
        setRegResult(d);
      }
    } catch {
      setRegResult(null);
      setRegErr('Layanan pengecekan sedang tidak terjangkau. Coba lagi sebentar.');
    } finally {
      setRegBusy(false);
    }
  }

  async function daftarIndoDev(skipGate = false) {
    if (!regResult?.domain) return;
    if (Number(regResult.price_create_idr) > 0) {
      navigasiUtm(`https://app.indo.domains/search/?q=${encodeURIComponent(regResult.domain)}`, { medium: 'dashboard', content: 'indo-domains' });
      return;
    }
    if (!skipGate && (!ghStatus?.connected || !ghStatus?.starred)) {
      setStarGateOpen(true);
      return;
    }
    setClaiming(true);
    try {
      const r = await api('/api/domains/register', {
        method: 'POST',
        body: JSON.stringify({ domain_name: regResult.domain, duration_years: 1 }),
      });
      if (!r.ok) {
        if (r.error === 'wajib_github' || r.error === 'wajib_star_github') {
          setGhStatus(r.error === 'wajib_star_github' ? { connected: true, login: r.github_login, starred: false } : { connected: false, login: null, starred: false });
          setStarGateOpen(true);
          return;
        }
        setNotice({ ok: false, text: r.message || r.error || 'Pendaftaran belum bisa diproses.' });
      } else {
        setNotice({ ok: true, text: `${regResult.domain} berhasil didaftarkan! Sekarang kamu bisa langsung atur DNS-nya di sini.` });
        const target = regResult.domain;
        setRegResult(null);
        setRegInput('');
        await loadAll({ silent: true });
        goRoute('domains', target);
      }
    } finally {
      setClaiming(false);
    }
  }

  useEffect(() => {
    if (tab !== 'register' || registerMode !== 'bulk' || !me) return;
    api(`/api/domains/bulk-eligibility?_=${Date.now()}`).then((r) => {
      if (r.ok) setBulkElig(r);
    });
  }, [tab, registerMode, me, domains.length]);

  const parsedBulkNames = useMemo(() => {
    const raw = bulkInput.split(/[\n,\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    const out = [];
    const seen = new Set();
    for (const item of raw) {
      const clean = item.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/\.indo\.dev$/, '').replace(/[^a-z0-9-]/g, '');
      if (!clean) continue;
      const fqdn = `${clean}.indo.dev`;
      if (!seen.has(fqdn)) {
        seen.add(fqdn);
        out.push(fqdn);
      }
      if (out.length >= 30) break;
    }
    return out;
  }, [bulkInput]);

  async function runBulkCheck(e) {
    if (e) e.preventDefault();
    if (!parsedBulkNames.length) return;
    setBulkBusy(true);
    setBulkErr('');
    setBulkSummary(null);
    try {
      const r = await api('/api/domains/bulk-check', {
        method: 'POST',
        body: JSON.stringify({ domains: parsedBulkNames }),
      });
      if (!r.ok) {
        setBulkErr(r.message || r.error || 'Gagal memeriksa domain massal.');
      } else {
        const list = Array.isArray(r.results) ? r.results : [];
        setBulkResults(list);
        setBulkSelected(list.filter((x) => x.free_eligible).slice(0, 20).map((x) => x.domain));
      }
    } finally {
      setBulkBusy(false);
    }
  }

  async function runBulkRegister(skipGate = false) {
    if (!bulkSelected.length) return;
    if (!skipGate && (!ghStatus?.connected || !ghStatus?.starred)) {
      setStarGateOpen(true);
      return;
    }
    setBulkRegBusy(true);
    setBulkErr('');
    try {
      const r = await api('/api/domains/bulk-register', {
        method: 'POST',
        body: JSON.stringify({ domains: bulkSelected.slice(0, 20) }),
      });
      if (!r.ok) {
        if (r.error === 'wajib_github' || r.error === 'wajib_star_github') {
          setGhStatus(r.error === 'wajib_star_github' ? { connected: true, login: r.github_login, starred: false } : { connected: false, login: null, starred: false });
          setStarGateOpen(true);
          return;
        }
        if (r.error === 'bulk_min_developed_domains') {
          setBulkElig(r);
        }
        setBulkErr(r.message || r.error || 'Bulk register belum bisa diproses.');
      } else {
        setBulkSummary({ registered: r.registered || [], failed: r.failed || [] });
        setBulkElig({
          developed_count: r.developed_count,
          min_required: r.min_required || 5,
          eligible: r.eligible,
          total_domains: r.total_domains,
          parked_count: r.parked_count,
        });
        const regSet = new Set(r.registered || []);
        setBulkResults((prev) => prev.map((x) => (regSet.has(x.domain) ? { ...x, available: false, free_eligible: false, status: 'registered_now', notes: 'Berhasil didaftarkan ke akunmu' } : x)));
        setBulkSelected([]);
        if ((r.registered || []).length) {
          setNotice({ ok: true, text: `${r.registered.length} domain .indo.dev berhasil didaftarkan sekaligus!` });
          loadAll({ silent: true });
        }
      }
    } finally {
      setBulkRegBusy(false);
    }
  }

  const activeDoms = useMemo(() => domains.filter((d) => d.status === 'active'), [domains]);
  const indoDevDoms = useMemo(() => activeDoms.filter((d) => d.domain_name.endsWith('.indo.dev')), [activeDoms]);
  const expiringDoms = useMemo(() => activeDoms.filter((d) => {
    const dl = daysLeft(d.expires_at);
    return dl !== null && dl <= 30;
  }), [activeDoms]);

  const filteredDoms = useMemo(() => {
    return domains.filter((d) => {
      if (filterTld === 'indodev' && !d.domain_name.endsWith('.indo.dev')) return false;
      if (filterTld === 'other' && d.domain_name.endsWith('.indo.dev')) return false;
      if (filterQ.trim() && !d.domain_name.toLowerCase().includes(filterQ.trim().toLowerCase())) return false;
      return true;
    });
  }, [domains, filterTld, filterQ]);

  const selectedDom = useMemo(() => {
    if (!selectedName) return null;
    const exact = domains.find((d) => d.domain_name.toLowerCase() === selectedName.toLowerCase());
    if (exact) return exact;
    if (directDom && directDom.domain_name.toLowerCase() === selectedName.toLowerCase()) return directDom;
    return null;
  }, [domains, directDom, selectedName]);

  const [clockInfo, setClockInfo] = useState({ hr: 9, dateText: '' });
  useEffect(() => {
    const now = new Date();
    setClockInfo({
      hr: now.getHours(),
      dateText: now.toLocaleDateString(isEn ? 'en-US' : 'id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    });
  }, [isEn]);
  const hr = clockInfo.hr;
  const greet = isEn
    ? (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening')
    : (hr < 11 ? 'Selamat pagi' : hr < 15 ? 'Selamat siang' : hr < 18 ? 'Selamat sore' : 'Selamat malam');
  const fname = (me?.nama || me?.email || '').split(' ')[0];
  const dateText = clockInfo.dateText;
  const sisaStarterPack = me?.domain?.sisa_slot ?? 0;

  // Initial loading screen sebelum status login selesai dicek: full-stage OAuth Sync Bridge
  if (loading && !packData) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--n-canvas)', display: 'grid', placeItems: 'center', padding: 20 }}>
        <div className="sync-overlay-card">
          <SyncBridge active />
        </div>
      </div>
    );
  }

  // Mode Belum Login: ramah, rapi, dengan jembatan visual OpenIndo <-> indo.domains
  if (!loading && !me) {
    const nextPath = typeof window !== 'undefined' ? (window.location.pathname + window.location.search) : '/dashboard/';
    const loginGoogle = () => { location.href = urlMasukGoogle(nextPath); };
    return (
      <div style={{ minHeight: '100vh', background: 'var(--n-canvas)', padding: '24px 16px 64px' }}>
        <div style={{ maxWidth: 1040, margin: '0 auto 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <a className="merk" href="/" aria-label="OpenIndo"><Logo className="logo-svg" label="" /></a>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <a className="btn btn-outline btn-sm" href="/">{t('Kembali ke Beranda', 'Back to Home')}</a>
            <TombolBahasa />
            <TombolTema />
          </div>
        </div>
        <div className="oid-guest-box">
          <SyncBridge active compact />
          <span className="rs-pill" style={{ marginBottom: 16 }}>
            <span className="rs-pill-badge">SYNC</span>
            {t('Terhubung dengan akun indo.domains', 'Connected with your indo.domains account')}
          </span>
          <h1 style={{ margin: 0, fontSize: 'clamp(28px, 4vw, 42px)', letterSpacing: '-0.04em', lineHeight: 1.1 }}>
            {t('Kelola domain .indo.dev & Starter Pack di satu tempat.', 'Manage your .indo.dev domains & Starter Pack in one place.')}
          </h1>
          <p style={{ margin: '14px auto 26px', maxWidth: 520, color: 'var(--muted-fg)', fontSize: 15.5, lineHeight: 1.6 }}>
            {t(
              'Domain dari akun indo.domains kamu otomatis tersinkron ke sini. Hubungkan domain ke website atau aplikasimu, sambungkan ke AI agent, dan klaim perk Starter Pack dalam satu dashboard.',
              'Domains in your indo.domains account sync here automatically. Point domains to websites or apps, connect AI agents, and access Starter Pack perks in one dashboard.'
            )}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-lg" onClick={loginGoogle}>
              <IkonGoogle size={16} />
              {t('Masuk dengan Google', 'Sign in with Google')}
            </button>
            <a className="rs-btn" href={urlMasukIndo(nextPath)}>
              {t('Masuk akun indo.domains', 'Sign in with indo.domains')}
            </a>
          </div>
          <div style={{ marginTop: 26, display: 'flex', justifyContent: 'center', gap: 18, flexWrap: 'wrap', fontSize: 13, color: 'var(--muted-fg)' }}>
            <a href="/#starter-pack">{t('Lihat Starter Pack', 'View Starter Pack')}</a>
            <a href="/dev/">{t('Eksplorasi .indo.dev', 'Explore .indo.dev')}</a>
            <a href="/dev/whois/">WHOIS &amp; RDAP</a>
          </div>
        </div>
      </div>
    );
  }

  const navGroups = [
    {
      label: t('Domain', 'Domains'),
      items: [
        { id: 'overview', label: t('Ringkasan', 'Overview'), icon: IC.grid },
        { id: 'domains', label: t('Domain Saya', 'My Domains'), icon: IC.globe, badge: String(activeDoms.length) },
        { id: 'register', label: t('Daftar .indo.dev', 'Register .indo.dev'), icon: IC.search },
        { href: '/dev/whois/', label: 'WHOIS & RDAP', icon: IC.shield },
      ],
    },
    {
      label: t('Starter Pack & Komunitas', 'Starter Pack & Community'),
      items: [
        { id: 'starterpack', label: 'Starter Pack', icon: IC.gift, badge: sisaStarterPack > 0 ? String(sisaStarterPack) : 'Vol.3' },
        { href: '/card/', label: t('Kartu Anggota', 'Member Card'), icon: IC.card },
        { href: '/wall/', label: t('Dinding Developer', 'Developer Wall'), icon: IC.globe },
        { href: '/free/', label: t('Katalog Free Tier', 'Free Tier Catalog'), icon: IC.grid },
      ],
    },
    {
      label: 'Developer',
      items: [
        { id: 'agent', label: 'AI Agent & MCP', icon: IC.term },
        { href: '/dev/policies/', label: t('Kebijakan .indo.dev', '.indo.dev Policies'), icon: IC.shield },
      ],
    },
  ];

  const renderNav = (closeMob) => (
    <nav className="oid-nav" aria-label="Menu Dashboard OpenIndo">
      {navGroups.map((g) => (
        <div key={g.label}>
          <div className="oid-nav-label">{g.label}</div>
          {g.items.map((item) =>
            item.href ? (
              <a key={item.label} href={item.href} className="oid-nav-item" title={collapsed ? item.label : undefined}>
                <span className="oid-nav-left"><Ikon d={item.icon} /><span className="oid-nav-txt">{item.label}</span></span>
              </a>
            ) : (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                className={`oid-nav-item${tab === item.id ? ' active' : ''}`}
                onClick={() => {
                  goRoute(item.id);
                  if (closeMob) setMobOpen(false);
                }}
              >
                <span className="oid-nav-left"><Ikon d={item.icon} /><span className="oid-nav-txt">{item.label}</span></span>
                {item.badge ? <span className="oid-count">{item.badge}</span> : null}
              </button>
            )
          )}
        </div>
      ))}
    </nav>
  );

  const tabTitle =
    tab === 'overview' ? t('Ringkasan', 'Overview')
    : tab === 'domains' ? t('Domain Saya & DNS', 'My Domains & DNS')
    : tab === 'register' ? t('Daftar .indo.dev', 'Register .indo.dev')
    : tab === 'starterpack' ? 'Starter Pack Vol. 3'
    : 'AI Agent & MCP';

  const initial = ((me?.nama || me?.email || '?')[0] || '?').toUpperCase();

  return (
    <div className="oid-shell" data-collapsed={collapsed ? '1' : '0'}>
      <aside className="oid-sidebar">
        <div className="oid-side-head">
          <a className="oid-brand-link" href="/" aria-label="OpenIndo">
            <Logo className="logo-svg" label="" />
          </a>
          <button type="button" className="oid-icon-btn" onClick={toggleCollapse} title="Ciutkan sidebar" aria-label="Ciutkan sidebar">
            <Ikon d={IC.panel} />
          </button>
        </div>

        {renderNav(false)}

        <div className="oid-side-foot">
          <a className="oid-side-plan" href="https://app.indo.domains/billing/" target="_blank" rel="noopener">
            <span className="oid-side-plan-txt">{t('Terhubung ke', 'Synced with')}</span>
            <b>indo.domains</b>
          </a>

          {me && (
            <div className="oid-user-card">
              <span className="oid-avatar">
                {me.foto ? <img src={me.foto} alt="" referrerPolicy="no-referrer" /> : initial}
              </span>
              <div className="oid-user-meta">
                <div className="oid-user-name">{me.nama || 'Anggota OpenIndo'}</div>
                <div className="oid-user-email">{me.email}</div>
              </div>
              <button type="button" className="oid-icon-btn" onClick={logout} title="Keluar" aria-label="Keluar">
                <IkonKeluar />
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="oid-col">
        <header className="oid-topbar">
          <div className="oid-topbar-left">
            <button type="button" className="oid-icon-btn oid-mob-menu-btn" onClick={() => setMobOpen(true)} aria-label="Buka menu">
              <Ikon d={IC.menu} />
            </button>
            <div className="oid-crumb">
              <a href="/" style={{ textDecoration: 'none' }}>OpenIndo</a>
              <span>/</span>
              {tab === 'domains' && selectedName ? (
                <>
                  <a
                    href="/dashboard/domains/"
                    style={{ textDecoration: 'none', color: 'var(--muted-fg)' }}
                    onClick={(e) => { e.preventDefault(); goRoute('domains'); }}
                  >
                    {t('Domain Saya', 'My Domains')}
                  </a>
                  <span>/</span>
                  <b className="mono">{selectedName}</b>
                </>
              ) : (
                <b>{tabTitle}</b>
              )}
            </div>
          </div>
          <div className="oid-topbar-right">
            <button type="button" className="btn btn-outline btn-sm" disabled={loading || syncingManual} onClick={() => loadAll({ manual: true })} title={t('Sinkronkan ulang domain dari indo.domains', 'Re-sync domains from indo.domains')}>
              {syncingManual ? t('Menyinkronkan...', 'Syncing...') : t('Sinkronkan', 'Sync')}
            </button>
            <button type="button" className="rs-btn-chrome rs-btn-sm" onClick={() => goRoute('register')}>
              {t('+ Daftar .indo.dev', '+ Register .indo.dev')}
            </button>
            <a className="btn btn-outline btn-sm" href="/#starter-pack">Starter Pack</a>
            <TombolBahasa />
            <TombolTema />
          </div>
        </header>

        <div className="oid-content">
          {notice && (
            <div className={`dev-alert ${notice.ok ? 'ok' : 'bad'}`} style={{ maxWidth: '100%', marginTop: 0, marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span>{notice.text}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setNotice(null)}>Tutup</button>
            </div>
          )}

          {loading ? (
            <div className="oid-table-card">
              <SyncBridge active />
            </div>
          ) : tab === 'overview' ? (
            <>
              <div className="oid-greet">
                <div className="oid-greet-date">{dateText}</div>
                <h1>{greet}{fname ? `, ${fname}` : ''}</h1>
                <p>
                  {!activeDoms.length
                    ? t('Belum ada domain aktif di akunmu. Mulai klaim nama .indo.dev (minimal 5 huruf) atau cek Starter Pack di bawah.', 'No active domains in your account yet. Claim a .indo.dev name (min. 5 chars) or explore Starter Pack below.')
                    : expiringDoms.length > 0
                      ? isEn
                        ? `${expiringDoms.length} domain(s) expiring within 30 days. Check renewals on indo.domains.`
                        : `${expiringDoms.length} domain akan kedaluwarsa dalam 30 hari. Segera cek perpanjangannya di indo.domains.`
                      : isEn
                        ? `${activeDoms.length} active domains in your account (${indoDevDoms.length} on .indo.dev). All set for the next 30 days.`
                        : `${activeDoms.length} domain aktif di akunmu (${indoDevDoms.length} di .indo.dev). Semua aman untuk 30 hari ke depan.`}
                </p>
              </div>

              <OpenIndoTopologyCanvas
                me={me}
                domains={domains}
                sisaStarterPack={sisaStarterPack}
                expiringCount={expiringDoms.length}
                onNavigate={(next) => goRoute(next)}
                onSync={() => loadAll({ manual: true })}
              />

              <div className="oid-sec">
                <div className="oid-sec-head">
                  <h2>{t('Domain terbaru kamu', 'Your recent domains')}</h2>
                  <a
                    href="/dashboard/domains/"
                    className="oid-sec-link"
                    onClick={(e) => { e.preventDefault(); goRoute('domains'); }}
                  >
                    {t('Lihat semua domain ->', 'View all domains ->')}
                  </a>
                </div>
                <div className="oid-table-card">
                  {!domains.length ? (
                    <div className="oid-empty">
                      {t('Belum ada domain di akun kamu.', 'No domains in your account yet.')}{' '}
                      <a
                        href="/dashboard/register/"
                        className="oid-sec-link"
                        onClick={(e) => { e.preventDefault(); goRoute('register'); }}
                      >
                        {t('Daftarkan .indo.dev pertamamu ->', 'Register your first .indo.dev ->')}
                      </a>
                    </div>
                  ) : (
                    domains.slice(0, 8).map((d) => {
                      const pct = lifePercent(d.registered_at, d.expires_at);
                      const dl = daysLeft(d.expires_at);
                      const soon = dl !== null && dl <= 30;
                      const live = isDomainLive(d);
                      const domHref = buildDashboardPath('domains', d.domain_name);
                      return (
                        <div className="oid-dom-row" key={d.id}>
                          <div>
                            <a
                              href={domHref}
                              className="oid-dom-name"
                              style={{ textDecoration: 'none', color: 'inherit' }}
                              onClick={(e) => {
                                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                                e.preventDefault();
                                goRoute('domains', d.domain_name);
                              }}
                            >
                              {d.domain_name}
                            </a>
                            <div className="oid-dom-sub">{d.jumlah_record || 0} {t('record DNS', 'DNS records')}</div>
                          </div>
                          <div className="oid-dom-exp">
                            <div className="mono" style={{ fontSize: 12 }}>{fmtDate(d.expires_at)}</div>
                            {pct !== null && (
                              <div className={`oid-life-bar${soon ? ' is-soon' : ''}`}>
                                <span style={{ width: `${pct.toFixed(0)}%` }} />
                              </div>
                            )}
                          </div>
                          <div>
                            <span className={`oid-status-pill ${live ? 'ok' : 'parked'}`}>
                              {live ? t('Situs Live', 'Live Site') : t('Parkir', 'Parked')}
                            </span>
                          </div>
                          <div>
                            <a
                              href={domHref}
                              className={`btn btn-sm ${live ? 'btn-outline' : 'btn-primary'}`}
                              onClick={(e) => {
                                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                                e.preventDefault();
                                goRoute('domains', d.domain_name);
                              }}
                            >
                              {live ? t('Kelola DNS', 'Manage DNS') : t('Hubungkan Situs', 'Connect Site')}
                            </a>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          ) : tab === 'domains' && selectedName ? (
            <>
              <div className="oid-manage-topbar">
                <a
                  href="/dashboard/domains/"
                  className="btn btn-outline btn-sm"
                  onClick={(e) => { e.preventDefault(); goRoute('domains'); }}
                >
                  ← {t('Semua Domain', 'All Domains')}
                </a>
                {domains.length > 1 && (
                  <label className="oid-switcher-wrap">
                    <span className="oid-switcher-lbl">{t('Pindah domain', 'Switch domain')}</span>
                    <select
                      className="oid-select oid-switcher"
                      value={selectedName}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v) {
                          setDirectDns(null);
                          goRoute('domains', v);
                        }
                      }}
                    >
                      {domains.map((d) => (
                        <option key={d.id} value={d.domain_name.toLowerCase()}>
                          {d.domain_name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {directLoading && !selectedDom ? (
                <div className="oid-table-card">
                  <div className="oid-empty">{t('Memuat detail domain...', 'Loading domain details...')}</div>
                </div>
              ) : directMissing && !selectedDom ? (
                <div className="oid-table-card">
                  <div className="oid-empty" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    <div>
                      {t('Domain', 'Domain')} <b className="mono">{selectedName}</b> {t('tidak ditemukan di akun ini.', 'was not found in this account.')}
                    </div>
                    <a
                      href="/dashboard/domains/"
                      className="btn btn-primary btn-sm"
                      onClick={(e) => { e.preventDefault(); goRoute('domains'); }}
                    >
                      {t('Kembali ke Daftar Domain', 'Back to My Domains')}
                    </a>
                  </div>
                </div>
              ) : selectedDom ? (
                <DomainControlDrawer
                  key={selectedDom.domain_name}
                  dom={selectedDom}
                  activeSub={domainSub}
                  onChangeSub={(nextSub) => goRoute('domains', selectedDom.domain_name, { sub: nextSub })}
                  initialDns={directDns}
                  onRefresh={() => loadAll({ silent: true })}
                  onNotice={setNotice}
                />
              ) : (
                <div className="oid-table-card">
                  <div className="oid-empty">{t('Memuat domain...', 'Loading domain...')}</div>
                </div>
              )}
            </>
          ) : tab === 'domains' ? (
            <>
              <div className="oid-sec-head" style={{ marginBottom: 18 }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: 28, letterSpacing: '-0.03em' }}>{t('Domain Saya', 'My Domains')}</h1>
                  <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted-fg)' }}>
                    {t('Pilih domain untuk membuka halaman kelola DNS, preset 1-klik, nameserver kustom, dan kunci transfer.', 'Select a domain to open its dedicated DNS, 1-click presets, custom nameservers, and transfer lock page.')}
                  </p>
                </div>
                <a
                  href="/dashboard/register/"
                  className="btn btn-primary btn-sm"
                  onClick={(e) => { e.preventDefault(); goRoute('register'); }}
                >
                  {t('+ Daftar .indo.dev', '+ Register .indo.dev')}
                </a>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
                <div className="oid-tabs" style={{ marginBottom: 0 }}>
                  <button type="button" className={`oid-tab${filterTld === 'all' ? ' active' : ''}`} onClick={() => setFilterTld('all')}>{t('Semua', 'All')} ({domains.length})</button>
                  <button type="button" className={`oid-tab${filterTld === 'indodev' ? ' active' : ''}`} onClick={() => setFilterTld('indodev')}>.indo.dev ({domains.filter((d) => d.domain_name.endsWith('.indo.dev')).length})</button>
                  <button type="button" className={`oid-tab${filterTld === 'other' ? ' active' : ''}`} onClick={() => setFilterTld('other')}>{t('.id Lainnya', 'Other .id')}</button>
                </div>
                <input
                  className="oid-input"
                  style={{ maxWidth: 280, height: 42 }}
                  value={filterQ}
                  onChange={(e) => setFilterQ(e.target.value)}
                  placeholder={t('Cari nama domain...', 'Filter domain names...')}
                  aria-label={t('Cari nama domain', 'Filter domain names')}
                />
              </div>

              <div className="oid-table-card">
                {!domainsLoaded ? (
                  <div className="oid-empty">{t('Memuat daftar domain...', 'Loading domains...')}</div>
                ) : !filteredDoms.length ? (
                  <div className="oid-empty">
                    {t('Tidak ada domain yang cocok. Coba daftarkan nama .indo.dev baru.', 'No matching domains found. Try registering a new .indo.dev name.')}
                  </div>
                ) : (
                  filteredDoms.map((d) => {
                    const live = isDomainLive(d);
                    const pct = lifePercent(d.registered_at, d.expires_at);
                    const dl = daysLeft(d.expires_at);
                    const soon = dl !== null && dl <= 30;
                    const domHref = buildDashboardPath('domains', d.domain_name);
                    return (
                      <div className="oid-dom-row" key={d.id}>
                        <div style={{ minWidth: 0 }}>
                          <a
                            href={domHref}
                            className="oid-dom-name"
                            style={{ textDecoration: 'none', color: 'inherit' }}
                            onClick={(e) => {
                              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                              e.preventDefault();
                              setDirectDns(null);
                              goRoute('domains', d.domain_name);
                            }}
                          >
                            {d.domain_name}
                          </a>
                          <div className="oid-dom-sub">
                            {d.jumlah_record || 0} {t('record DNS', 'DNS records')} · {t('Berlaku s.d.', 'Expires')} {fmtDate(d.expires_at)}
                          </div>
                        </div>
                        <div className="oid-dom-exp">
                          <div className="mono" style={{ fontSize: 12 }}>{fmtDate(d.expires_at)}</div>
                          {pct !== null && (
                            <div className={`oid-life-bar${soon ? ' is-soon' : ''}`}>
                              <span style={{ width: `${pct.toFixed(0)}%` }} />
                            </div>
                          )}
                        </div>
                        <div>
                          <span className={`oid-status-pill ${live ? 'ok' : 'parked'}`}>
                            {live ? t('Situs Live', 'Live Site') : t('Parkir', 'Parked')}
                          </span>
                        </div>
                        <div>
                          <a
                            href={domHref}
                            className={`btn btn-sm ${live ? 'btn-outline' : 'btn-primary'}`}
                            onClick={(e) => {
                              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                              e.preventDefault();
                              setDirectDns(null);
                              goRoute('domains', d.domain_name);
                            }}
                          >
                            {live ? t('Kelola DNS →', 'Manage DNS →') : t('Hubungkan →', 'Connect →')}
                          </a>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : tab === 'register' ? (
            <>
              <div className="oid-sec-head" style={{ marginBottom: 18 }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: 28, letterSpacing: '-0.03em' }}>
                    {registerMode === 'bulk'
                      ? t('Bulk Check & Bulk Register .indo.dev', 'Bulk Check & Bulk Register .indo.dev')
                      : t('Daftar nama .indo.dev baru', 'Register a new .indo.dev name')}
                  </h1>
                  <p style={{ margin: '6px 0 0', fontSize: 14.5, color: 'var(--muted-fg)' }}>
                    {registerMode === 'bulk'
                      ? t('Cek hingga 30 nama sekaligus. Bulk Register terbuka setelah minimal 5 domain di akunmu sudah aktif/dikembangkan.', 'Check up to 30 names at once. Bulk Register unlocks once at least 5 domains in your account are active/developed.')
                      : t('Gratis tahun pertama untuk minimal 5 huruf. Langsung masuk ke daftar Domain Saya dan siap diatur DNS-nya.', 'Free first year for 5+ character names. Appears immediately in My Domains ready for DNS setup.')}
                  </p>
                </div>
              </div>

              <div className="oid-tabs" role="tablist" style={{ marginBottom: 18 }}>
                <a
                  href="/dashboard/register/"
                  className={`oid-tab${registerMode === 'single' ? ' active' : ''}`}
                  style={{ textDecoration: 'none' }}
                  onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); goRoute('register', '', { mode: 'single' }); }}
                >
                  {t('Daftar 1 Domain', 'Single Register')}
                </a>
                <a
                  href="/dashboard/register/bulk/"
                  className={`oid-tab${registerMode === 'bulk' ? ' active' : ''}`}
                  style={{ textDecoration: 'none' }}
                  onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); goRoute('register', '', { mode: 'bulk' }); }}
                >
                  {t('Bulk Check & Register', 'Bulk Check & Register')}
                </a>
                <a
                  href="https://github.com/openindo/openindo.com/blob/main/domains/README.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="oid-tab"
                  style={{ textDecoration: 'none' }}
                >
                  {t('GitOps PR (GitHub) ↗', 'GitOps PR (GitHub) ↗')}
                </a>
              </div>

              {registerMode === 'bulk' ? (() => {
                const devCount = bulkElig?.developed_count ?? activeDoms.filter((d) => isDomainLive(d)).length;
                const minReq = bulkElig?.min_required ?? 5;
                const canBulkReg = bulkElig ? Boolean(bulkElig.eligible) : devCount >= minReq;
                const pctElig = Math.min(100, Math.round((devCount / minReq) * 100));
                const freeAvail = bulkResults.filter((x) => x.free_eligible);
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className={`oid-bulk-gate${canBulkReg ? ' is-open' : ''}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 14.5 }}>
                              {canBulkReg
                                ? t('Bulk Register Terbuka', 'Bulk Register Unlocked')
                                : t('Syarat Bulk Register: Minimal 5 Domain Aktif / Dikembangkan', 'Bulk Register Requirement: Min. 5 Active / Developed Domains')}
                            </strong>
                            <span className={`oid-status-pill ${canBulkReg ? 'ok' : 'parked'}`}>
                              {devCount} / {minReq} {t('domain aktif', 'active domains')}
                            </span>
                          </div>
                          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--muted-fg)', lineHeight: 1.55 }}>
                            {canBulkReg
                              ? t('Akunmu memenuhi syarat. Kamu bisa langsung mendaftarkan hingga 20 domain .indo.dev gratis dalam sekali klik.', 'Your account meets the requirement. You can register up to 20 free .indo.dev domains in one click.')
                              : t(`Bulk Check bisa langsung dipakai sekarang. Untuk mengaktifkan Bulk Register, hubungkan minimal ${minReq - devCount} domain lagi ke hosting/DNS (bukan parkir kosong).`, `Bulk Check is ready to use now. To unlock Bulk Register, connect at least ${minReq - devCount} more domain(s) to hosting/DNS (not parked).`)}
                          </p>
                        </div>
                        {!canBulkReg && (
                          <a
                            href="/dashboard/domains/"
                            className="btn btn-outline btn-sm"
                            onClick={(e) => { e.preventDefault(); goRoute('domains'); }}
                          >
                            {t('Hubungkan Domain →', 'Connect Domains →')}
                          </a>
                        )}
                      </div>
                      <div className="oid-bulk-bar" aria-hidden="true">
                        <span style={{ width: `${pctElig}%` }} />
                      </div>
                    </div>

                    <form className="oid-drawer" onSubmit={runBulkCheck}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                        <label htmlFor="oid-bulk-textarea" style={{ fontSize: 13.5, fontWeight: 600 }}>
                          {t('Masukkan daftar nama domain (1 per baris, koma, atau spasi)', 'Enter domain names (one per line, comma, or space)')}
                        </label>
                        <span className="mono" style={{ fontSize: 12, color: 'var(--muted-fg)' }}>
                          {parsedBulkNames.length} / 30 {t('domain', 'domains')}
                        </span>
                      </div>
                      <textarea
                        id="oid-bulk-textarea"
                        className="oid-textarea"
                        rows={5}
                        value={bulkInput}
                        onChange={(e) => setBulkInput(e.target.value)}
                        placeholder={'proyekku\nstudiokarya.indo.dev\naplikasiweb\ndashboardku'}
                        spellCheck={false}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 12, color: 'var(--muted-fg)' }}>
                          {t('Ekstensi .indo.dev ditambahkan otomatis. Maksimal 30 cek per batch.', '.indo.dev is appended automatically. Up to 30 checks per batch.')}
                        </span>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {bulkInput && (
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setBulkInput(''); setBulkResults([]); setBulkSelected([]); setBulkSummary(null); setBulkErr(''); }}>
                              {t('Bersihkan', 'Clear')}
                            </button>
                          )}
                          <button type="submit" className="btn btn-primary btn-sm" disabled={bulkBusy || !parsedBulkNames.length}>
                            {bulkBusy ? t('Memeriksa massal...', 'Checking...') : t(`Cek Massal (${parsedBulkNames.length})`, `Bulk Check (${parsedBulkNames.length})`)}
                          </button>
                        </div>
                      </div>
                    </form>

                    {bulkErr && <div className="dev-alert bad" style={{ maxWidth: '100%', margin: 0 }}>{bulkErr}</div>}

                    {bulkSummary && (
                      <div className={`dev-alert ${bulkSummary.registered.length ? 'ok' : 'bad'}`} style={{ maxWidth: '100%', margin: 0 }}>
                        <div>
                          <strong>
                            {bulkSummary.registered.length} {t('domain berhasil didaftarkan', 'domain(s) registered')}
                          </strong>
                          {bulkSummary.failed.length > 0 ? ` · ${bulkSummary.failed.length} ${t('gagal/dilewati', 'failed/skipped')}` : ''}
                        </div>
                        {bulkSummary.registered.length > 0 && (
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                            {bulkSummary.registered.map((dn) => (
                              <a
                                key={dn}
                                href={buildDashboardPath('domains', dn, '', 'dns')}
                                className="btn btn-outline btn-sm mono"
                                onClick={(e) => {
                                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                                  e.preventDefault();
                                  goRoute('domains', dn, { sub: 'dns' });
                                }}
                              >
                                {dn} →
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {bulkResults.length > 0 && (
                      <div className="oid-table-card">
                        <div className="oid-bulk-res-head">
                          <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                            {t('Hasil Bulk Check', 'Bulk Check Results')} ·{' '}
                            <span style={{ color: '#15803d' }}>{freeAvail.length} {t('tersedia gratis', 'free available')}</span>
                          </div>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                            {freeAvail.length > 0 && (
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => setBulkSelected(bulkSelected.length === Math.min(20, freeAvail.length) ? [] : freeAvail.slice(0, 20).map((x) => x.domain))}
                              >
                                {bulkSelected.length === Math.min(20, freeAvail.length) ? t('Batal pilih semua', 'Deselect all') : t('Pilih semua gratis', 'Select all free')}
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={!canBulkReg || bulkRegBusy || !bulkSelected.length}
                              title={!canBulkReg ? `Butuh minimal ${minReq} domain aktif/dikembangkan (${devCount}/${minReq})` : undefined}
                              onClick={() => runBulkRegister(false)}
                            >
                              {bulkRegBusy
                                ? t('Mendaftarkan massal...', 'Registering...')
                                : !canBulkReg
                                  ? t(`Terkunci (${devCount}/${minReq} aktif)`, `Locked (${devCount}/${minReq} active)`)
                                  : t(`Daftar Massal (${bulkSelected.length})`, `Bulk Register (${bulkSelected.length})`)}
                            </button>
                          </div>
                        </div>

                        {bulkResults.map((row) => {
                          const checked = bulkSelected.includes(row.domain);
                          return (
                            <div className="oid-bulk-row" key={row.domain}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                                <input
                                  type="checkbox"
                                  disabled={!row.free_eligible}
                                  checked={checked}
                                  onChange={() => {
                                    setBulkSelected((prev) =>
                                      prev.includes(row.domain)
                                        ? prev.filter((x) => x !== row.domain)
                                        : prev.length < 20 ? [...prev, row.domain] : prev
                                    );
                                  }}
                                />
                                <div style={{ minWidth: 0 }}>
                                  <div className="oid-dom-name" style={{ fontSize: 14 }}>{row.domain}</div>
                                  <div className="oid-dom-sub">{row.notes}</div>
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                                <span className={`oid-status-pill ${row.free_eligible || row.status === 'registered_now' ? 'ok' : 'parked'}`}>
                                  {row.status === 'registered_now'
                                    ? t('Terdaftar!', 'Registered!')
                                    : row.free_eligible
                                      ? t('Tersedia · Gratis', 'Available · Free')
                                      : row.available
                                        ? rp(row.price_create_idr)
                                        : row.status === 'active'
                                          ? t('Terdaftar', 'Registered')
                                          : t('Tidak tersedia', 'Unavailable')}
                                </span>
                                {row.status === 'registered_now' ? (
                                  <a
                                    href={buildDashboardPath('domains', row.domain, '', 'dns')}
                                    className="btn btn-outline btn-sm"
                                    onClick={(e) => { e.preventDefault(); goRoute('domains', row.domain, { sub: 'dns' }); }}
                                  >
                                    {t('Atur DNS →', 'Setup DNS →')}
                                  </a>
                                ) : row.free_eligible && !canBulkReg ? (
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    onClick={() => {
                                      setRegInput(row.domain.replace(/\.indo\.dev$/, ''));
                                      goRoute('register', '', { mode: 'single' });
                                      cekIndoDev(row.domain);
                                    }}
                                  >
                                    {t('Klaim 1x', 'Claim 1x')}
                                  </button>
                                ) : !row.available && row.status === 'active' ? (
                                  <a className="btn btn-outline btn-sm" href={`/dev/whois/?d=${encodeURIComponent(row.domain)}`}>
                                    WHOIS
                                  </a>
                                ) : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })() : (
              <div className="hero-search-dock">
                <form className="hero-search-surface" onSubmit={(e) => { e.preventDefault(); cekIndoDev(regInput); }}>
                  <span className="hero-search-icon"><Ikon d={IC.search} size={22} /></span>
                  <input
                    className="hero-search-input"
                    value={regInput}
                    onChange={(e) => setRegInput(e.target.value)}
                    placeholder={t('namaproyek', 'yourproject')}
                    aria-label={t('Cari nama domain .indo.dev', 'Search .indo.dev domain name')}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <span className="hero-search-ext">
                    <span className="hero-ext-prod">.indo.dev</span>
                    <span className="hero-ext-pill">{t('Gratis 5+ huruf', 'Free 5+ chars')}</span>
                  </span>
                  <button type="submit" className="btn btn-primary hero-search-btn" disabled={regBusy || !regInput.trim()}>
                    {regBusy ? t('Memeriksa...', 'Checking...') : t('Cek domain', 'Check domain')}
                  </button>
                </form>

                <div className="hero-search-rail">
                  <div className="hero-search-chips">
                    <span className="hero-rail-label">{t('Coba', 'Try')}</span>
                    {CHIPS.map((c) => (
                      <button key={c} type="button" className="hero-chip" onClick={() => { setRegInput(c); cekIndoDev(c); }}>
                        {c}<span className="hero-chip-ext">.indo.dev</span>
                      </button>
                    ))}
                  </div>
                </div>

                {regErr && <div className="dev-alert bad" style={{ marginTop: 10 }}>{regErr}</div>}

                {regResult && (
                  <div className={`hero-dock-result ${regResult.available ? 'ok' : 'bad'}`}>
                    <div>
                      <p className="dev-res-domain">
                        {regResult.domain}
                        <span className={`dev-res-badge ${regResult.available ? 'ok' : (regResult.status === 'active' ? 'bad' : 'warn')}`}>
                          {regResult.available ? t('Tersedia', 'Available') : regResult.status === 'active' ? t('Terdaftar', 'Registered') : regResult.status === 'reserved' ? t('Dicadangkan', 'Reserved') : t('Dibatasi', 'Restricted')}
                        </span>
                      </p>
                      <p className="dev-res-meta">
                        {regResult.available
                          ? isEn
                            ? `${Number(regResult.price_create_idr) === 0 ? 'Free' : rp(regResult.price_create_idr)} / first year · Renewal ${Number(regResult.price_renew_idr) === 0 ? 'Free' : rp(regResult.price_renew_idr)}/yr`
                            : `${rp(regResult.price_create_idr)} / tahun pertama · Perpanjangan ${rp(regResult.price_renew_idr)}/tahun`
                          : regResult.notes}
                      </p>
                    </div>
                    <div className="dev-res-actions">
                      {regResult.available ? (
                        <button type="button" className="btn btn-primary btn-sm" disabled={claiming} onClick={() => daftarIndoDev(false)}>
                          {claiming ? t('Mendaftarkan...', 'Registering...') : Number(regResult.price_create_idr) === 0 ? t('Klaim gratis sekarang', 'Claim free now') : t('Checkout di indo.domains', 'Checkout on indo.domains')}
                        </button>
                      ) : (
                        <a className="btn btn-outline btn-sm" href={`/dev/whois/?d=${encodeURIComponent(regResult.domain)}`}>
                          {t('Lihat WHOIS & RDAP', 'View WHOIS & RDAP')}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
              )}
            </>
          ) : tab === 'starterpack' ? (
            <>
              <div className="oid-sec-head" style={{ marginBottom: 18 }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: 28, letterSpacing: '-0.03em' }}>OpenIndo Starter Pack</h1>
                  <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted-fg)' }}>
                    {t('Perk produk lokal, kartu anggota, dan jatah domain gratis tetap terhubung ke akunmu.', 'Local product perks, member card, and free domain slots all stay linked to your account.')}
                  </p>
                </div>
                <a className="btn btn-primary btn-sm" href="/#starter-pack">{t('Buka Halaman Penuh Starter Pack', 'Open Full Starter Pack Page')}</a>
              </div>

              <div className="oid-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                <div className="oid-kpi-card oid-kpi-static">
                  <div className="oid-kpi-top"><span>{t('Sisa Slot Gratis', 'Free Slots Left')}</span><Ikon d={IC.gift} /></div>
                  <div className="oid-kpi-num mono">{sisaStarterPack}</div>
                  <div className="oid-kpi-foot">{t('Domain siap dipilih di Starter Pack', 'Domains ready to pick in Starter Pack')}</div>
                </div>
                <div className="oid-kpi-card oid-kpi-static">
                  <div className="oid-kpi-top"><span>{t('Domain Starter Pack Terpakai', 'Starter Pack Domains Used')}</span><Ikon d={IC.globe} /></div>
                  <div className="oid-kpi-num mono">{me?.domain?.terpakai ?? 0}</div>
                  <div className="oid-kpi-foot">{t('Tetap aktif di dashboard kamu', 'Active in your dashboard')}</div>
                </div>
                <a className="oid-kpi-card" href="/card/">
                  <div className="oid-kpi-top"><span>{t('Kartu Anggota', 'Member Card')}</span><Ikon d={IC.card} /></div>
                  <div className="oid-kpi-num" style={{ fontSize: 20 }}>{t('Dinding & Peta', 'Wall & Map')}</div>
                  <div className="oid-kpi-foot">{t('Buka kartu & bagikan ->', 'Open card & share ->')}</div>
                </a>
              </div>

              <div className="grid">
                {(packData?.perks || []).map((rawP) => {
                  const p = translatePerk(rawP, isEn);
                  return (
                    <div className="card" key={p.slug}>
                      <div className="kepala">
                        <div className="logo">{p.logo ? <img src={p.logo} alt="" /> : <span style={{ fontWeight: 600 }}>{(p.brand || '?')[0]}</span>}</div>
                        <div className="judul"><h3>{p.nama}</h3></div>
                        <a className="btn btn-outline btn-sm" href={p.url ? utm(p.url) : '/#starter-pack'} target={p.url ? '_blank' : undefined} rel={p.url ? 'noopener' : undefined}>
                          {p.diklaim ? t('Sudah diklaim', 'Claimed') : t('Buka di Starter Pack', 'Open in Starter Pack')}
                        </a>
                      </div>
                      <p className="desc">{p.deskripsi || ''}</p>
                      <div className={`strip${p.jenis === 'soon' ? ' redup' : ''}`}>{p.strip || ''}</div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <OpenIndoAgentCard compact heading />
          )}
        </div>
      </div>

      {syncingManual && (
        <div className="sync-overlay">
          <div className="sync-overlay-card">
            <SyncBridge active title="Menyinkronkan ulang dari indo.domains" />
          </div>
        </div>
      )}

      {mobOpen && (
        <div className="oid-mob-drawer" onClick={(e) => { if (e.target === e.currentTarget) setMobOpen(false); }}>
          <div className="oid-mob-drawer-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Logo className="logo-svg" label="" />
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setMobOpen(false)}>Tutup</button>
            </div>
            {renderNav(true)}
          </div>
        </div>
      )}
      <GitHubStarModal
        open={starGateOpen}
        domain={regResult?.domain || ''}
        user={me}
        githubStatus={ghStatus}
        nextPath="/dashboard/?tab=register"
        onStatusChange={(st) => setGhStatus(st)}
        onClose={() => setStarGateOpen(false)}
        onProceed={() => {
          setStarGateOpen(false);
          daftarIndoDev(true);
        }}
      />
    </div>
  );
}
