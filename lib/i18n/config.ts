export const locales = ["ar", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

export const dir = (locale: Locale): "rtl" | "ltr" =>
  locale === "ar" ? "rtl" : "ltr";

/** Human-readable name of each locale, shown in the language switcher. */
export const localeNames: Record<Locale, string> = {
  ar: "العربية",
  en: "English",
};
