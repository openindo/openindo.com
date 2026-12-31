'use client';

import { useEffect, useState } from 'react';
import { useBahasa } from './BahasaProvider';

export const OPENINDO_REPO_URL = 'https://github.com/openindo/openindo.com';
const STAR_CACHE_KEY = 'oi_gh_stars_cache_v1';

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

export async function fetchGitHubStarStatus(refresh = false) {
  try {
    const r = await fetch(`/api/openindo/github/star-status${refresh ? '?refresh=1' : ''}`, { cache: 'no-store' });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

export function buildGitHubAuthUrl(nextPath = '/dev/') {
  const cleanNext = nextPath && nextPath.startsWith('/') ? nextPath : '/dev/';
  return `/api/openindo/github/start?next=${encodeURIComponent(cleanNext)}`;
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

export function GitHubStarBar({ githubStatus = null }) {
  const { t } = useBahasa();
  const stars = useOpenIndoStars();
  const isVerifiedStar = Boolean(githubStatus?.connected && githubStatus?.starred);

  return (
    <div className="gh-star-ribbon" role="region" aria-label={t('Syarat klaim .indo.dev gratis', 'Free .indo.dev claim requirement')}>
      <div className="gh-star-ribbon-left">
        <span className="gh-star-icon"><IkonGithub size={16} /></span>
        <p className="gh-star-ribbon-text">
          <strong>{t('Wajib login GitHub & ⭐ Star repo untuk klaim .indo.dev gratis:', 'GitHub login & ⭐ Star required to claim .indo.dev free:')}</strong>{' '}
          {isVerifiedStar
            ? t(`Akun @${githubStatus.login} sudah terverifikasi Star. Siap klaim!`, `Account @${githubStatus.login} verified starred. Ready to claim!`)
            : t('diverifikasi otomatis lewat GitHub API sebelum pendaftaran.', 'verified automatically via GitHub API before registration.')}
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
          className={`gh-star-cta${isVerifiedStar ? ' is-done' : ''}`}
          href={OPENINDO_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="gh-star-gold"><IkonBintang size={13} /></span>
          <span>{isVerifiedStar ? `@${githubStatus.login} ✓` : t('Star openindo/openindo.com', 'Star openindo/openindo.com')}</span>
        </a>
      </div>
    </div>
  );
}

export function GitHubStarModal({
  open,
  domain,
  user,
  githubStatus,
  nextPath = '/dev/',
  onStatusChange,
  onClose,
  onProceed,
}) {
  const { t } = useBahasa();
  const stars = useOpenIndoStars();
  const [checking, setChecking] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    if (open) setErrMsg('');
  }, [open]);

  if (!open) return null;

  const connected = Boolean(githubStatus?.connected && githubStatus?.login);
  const starred = Boolean(connected && githubStatus?.starred);
  const ghAuthUrl = buildGitHubAuthUrl(nextPath);
  const googleThenGithubUrl = `https://auth.openindo.com/login/google?next=${encodeURIComponent(ghAuthUrl)}`;

  async function verifyAndClaim() {
    setChecking(true);
    setErrMsg('');
    try {
      const fresh = await fetchGitHubStarStatus(true);
      if (fresh && onStatusChange) onStatusChange(fresh);
      if (!fresh?.connected) {
        setErrMsg(t('Akun GitHub belum tersambung. Klik tombol Sambungkan GitHub dulu.', 'GitHub account is not connected yet. Connect GitHub first.'));
        return;
      }
      if (!fresh.starred) {
        setErrMsg(
          t(
            `Akun @${fresh.login} belum terdeteksi memberi ⭐ Star di openindo/openindo.com. Klik Star di GitHub dulu lalu tekan Verifikasi lagi.`,
            `Account @${fresh.login} has not starred openindo/openindo.com yet. Click Star on GitHub first, then retry verification.`
          )
        );
        return;
      }
      onProceed();
    } finally {
      setChecking(false);
    }
  }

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
          {!connected
            ? t('Login GitHub & ⭐ Star dulu untuk klaim', 'Connect GitHub & ⭐ Star to claim')
            : t('Beri ⭐ Star dulu untuk klaim', 'Star our repo to claim')}{' '}
          <span className="gh-modal-dom mono">{domain}</span>
        </h3>

        <p className="gh-modal-desc">
          {!user
            ? t(
                'Klaim .indo.dev gratis tahun pertama diverifikasi otomatis lewat akun GitHub yang sudah memberi ⭐ Star di repo openindo/openindo.com.',
                'Free year-1 .indo.dev claims are verified automatically against a GitHub account that has starred openindo/openindo.com.'
              )
            : !connected
              ? t(
                  'Sambungkan akun GitHub kamu sekarang. Setelah tersambung, sistem otomatis memeriksa ⭐ Star pada openindo/openindo.com lalu langsung membuka klaim gratis.',
                  'Connect your GitHub account now. Once connected, we verify your ⭐ Star on openindo/openindo.com automatically and unlock your free claim.'
                )
              : t(
                  `Akun GitHub @${githubStatus.login} sudah tersambung, tapi belum memberi ⭐ Star di openindo/openindo.com. Klik Star di GitHub dulu lalu tekan tombol verifikasi di bawah.`,
                  `GitHub account @${githubStatus.login} is connected, but has not starred openindo/openindo.com yet. Click Star on GitHub, then press Verify below.`
                )}
        </p>

        {errMsg && (
          <div className="dev-alert bad" style={{ marginBottom: 14, fontSize: 12.5 }}>
            {errMsg}
          </div>
        )}

        <div className="gh-modal-actions">
          {!user ? (
            <a href={googleThenGithubUrl} className="btn btn-primary gh-modal-btn">
              <IkonGithub size={16} />
              <span>{t('Masuk & Sambungkan GitHub →', 'Sign in & Connect GitHub →')}</span>
            </a>
          ) : !connected ? (
            <a href={ghAuthUrl} className="btn btn-primary gh-modal-btn">
              <IkonGithub size={16} />
              <span>{t('Sambungkan Akun GitHub →', 'Connect GitHub Account →')}</span>
            </a>
          ) : (
            <>
              <a
                href={OPENINDO_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary gh-modal-btn"
              >
                <IkonGithub size={16} />
                <span>{t('Buka GitHub & Klik ⭐ Star', 'Open GitHub & Click ⭐ Star')}</span>
              </a>

              <button
                type="button"
                className="btn btn-outline gh-modal-btn"
                disabled={checking}
                onClick={verifyAndClaim}
              >
                {checking
                  ? t('Memeriksa ⭐ Star ke GitHub API...', 'Checking ⭐ Star via GitHub API...')
                  : starred
                    ? t(`Lanjut klaim ${domain} →`, `Continue claiming ${domain} →`)
                    : t(`Saya sudah ⭐ Star, verifikasi & klaim`, `I starred it, verify & claim`)}
              </button>
            </>
          )}
        </div>

        <p className="gh-modal-note">
          {connected
            ? t(`Terverifikasi sebagai @${githubStatus.login} · Cek real-time ke GitHub API.`, `Connected as @${githubStatus.login} · Real-time GitHub API check.`)
            : t('OAuth GitHub hanya membaca profil publik & status Star repo.', 'GitHub OAuth only reads your public profile & repo star status.')}
        </p>
      </div>
    </div>
  );
}
