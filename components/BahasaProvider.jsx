'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const BahasaContext = createContext({
  lang: 'id',
  isEn: false,
  setLang: () => {},
  t: (idText) => idText,
});

function readInitialLang() {
  if (typeof window === 'undefined') return 'id';
  try {
    if (window.location.pathname === '/en' || window.location.pathname.startsWith('/en/')) return 'en';
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'en' || q === 'id') return q;
    const m = document.cookie.match(/(?:^|; )oi_lang=(id|en)/);
    if (m) return m[1];
    const ls = localStorage.getItem('oi-lang');
    if (ls === 'en' || ls === 'id') return ls;
    const ds = document.documentElement.dataset.lang;
    if (ds === 'en' || ds === 'id') return ds;
  } catch {}
  return 'id';
}

function persistLang(next) {
  try {
    document.documentElement.lang = next;
    document.documentElement.dataset.lang = next;
    const domain = location.hostname.endsWith('openindo.com') ? ';domain=.openindo.com' : '';
    const secure = location.protocol === 'https:' ? ';secure' : '';
    document.cookie = `oi_lang=${next};path=/;max-age=31536000;samesite=lax${domain}${secure}`;
    localStorage.setItem('oi-lang', next);
  } catch {}
}

export function BahasaProvider({ children, forcedLang }) {
  const [lang, setLangState] = useState(forcedLang || 'id');

  useEffect(() => {
    if (forcedLang === 'en' || forcedLang === 'id') {
      setLangState(forcedLang);
      persistLang(forcedLang);
      return;
    }
    const initial = readInitialLang();
    setLangState(initial);
    persistLang(initial);
  }, [forcedLang]);

  const setLang = useCallback((next) => {
    const clean = next === 'en' ? 'en' : 'id';
    setLangState(clean);
    persistLang(clean);
    try {
      if (clean === 'id' && (window.location.pathname === '/en' || window.location.pathname === '/en/')) {
        window.history.replaceState(null, '', '/');
      }
    } catch {}
  }, []);

  const value = useMemo(
    () => ({
      lang,
      isEn: lang === 'en',
      setLang,
      t: (idText, enText) => (lang === 'en' && enText !== undefined ? enText : idText),
    }),
    [lang, setLang]
  );

  return <BahasaContext.Provider value={value}>{children}</BahasaContext.Provider>;
}

export function useBahasa() {
  return useContext(BahasaContext);
}

export function TombolBahasa() {
  const { lang, setLang } = useBahasa();
  return (
    <div className="lang-switch" role="group" aria-label={lang === 'en' ? 'Language' : 'Bahasa'}>
      <button
        type="button"
        className={`lang-btn${lang === 'id' ? ' is-active' : ''}`}
        aria-pressed={lang === 'id'}
        onClick={() => setLang('id')}
      >
        ID
      </button>
      <button
        type="button"
        className={`lang-btn${lang === 'en' ? ' is-active' : ''}`}
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
      >
        EN
      </button>
    </div>
  );
}
