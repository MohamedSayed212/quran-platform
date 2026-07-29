"use client";

import {
  Check,
  Globe2,
  Languages,
  Moon,
  Palette,
  Settings2,
  Sun,
} from "lucide-react";
import { useAppPreferences } from "@/hooks/useAppPreferences";
import type { AppLanguage, ThemeId } from "@/lib/preferences";

type ThemeOption = {
  id: ThemeId;
  name: Record<AppLanguage, string>;
  description: Record<AppLanguage, string>;
  preview: {
    canvas: string;
    card: string;
    text: string;
    muted: string;
    accent: string;
  };
};

const lightThemes: ThemeOption[] = [
  {
    id: "light",
    name: {
      en: "Normal Light",
      ar: "الفاتح العادي",
    },
    description: {
      en: "Clean warm-white surfaces with crisp dark text.",
      ar: "أسطح بيضاء دافئة مع نص داكن وواضح.",
    },
    preview: {
      canvas: "#f9f7f2",
      card: "#ffffff",
      text: "#1a1a1a",
      muted: "#e4e0d6",
      accent: "#d4af37",
    },
  },
  {
    id: "gruvbox-light",
    name: {
      en: "Gruvbox Light",
      ar: "جروف بوكس الفاتح",
    },
    description: {
      en: "A parchment-like palette with earthy contrast.",
      ar: "ألوان تشبه الورق مع تباين ترابي مريح.",
    },
    preview: {
      canvas: "#fbf1c7",
      card: "#f5e9c6",
      text: "#3c3836",
      muted: "#d5c4a1",
      accent: "#d79921",
    },
  },
];

const darkThemes: ThemeOption[] = [
  {
    id: "oled-white",
    name: {
      en: "OLED · White",
      ar: "أوليد · أبيض",
    },
    description: {
      en: "True black surfaces with high-clarity white text.",
      ar: "أسود حقيقي مع نص أبيض عالي الوضوح.",
    },
    preview: {
      canvas: "#000000",
      card: "#090909",
      text: "#f7f7f5",
      muted: "#292929",
      accent: "#d4af37",
    },
  },
  {
    id: "oled-gold",
    name: {
      en: "OLED · Gold",
      ar: "أوليد · ذهبي",
    },
    description: {
      en: "True black with warm golden reading text.",
      ar: "أسود حقيقي مع نص قراءة ذهبي ودافئ.",
    },
    preview: {
      canvas: "#000000",
      card: "#090806",
      text: "#f0d58c",
      muted: "#352c13",
      accent: "#ffc928",
    },
  },
  {
    id: "grey-dark",
    name: {
      en: "Grey Dark",
      ar: "الرمادي الداكن",
    },
    description: {
      en: "Neutral charcoal layers with softer contrast.",
      ar: "طبقات فحمية محايدة بتباين أكثر هدوءاً.",
    },
    preview: {
      canvas: "#171717",
      card: "#212121",
      text: "#eeeeec",
      muted: "#414141",
      accent: "#d7b75d",
    },
  },
  {
    id: "gruvbox-dark",
    name: {
      en: "Gruvbox Dark",
      ar: "جروف بوكس الداكن",
    },
    description: {
      en: "The current earthy dark theme with warm Quran text.",
      ar: "السمة الداكنة الحالية بألوان ترابية ونص دافئ.",
    },
    preview: {
      canvas: "#1d2021",
      card: "#282828",
      text: "#ebdbb2",
      muted: "#504945",
      accent: "#fabd2f",
    },
  },
];

const copy = {
  en: {
    eyebrow: "Personal space",
    title: "Settings",
    subtitle:
      "Choose how the Quran platform reads, feels, and responds to you.",
    saved: "Saved on this device",
    language: "Language",
    languageDescription:
      "Choose your preferred app language. The selection is applied immediately.",
    english: "English",
    englishDescription: "Use the app in English.",
    arabic: "Arabic",
    arabicDescription: "استخدم التطبيق باللغة العربية.",
    appearance: "Appearance",
    appearanceDescription:
      "Every preset updates the full interface while preserving the app’s gold accents.",
    lightMode: "Light mode",
    lightModeDescription: "Bright surfaces for daylight reading",
    darkMode: "Dark mode",
    darkModeDescription: "Low-light and OLED-friendly palettes",
    selected: "Selected",
    quickToggle:
      "The moon and sun button in the top bar switches between your last selected light and dark presets.",
  },
  ar: {
    eyebrow: "مساحتك الخاصة",
    title: "الإعدادات",
    subtitle: "اختر لغة المنصة ومظهرها بالطريقة الأنسب لقراءتك.",
    saved: "محفوظ على هذا الجهاز",
    language: "اللغة",
    languageDescription: "اختر لغة التطبيق المفضلة وسيتم تطبيقها مباشرة.",
    english: "الإنجليزية",
    englishDescription: "استخدم التطبيق باللغة الإنجليزية.",
    arabic: "العربية",
    arabicDescription: "استخدم التطبيق باللغة العربية.",
    appearance: "المظهر",
    appearanceDescription:
      "تُطبّق كل سمة على الواجهة كاملة مع الحفاظ على اللمسات الذهبية.",
    lightMode: "الوضع الفاتح",
    lightModeDescription: "أسطح مضيئة للقراءة أثناء النهار",
    darkMode: "الوضع الداكن",
    darkModeDescription: "ألوان مناسبة للإضاءة المنخفضة وشاشات أوليد",
    selected: "محدد",
    quickToggle:
      "زر الشمس والقمر في الشريط العلوي ينتقل بين آخر سمة فاتحة وداكنة اخترتها.",
  },
} satisfies Record<AppLanguage, Record<string, string>>;

function ThemeCard({
  option,
  language,
  isSelected,
  selectedLabel,
  onSelect,
}: {
  option: ThemeOption;
  language: AppLanguage;
  isSelected: boolean;
  selectedLabel: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      data-theme-option={option.id}
      onClick={onSelect}
      aria-pressed={isSelected}
      className={`group relative overflow-hidden rounded-2xl border p-3 text-start transition-[border-color,transform,box-shadow] active:scale-[0.99] ${
        isSelected
          ? "border-[var(--gold-muted)] bg-[var(--gold-soft)] shadow-[0_14px_40px_var(--gold-glow)]"
          : "border-[var(--border-subtle)] bg-[var(--surface-card)] hover:-translate-y-0.5 hover:border-[var(--gold-muted)]"
      }`}
    >
      {isSelected && (
        <span className="absolute end-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--gold)] text-[var(--accent-foreground)]">
          <Check size={13} strokeWidth={2.5} />
        </span>
      )}

      <span
        aria-hidden="true"
        className="block overflow-hidden rounded-xl border border-black/10 p-3 shadow-inner"
        style={{ backgroundColor: option.preview.canvas }}
      >
        <span
          className="block rounded-lg border border-black/10 p-3"
          style={{ backgroundColor: option.preview.card }}
        >
          <span className="flex items-center gap-2">
            <span
              className="h-5 w-5 rounded-md"
              style={{ backgroundColor: option.preview.accent }}
            />
            <span className="flex-1">
              <span
                className="block h-1.5 w-3/4 rounded-full"
                style={{ backgroundColor: option.preview.text }}
              />
              <span
                className="mt-1.5 block h-1 w-1/2 rounded-full"
                style={{ backgroundColor: option.preview.muted }}
              />
            </span>
          </span>
        </span>
      </span>

      <span className="mt-3 flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[var(--text-primary)]">
            {option.name[language]}
          </span>
          <span className="mt-1 block text-xs leading-relaxed text-[var(--text-secondary)]">
            {option.description[language]}
          </span>
        </span>
        {isSelected && (
          <span className="shrink-0 rounded-full bg-[var(--surface-card)] px-2 py-1 font-['JetBrains_Mono',_monospace] text-[8px] uppercase tracking-[0.1em] text-[var(--gold-strong)]">
            {selectedLabel}
          </span>
        )}
      </span>
    </button>
  );
}

export default function SettingsPage() {
  const { theme, language, selectTheme, selectLanguage } =
    useAppPreferences();
  const text = copy[language];

  return (
    <main
      dir={language === "ar" ? "rtl" : "ltr"}
      className="min-h-full bg-[var(--surface-canvas)] px-5 py-10 sm:px-8 lg:px-12 lg:py-14"
    >
      <div className="mx-auto w-full max-w-6xl">
        <header className="flex flex-col gap-5 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--gold-muted)] bg-[var(--gold-soft)] text-[var(--gold-strong)]">
              <Settings2 size={21} />
            </span>
            <div>
              <p className="font-['JetBrains_Mono',_monospace] text-[10px] uppercase tracking-[0.18em] text-[var(--gold-strong)]">
                {text.eyebrow}
              </p>
              <h1 className="mt-1 font-['Plus_Jakarta_Sans',_sans-serif] text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                {text.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                {text.subtitle}
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--search-topic)]" />
            {text.saved}
          </span>
        </header>

        <section className="mt-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--gold-strong)]">
              <Languages size={17} />
            </span>
            <div>
              <h2 className="font-['Plus_Jakarta_Sans',_sans-serif] text-lg font-semibold text-[var(--text-primary)]">
                {text.language}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {text.languageDescription}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              data-language-option="en"
              onClick={() => selectLanguage("en")}
              aria-pressed={language === "en"}
              className={`relative flex items-center gap-4 rounded-2xl border p-4 text-start transition-[border-color,background-color,transform] active:scale-[0.99] ${
                language === "en"
                  ? "border-[var(--gold-muted)] bg-[var(--gold-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--surface-canvas)] hover:border-[var(--gold-muted)]"
              }`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--gold-strong)]">
                <Globe2 size={19} />
              </span>
              <span className="min-w-0">
                <span className="block font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[var(--text-primary)]">
                  {text.english}
                </span>
                <span className="mt-1 block text-xs text-[var(--text-secondary)]">
                  {text.englishDescription}
                </span>
              </span>
              {language === "en" && (
                <span className="absolute end-3 top-3 text-[var(--gold-strong)]">
                  <Check size={15} />
                </span>
              )}
            </button>

            <button
              type="button"
              data-language-option="ar"
              onClick={() => selectLanguage("ar")}
              aria-pressed={language === "ar"}
              className={`relative flex items-center gap-4 rounded-2xl border p-4 text-start transition-[border-color,background-color,transform] active:scale-[0.99] ${
                language === "ar"
                  ? "border-[var(--gold-muted)] bg-[var(--gold-soft)]"
                  : "border-[var(--border-subtle)] bg-[var(--surface-canvas)] hover:border-[var(--gold-muted)]"
              }`}
            >
              <span
                dir="rtl"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-xl font-semibold text-[var(--gold-strong)]"
                style={{ fontFamily: "'Amiri', serif" }}
              >
                ع
              </span>
              <span className="min-w-0">
                <span className="block font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[var(--text-primary)]">
                  {text.arabic}
                </span>
                <span
                  dir="rtl"
                  className="mt-1 block text-xs text-[var(--text-secondary)]"
                >
                  {text.arabicDescription}
                </span>
              </span>
              {language === "ar" && (
                <span className="absolute end-3 top-3 text-[var(--gold-strong)]">
                  <Check size={15} />
                </span>
              )}
            </button>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-muted)] text-[var(--gold-strong)]">
              <Palette size={17} />
            </span>
            <div>
              <h2 className="font-['Plus_Jakarta_Sans',_sans-serif] text-lg font-semibold text-[var(--text-primary)]">
                {text.appearance}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {text.appearanceDescription}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold-strong)]">
                <Sun size={15} />
              </span>
              <div>
                <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[var(--text-primary)]">
                  {text.lightMode}
                </h3>
                <p className="font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                  {text.lightModeDescription}
                </p>
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {lightThemes.map((option) => (
                <ThemeCard
                  key={option.id}
                  option={option}
                  language={language}
                  isSelected={theme === option.id}
                  selectedLabel={text.selected}
                  onSelect={() => selectTheme(option.id)}
                />
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-[var(--border-subtle)] pt-7">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--search-verse)]">
                <Moon size={15} />
              </span>
              <div>
                <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[var(--text-primary)]">
                  {text.darkMode}
                </h3>
                <p className="font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                  {text.darkModeDescription}
                </p>
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {darkThemes.map((option) => (
                <ThemeCard
                  key={option.id}
                  option={option}
                  language={language}
                  isSelected={theme === option.id}
                  selectedLabel={text.selected}
                  onSelect={() => selectTheme(option.id)}
                />
              ))}
            </div>
          </div>
        </section>

        <p className="mt-5 flex items-center justify-center gap-2 text-center font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-[0.1em] text-[var(--text-secondary)]">
          <Sun size={12} />
          {text.quickToggle}
          <Moon size={12} />
        </p>
      </div>
    </main>
  );
}
