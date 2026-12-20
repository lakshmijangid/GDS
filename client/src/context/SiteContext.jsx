import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { api } from "../lib/api";
import { useLang } from "./LanguageContext";
import { localizeProduct, localizeSettings, localizeReviews } from "../i18n/localize";

const SiteCtx = createContext(null);
export const useSite = () => useContext(SiteCtx);

export function SiteProvider({ children }) {
  const { lang } = useLang();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getProduct();
      setData(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Bhasha badalne par content turant switch ho jaata hai — dobara fetch ki zaroorat nahi
  const value = useMemo(() => {
    if (!data) return { loading, error, reload: load };
    return {
      ...data,
      product: localizeProduct(data.product, lang),
      settings: localizeSettings(data.settings, lang),
      reviews: localizeReviews(data.reviews, lang),
      loading,
      error,
      reload: load,
    };
  }, [data, lang, loading, error, load]);

  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>;
}
