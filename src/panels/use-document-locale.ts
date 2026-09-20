import { useEffect, useState } from 'react';

import { initialLocale } from '../i18n/initial-locale';
import type { Locale } from '../i18n';
import { readStoredLocale } from '../i18n/locale-storage';

function readLangAttr(): Locale {
  const lang = document.documentElement.lang;
  if (lang === 'vi') return 'vi';
  return 'en';
}

function resolveClientLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  return initialLocale({
    pathname: window.location.pathname,
    stored: readStoredLocale(),
    browserLanguage: navigator.language,
  }).locale;
}

export function useDocumentLocale(): Locale {
  const [locale, setLocale] = useState<Locale>(resolveClientLocale);

  useEffect(() => {
    document.documentElement.lang = resolveClientLocale();
    const observer = new MutationObserver(() => {
      setLocale(readLangAttr());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang'],
    });
    return () => observer.disconnect();
  }, []);

  return locale;
}