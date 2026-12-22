import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { isLang, LANG_COOKIE, MESSAGES, type Lang, type Messages } from "./messages";

const STORAGE_KEY = "peniche-lang";

interface I18n {
  lang: Lang;
  t: Messages;
  setLang: (lang: Lang) => void;
}

// The default lets screens outside the provider (error and not-found pages) still render.
const I18nContext = createContext<I18n>({ lang: "pt", t: MESSAGES.pt, setLang: () => {} });

export function I18nProvider({ initial, children }: { initial: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);

  // A language picked by hand wins over the one the server detected from the device.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (isLang(stored)) setLangState(stored);
    } catch {
      // Storage blocked: keep the detected language.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = MESSAGES[lang].htmlLang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage blocked: the cookie below still remembers the choice.
    }
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; SameSite=None; Secure`;
  }, []);

  const value = useMemo(() => ({ lang, t: MESSAGES[lang], setLang }), [lang, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}
