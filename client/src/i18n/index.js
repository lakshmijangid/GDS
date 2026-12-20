import en from "./en.js";
import hi from "./hi.js";

export const dictionaries = { en, hi };

export const LANGUAGES = [
  { code: "en", label: "English", short: "EN", native: "English" },
  { code: "hi", label: "हिंदी", short: "हिं", native: "हिंदी" },
];

/** "a.b.c" path se value nikaalein */
function lookup(dict, path) {
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), dict);
}

/**
 * Translator banata hai.
 * t("hero.save", { n: 38 })  ->  "38% off"
 * Key na mile to English par gir jaata hai, phir key hi laut aati hai —
 * taaki UI kabhi khaali na dikhe.
 */
export function makeT(lang) {
  const primary = dictionaries[lang] || en;
  return function t(path, vars) {
    let value = lookup(primary, path);
    if (value === undefined) value = lookup(en, path);
    if (value === undefined) {
      if (import.meta.env.DEV) console.warn(`[i18n] missing key: ${path}`);
      return path;
    }
    if (typeof value !== "string" || !vars) return value;
    return value.replace(/\{(\w+)\}/g, (m, k) =>
      vars[k] !== undefined ? String(vars[k]) : m
    );
  };
}
