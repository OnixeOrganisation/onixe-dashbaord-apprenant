"use client";

import * as React from "react";

export type AppLanguage = "fr" | "en";

interface I18nContextType {
  locale: AppLanguage;
  setLocale: (lang: AppLanguage) => void;
}

const I18nContext = React.createContext<I18nContextType | null>(null);

function getInitialLocale(): AppLanguage {
  if (typeof window === "undefined") return "fr";
  const stored = localStorage.getItem("onixe_lang") as AppLanguage | null;
  if (stored === "fr" || stored === "en") return stored;

  const match = document.cookie.match(/app_lang=(fr|en)/);
  if (match) return match[1] as AppLanguage;

  return "fr";
}

export function I18nProvider({ children }: { readonly children: React.ReactNode }) {
  const [locale, setLocaleState] = React.useState<AppLanguage>("fr");

  React.useEffect(() => {
    const init = getInitialLocale();
    setLocaleState(init);
    document.documentElement.setAttribute("lang", init);
  }, []);

  const setLocale = React.useCallback((lang: AppLanguage) => {
    setLocaleState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("onixe_lang", lang);
      // biome-ignore lint/suspicious/noDocumentCookie: SSR cookie synchronization
      document.cookie = `app_lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.setAttribute("lang", lang);
      window.dispatchEvent(new Event("languagechange"));
    }
  }, []);

  const value = React.useMemo(() => ({ locale, setLocale }), [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation(): I18nContextType {
  const ctx = React.useContext(I18nContext);
  if (!ctx) {
    throw new Error("useTranslation must be used within an I18nProvider");
  }
  return ctx;
}
