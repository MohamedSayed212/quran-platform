import localFont from "next/font/local";

// Official KFGQPC Uthmanic Hafs (Madinah Mushaf script) — the default Quran font.
export const uthmanicHafs = localFont({
  src: "./fonts/UthmanicHafs1Ver18.ttf",
  variable: "--font-uthmanic-hafs",
  display: "swap",
});

// Options shown in the Quran font selector. `value` is the CSS variable
// each font loader above generates, so selecting an option sets
// fontFamily directly to that variable.
export const arabicFonts = [
  { label: "Uthmanic Hafs (2013)", value: "var(--font-uthmanic-hafs)" },
];
