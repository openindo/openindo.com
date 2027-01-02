'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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

    fetch('/api/openindo/github/stars', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const count = typeof d?.stars === 'number' ? d.stars : null;
        if (count !== null && count > 0) {
          setStars(count);
          try {
            sessionStorage.setItem(STAR_CACHE_KEY, JSON.stringify({ n: count, t: Date.now() }));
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
          <strong>{t('Unlimited gratis (⭐ Star GitHub):', 'Unlimited free (⭐ GitHub Star):')}</strong>{' '}
          {isVerifiedStar
            ? t(`Akun @${githubStatus.login} sudah ⭐ Star. Klaim unlimited domain .indo.dev (5+ huruf) dalam 1 klik!`, `Account @${githubStatus.login} verified starred. Claim unlimited .indo.dev domains (5+ chars) in 1 click!`)
            : t('Pilih nama .indo.dev → Login GitHub → Klik ⭐ Star repo untuk klaim unlimited domain gratis (otomatis terdeteksi).', 'Pick a .indo.dev name → Sign in with GitHub → Click ⭐ Star to unlock unlimited free claims (auto-verified).')}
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
  const [waitingStar, setWaitingStar] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  // Each opening may finish once. Late replies from a closed dialog are ignored.
  const attemptRef = useRef(null);

  const connected = Boolean(githubStatus?.connected && githubStatus?.login);
  const starred = Boolean(connected && githubStatus?.starred);

  // Kembali ke hasil pencarian yang sama setelah OAuth.
  const nextWithAuto = (() => {
    try {
      const u = new URL(nextPath || '/dev/', 'https://openindo.com');
      u.searchParams.set('autostart', '1');
      return `${u.pathname}${u.search}`;
    } catch {
      return nextPath || '/dev/';
    }
  })();

  const ghAuthUrl = buildGitHubAuthUrl(nextWithAuto);
  const googleThenGithubUrl = `https://auth.openindo.com/login/google?next=${encodeURIComponent(ghAuthUrl)}`;

  const verifyAndClaim = useCallback(async (silent = false) => {
    const attempt = attemptRef.current;
    if (!attempt) return;
    if (!silent) {
      setChecking(true);
      setErrMsg('');
    }
    try {
      const fresh = await fetchGitHubStarStatus(true);
      if (attempt !== attemptRef.current) return;
      if (fresh && onStatusChange) onStatusChange(fresh);
      if (fresh?.connected && fresh?.starred) {
        attemptRef.current = null;
        setWaitingStar(false);
        onProceed();
        return;
      }
      if (!silent) {
        if (!fresh?.connected) {
          setErrMsg(t('Akun GitHub belum tersambung. Klik tombol Sambungkan GitHub dulu.', 'GitHub account is not connected yet. Connect GitHub first.'));
        } else {
          setErrMsg(
            t(
              `Akun @${fresh.login} belum terdeteksi klik ⭐ Star di openindo/openindo.com. Klik Star di GitHub dulu ya.`,
              `Account @${fresh.login} has not starred openindo/openindo.com yet. Click Star on GitHub first.`
            )
          );
        }
      }
    } finally {
      if (!silent && attempt === attemptRef.current) setChecking(false);
    }
  }, [onProceed, onStatusChange, t]);

  const [starring, setStarring] = useState(false);
  useEffect(() => {
    if (!open) return;
    attemptRef.current = {};
    setErrMsg('');
    setWaitingStar(false);
    setChecking(false);
    setStarring(false);
    return () => { attemptRef.current = null; };
  }, [open, domain]);

  // Auto-detect Star saat user balik dari popup/tab GitHub (focus event + polling ringan tiap 3 detik)
  useEffect(() => {
    if (!open || !connected || starred || !waitingStar) return;
    const onFocus = () => { verifyAndClaim(true); };
    window.addEventListener('focus', onFocus);
    const iv = window.setInterval(() => { verifyAndClaim(true); }, 3000);
    const stop = window.setTimeout(() => { window.clearInterval(iv); }, 90000);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(iv);
      window.clearTimeout(stop);
    };
  }, [open, connected, starred, waitingStar, verifyAndClaim]);

  async function oneClickStar(e) {
    e.preventDefault();
    const attempt = attemptRef.current;
    if (starring || !attempt) return;
    setErrMsg('');
    setStarring(true);
    try {
      const r = await fetch('/api/openindo/github/star', {
        method: 'POST',
        credentials: 'include',
      });
      const d = await r.json().catch(() => ({}));
      if (attempt !== attemptRef.current) return;
      if (r.ok && d?.ok && d?.starred) {
        if (onStatusChange) onStatusChange({ connected: true, login: d.login || githubStatus?.login, starred: true });
        attemptRef.current = null;
        setWaitingStar(false);
        onProceed();
        return;
      }
      // Fallback jika token OAuth lama belum punya scope public_repo: buka popup GitHub + auto-detect
      openGitHubStarPopup(e);
    } catch {
      if (attempt === attemptRef.current) openGitHubStarPopup(e);
    } finally {
      if (attempt === attemptRef.current) setStarring(false);
    }
  }

  function openGitHubStarPopup(e) {
    e.preventDefault();
    setErrMsg('');
    setWaitingStar(true);
    const w = 980;
    const h = 700;
    const left = Math.max(0, Math.round((window.screen.width - w) / 2));
    const top = Math.max(0, Math.round((window.screen.height - h) / 2));
    const pop = window.open(
      OPENINDO_REPO_URL,
      'openindo_github_star',
      `width=${w},height=${h},left=${left},top=${top},noopener=no`
    );
    if (!pop) {
      window.open(OPENINDO_REPO_URL, '_blank', 'noopener,noreferrer');
    }
  }

  function close() {
    attemptRef.current = null;
    onClose();
  }

  if (!open) return null;

  return (
    <div className="gh-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="gh-star-modal-title" onClick={close}>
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
            <button type="button" className="gh-modal-close" onClick={close} aria-label="Tutup">×</button>
          </div>
        </div>

        {/* 3-Step Visual Progress (nol bingung) */}
        <div className="gh-steps" aria-label={t('Tahap klaim', 'Claim steps')}>
          <span className={`gh-step${connected ? ' is-done' : ' is-now'}`}>
            {connected ? '✓' : '•'} {t('Login GitHub', 'GitHub Login')}
          </span>
          <span className="gh-step-sep">→</span>
          <span className={`gh-step${starred ? ' is-done' : connected ? ' is-now' : ''}`}>
            {starred ? '✓' : '•'} {t('Klik ⭐ Star', 'Click ⭐ Star')}
          </span>
          <span className="gh-step-sep">→</span>
          <span className={`gh-step${starred ? ' is-now' : ''}`}>
            • {t('Langsung Aktif', 'Instant Claim')}
          </span>
        </div>

        <h3 id="gh-star-modal-title" className="gh-modal-title">
          {!connected
            ? t('Login GitHub untuk klaim', 'Sign in with GitHub to claim')
            : t('Tinggal 1 klik ⭐ Star untuk klaim', 'One click ⭐ Star to claim')}{' '}
          <span className="gh-modal-dom mono">{domain}</span>
        </h3>

        <p className="gh-modal-desc">
          {!user
            ? t(
                'Setelah masuk, periksa kembali nama domain dan setujui kebijakan untuk melanjutkan klaim.',
                'After signing in, review your domain and accept the policy to continue your claim.'
              )
            : !connected
              ? t(
                  'Sambungkan akun GitHub kamu, lalu tinjau dan konfirmasi klaim saat kembali.',
                  'Connect your GitHub account, then review and confirm your claim when you return.'
                )
              : waitingStar
                ? t(
                    `Klik tombol ⭐ Star di jendela GitHub yang baru terbuka. Halaman ini otomatis mendeteksi Star dari @${githubStatus.login} dan langsung mengklaim ${domain}!`,
                    `Click the ⭐ Star button in the GitHub window. This page automatically detects @${githubStatus.login}'s star and claims ${domain} immediately!`
                  )
                : t(
                    `Akun @${githubStatus.login} sudah siap. Klik tombol di bawah untuk membuka GitHub lalu tekan ⭐ Star, setelah itu domain langsung otomatis diklaim.`,
                    `Account @${githubStatus.login} is ready. Click below to open GitHub and hit ⭐ Star, then we will auto-claim your domain right away.`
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
              <button
                type="button"
                className="btn btn-primary gh-modal-btn"
                disabled={starring || checking}
                onClick={oneClickStar}
              >
                <IkonGithub size={16} />
                <span>
                  {starring
                    ? t('Memberi ⭐ Star di GitHub...', 'Starring repo on GitHub...')
                    : waitingStar
                      ? t('Menunggu ⭐ Star... (Coba 1-Klik lagi)', 'Waiting for ⭐ Star... (Try 1-Click again)')
                      : t('⭐ 1-Klik Star openindo/openindo.com', '⭐ 1-Click Star openindo/openindo.com')}
                </span>
              </button>

              <button
                type="button"
                className="btn btn-outline gh-modal-btn"
                disabled={checking || starring}
                onClick={() => verifyAndClaim(false)}
              >
                {checking
                  ? t('Memeriksa ⭐ Star ke GitHub...', 'Checking ⭐ Star on GitHub...')
                  : t('Sudah klik Star? Cek & Klaim Sekarang', 'Already starred? Check & Claim Now')}
              </button>
            </>
          )}
        </div>

        <p className="gh-modal-note">
          {connected
            ? t(`Terhubung sebagai @${githubStatus.login} · Deteksi Star otomatis aktif.`, `Connected as @${githubStatus.login} · Auto star detection active.`)
            : t('OAuth GitHub dipakai untuk verifikasi akun & tombol 1-klik ⭐ Star repo OpenIndo.', 'GitHub OAuth is used to verify your account & power 1-click ⭐ Star on OpenIndo.')}
        </p>
      </div>
    </div>
  );
}
