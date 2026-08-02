import localFont from "next/font/local";
import { Amiri_Quran, Amiri, Noto_Naskh_Arabic } from "next/font/google";

// KFGQPC Uthmanic Script HAFS — the official King Fahd Complex Madinah
// Mushaf font (Regular release).
export const kfgqpcHafs = localFont({
  src: "./fonts/KFGQPC Uthmanic Script HAFS Regular.otf",
  variable: "--font-kfgqpc-hafs",
  display: "swap",
});

// Amiri Quran — purpose-built for Quranic text, correctly renders the full
// Uthmani diacritic/mark set without the dotted-circle fallback the previous
// local Uthmanic Hafs font produced for some combining sequences.
export const uthmanicHafs = Amiri_Quran({
  weight: "400",
  subsets: ["arabic"],
  variable: "--font-uthmanic-hafs",
  display: "swap",
});

export const amiri = Amiri({
  weight: "400",
  subsets: ["arabic"],
  variable: "--font-amiri",
  display: "swap",
});

export const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-noto-naskh-arabic",
  display: "swap",
});

// Options shown in the Quran font selector. `value` is the CSS variable
// each font loader above generates, so selecting an option sets
// fontFamily directly to that variable.
export const arabicFonts = [
  { label: "KFGQPC Uthmanic Script HAFS", value: "var(--font-kfgqpc-hafs)" },
  { label: "Amiri Quran", value: "var(--font-uthmanic-hafs)" },
  { label: "Amiri", value: "var(--font-amiri)" },
  { label: "Noto Naskh Arabic", value: "var(--font-noto-naskh-arabic)" },
];
