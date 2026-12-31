'use client';
import { useEffect, useState } from 'react';
import { urlMasukGoogle } from '@/lib/api';

// Flash sale: tutup barengan Vol. 2 (22.45 WIB). Hitung mundur per detik di sisi klien.
const TUTUP = Date.parse('2026-12-13T22:45:00+07:00');

function sisa() {
  const ms = TUTUP - Date.now();
  if (ms <= 0) return null;
  const t = Math.floor(ms / 1000);
  return { j: Math.floor(t / 3600), m: Math.floor((t % 3600) / 60), d: t % 60 };
}

export default function FlashSale() {
  const [s, setS] = useState(undefined); // undefined = belum mount (SSR), null = sudah tutup

  useEffect(() => {
    const f = () => setS(sisa());
    f();
    const id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, []);

  if (!s) return null;
  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div className="flash" role="region" aria-label="Flash sale">
      <div className="flash-in">
        <span className="flash-tag">Flash sale</span>
        <span className="flash-teks">Harga khusus & domain unlimited berakhir 22.45 WIB</span>
        <span className="flash-jam mono" aria-label="sisa waktu">
          {s.j > 0 ? `${s.j}:` : ''}{pad(s.m)}:{pad(s.d)}
        </span>
        <button className="btn btn-primary btn-sm flash-cta" type="button" onClick={() => { location.href = urlMasukGoogle(); }}>
          Masuk
        </button>
      </div>
    </div>
  );
}
