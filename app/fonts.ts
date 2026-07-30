import localFont from "next/font/local";
import {
  Amiri,
  Amiri_Quran,
  Scheherazade_New,
  Noto_Naskh_Arabic,
} from "next/font/google";

// Official KFGQPC Uthmanic Hafs (Madinah Mushaf script) — the default Quran font.
export const uthmanicHafs = localFont({
  src: "./fonts/UthmanicHafs1Ver18.ttf",
  variable: "--font-uthmanic-hafs",
  display: "swap",
});

export const amiriQuran = Amiri_Quran({
  weight: "400",
  subsets: ["arabic"],
  variable: "--font-amiri-quran",
  display: "swap",
});

export const amiri = Amiri({
  weight: ["400", "700"],
  subsets: ["arabic"],
  variable: "--font-amiri",
  display: "swap",
});

export const scheherazadeNew = Scheherazade_New({
  weight: ["400", "700"],
  subsets: ["arabic"],
  variable: "--font-scheherazade-new",
  display: "swap",
});

export const notoNaskhArabic = Noto_Naskh_Arabic({
  weight: ["400", "700"],
  subsets: ["arabic"],
  variable: "--font-noto-naskh-arabic",
  display: "swap",
});

// Options shown in the Quran font selector. `value` is the CSS variable
// each font loader above generates, so selecting an option sets
// fontFamily directly to that variable.
export const arabicFonts = [
  { label: "Uthmanic Hafs (2013)", value: "var(--font-uthmanic-hafs)" },
  { label: "Amiri Quran", value: "var(--font-amiri-quran)" },
  { label: "Amiri", value: "var(--font-amiri)" },
  { label: "Scheherazade New", value: "var(--font-scheherazade-new)" },
  { label: "Noto Naskh Arabic", value: "var(--font-noto-naskh-arabic)" },
];
