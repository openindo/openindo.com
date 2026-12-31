'use client';

import { useBahasa } from './BahasaProvider';

export default function Kontributor({ orang }) {
  const { t } = useBahasa();
  if (!orang?.length) return null;
  return (
    <section className="kontrib">
      <h2>{t('Dibangun oleh', 'Built by')}</h2>
      <ul className="kontrib-daftar">
        {orang.map((o) => {
          const isi = (
            <>
              {o.avatar
                ? <img className="kontrib-foto" src={o.avatar} alt="" width="40" height="40" loading="lazy" />
                : <span className="kontrib-foto kontrib-inisial">{(o.nama || '?')[0].toUpperCase()}</span>}
              <span className="kontrib-nama">{o.nama}</span>
              <span className="kontrib-ket mono">{o.ai ? o.peran : `${o.commits} ${t('commit', 'commits')}`}</span>
            </>
          );
          return (
            <li key={o.nama}>
              {o.url ? <a href={o.url} target="_blank" rel="noopener">{isi}</a> : <span>{isi}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
