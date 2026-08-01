import { Ayah } from "@/lib/quran";

// an ayah with its surah info attached, so a Mushaf page (which can span
// more than one surah) still knows which surah each of its ayahs belongs to
export type PageAyah = Ayah & {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
};
