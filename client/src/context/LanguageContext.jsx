import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { makeT, LANGUAGES } from "../i18n";

const LangCtx = createContext(null);
export const useLang = () => useContext(LangCtx);

const KEY = "gds_lang";
const CODES = LANGUAGES.map((l) => l.code);

function resolveInitial() {
  if (typeof window === "undefined") return "en";
  const saved = localStorage.getItem(KEY);
  if (CODES.includes(saved)) return saved;
  // Default hamesha English — client ki requirement
  return "en";
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(resolveInitial);

  useEffect(() => {
    localStorage.setItem(KEY, lang);
    const root = document.documentElement;
    root.setAttribute("lang", lang);
    // Hindi mein Devanagari ke liye thoda zyada line-height behtar padhta hai
    root.classList.toggle("lang-hi", lang === "hi");
  }, [lang]);

  const setLang = useCallback((code) => {
    if (CODES.includes(code)) setLangState(code);
  }, []);

  const toggle = useCallback(() => {
    setLangState((l) => (l === "en" ? "hi" : "en"));
  }, []);

  const t = useMemo(() => makeT(lang), [lang]);

  const value = useMemo(
    () => ({ lang, setLang, toggle, t, isHindi: lang === "hi", languages: LANGUAGES }),
    [lang, setLang, toggle, t]
  );

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}
