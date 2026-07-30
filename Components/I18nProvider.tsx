"use client";

import { createContext, useContext } from "react";
import { dir as getDir, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

type I18nContextValue = {
  locale: Locale;
  dir: "rtl" | "ltr";
  /**
   * Translates a dot-notated key (e.g. "nav.quran") and interpolates
   * `{placeholder}` tokens with the given values.
   */
  t: (key: string, vars?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function resolve(dictionary: Dictionary, path: string): string | undefined {
  let node: unknown = dictionary;
  for (const part of path.split(".")) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

export function I18nProvider({
  locale,
  dictionary,
  children,
}: {
  locale: Locale;
  dictionary: Dictionary;
  children: React.ReactNode;
}) {
  const t: I18nContextValue["t"] = (key, vars) => {
    let value = resolve(dictionary, key) ?? key;
    if (vars) {
      for (const [name, replacement] of Object.entries(vars)) {
        value = value.replaceAll(`{${name}}`, String(replacement));
      }
    }
    return value;
  };

  return (
    <I18nContext.Provider value={{ locale, dir: getDir(locale), t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
