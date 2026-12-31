'use client';

import { useEffect, useState } from 'react';
import { useBahasa } from './BahasaProvider';

export const OPENINDO_REPO_URL = 'https://github.com/openindo/openindo.com';
const STAR_STORAGE_KEY = 'oi_starred_openindo_v1';
const STAR_CACHE_KEY = 'oi_gh_stars_cache_v1';

export function hasStarredOpenIndo() {
  try {
    return localStorage.getItem(STAR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markStarredOpenIndo() {
  try {
    localStorage.setItem(STAR_STORAGE_KEY, '1');
  } catch {}
}

export function useOpenIndoStars() {
  const [stars, setStars] = useState(null);

  useEffect(() => {
    try {
      const cached = JSON.parse(sessionStorage.getItem(STAR_CACHE_KEY) || 'null');
      if (cached && typeof cached.n === 'number' && Date.now() - cached.t < 300000) {
        setStars(cached.n);
        return;
      }
    } catch {}

    fetch('https://api.github.com/repos/openindo/openindo.com', {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.stargazers_count === 'number') {
          setStars(d.stargazers_count);
          try {
            sessionStorage.setItem(STAR_CACHE_KEY, JSON.stringify({ n: d.stargazers_count, t: Date.now() }));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  return stars;
}

function IkonGithub({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.98 10.98 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function IkonBintang({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3 6.2 20.4l1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z" />
    </svg>
  );
}

export function GitHubStarBar() {
  const { t } = useBahasa();
  const stars = useOpenIndoStars();
  const [starred, setStarred] = useState(false);

  useEffect(() => {
    setStarred(hasStarredOpenIndo());
  }, []);

  return (
    <div className="gh-star-ribbon" role="region" aria-label={t('Dukung OpenIndo di GitHub', 'Support OpenIndo on GitHub')}>
      <div className="gh-star-ribbon-left">
        <span className="gh-star-icon"><IkonGithub size={16} /></span>
        <p className="gh-star-ribbon-text">
          <strong>{t('Wajib ⭐ Star repo sebelum klaim .indo.dev gratis:', 'Star our GitHub repo to claim .indo.dev free:')}</strong>{' '}
          {t(
            'bantu OpenIndo tetap open source & gratis untuk developer Indonesia.',
            'help keep OpenIndo open source & free for Indonesian developers.'
          )}
        </p>
      </div>
      <div className="gh-star-ribbon-right">
        {stars !== null && (
          <span className="gh-star-count mono" title="GitHub Stars">
            <span className="gh-star-gold"><IkonBintang size={13} /></span>
            <span>{stars.toLocaleString('id-ID')}</span>
          </span>
        )}
        <a
          className={`gh-star-cta${starred ? ' is-done' : ''}`}
          href={OPENINDO_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            markStarredOpenIndo();
            setStarred(true);
          }}
        >
          <span className="gh-star-gold"><IkonBintang size={13} /></span>
          <span>{starred ? t('Terima kasih sudah Star!', 'Thanks for starring!') : t('Star openindo/openindo.com', 'Star openindo/openindo.com')}</span>
        </a>
      </div>
    </div>
  );
}

export function GitHubStarModal({ open, domain, onClose, onProceed }) {
  const { t } = useBahasa();
  const stars = useOpenIndoStars();
  const [clickedStar, setClickedStar] = useState(false);

  useEffect(() => {
    if (open) {
      setClickedStar(hasStarredOpenIndo());
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="gh-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="gh-star-modal-title" onClick={onClose}>
      <div className="gh-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="gh-modal-top">
          <span className="gh-modal-repo mono">
            <IkonGithub size={15} />
            <span>openindo/openindo.com</span>
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {stars !== null && (
              <span className="gh-star-count mono">
                <span className="gh-star-gold"><IkonBintang size={13} /></span>
                <span>{stars.toLocaleString('id-ID')}</span>
              </span>
            )}
            <button type="button" className="gh-modal-close" onClick={onClose} aria-label="Tutup">×</button>
          </div>
        </div>

        <h3 id="gh-star-modal-title" className="gh-modal-title">
          {t('Jangan lupa ⭐ Star dulu sebelum klaim', 'Star our GitHub repo before claiming')}{' '}
          <span className="gh-modal-dom mono">{domain}</span>
        </h3>

        <p className="gh-modal-desc">
          {t(
            'Ekstensi .indo.dev gratis tahun pertama dan dirawat secara open source di GitHub. Klik tombol Star di repo openindo/openindo.com dulu biar proyek ini makin ramai dan terus berkembang untuk developer Indonesia.',
            'The .indo.dev extension is free for year 1 and maintained openly on GitHub. Drop a star on openindo/openindo.com first so this open-source project keeps growing.'
          )}
        </p>

        <div className="gh-modal-actions">
          <a
            href={OPENINDO_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn ${clickedStar ? 'btn-outline' : 'btn-primary'} gh-modal-btn`}
            onClick={() => {
              markStarredOpenIndo();
              setClickedStar(true);
            }}
          >
            <IkonGithub size={16} />
            <span>
              {clickedStar
                ? t('Buka lagi openindo/openindo.com', 'Reopen openindo/openindo.com')
                : t('Buka GitHub & Klik ⭐ Star', 'Open GitHub & Click ⭐ Star')}
            </span>
          </a>

          <button
            type="button"
            className={`btn ${clickedStar ? 'btn-primary' : 'btn-outline'} gh-modal-btn`}
            disabled={!clickedStar}
            onClick={() => {
              markStarredOpenIndo();
              onProceed();
            }}
          >
            {clickedStar
              ? t(`Sudah ⭐ Star, lanjut klaim ${domain} →`, `Starred! Continue claiming ${domain} →`)
              : t('Klik tombol Star di atas dulu untuk lanjut', 'Click the Star button above first to unlock')}
          </button>
        </div>

        <p className="gh-modal-note">
          {t(
            'Cukup sekali saja di browser ini. Setelah klik Star di GitHub, tombol klaim di atas langsung aktif.',
            'Only asked once in this browser. Once you click Star on GitHub, the claim button unlocks immediately.'
          )}
        </p>
      </div>
    </div>
  );
}
