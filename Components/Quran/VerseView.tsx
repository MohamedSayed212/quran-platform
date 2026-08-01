import type { PageAyah } from "@/types/quran";
import VersePopover from "@/Components/Quran/VersePopover";
import { BASMALA, stripBasmala } from "@/lib/basmala";

type VerseViewProps = {
  pageAyahs: PageAyah[];
  selectedVerse: number | null;
  popoverIndex: number | null;
  arabicFont: string;
  fontSize: number;
  onSelectVerse: (index: number) => void;
  onListen: (index: number) => void;
  onTafsir: (index: number) => void;
  onClosePopover: () => void;
};

export default function VerseView({
  pageAyahs,
  selectedVerse,
  popoverIndex,
  arabicFont,
  fontSize,
  onSelectVerse,
  onListen,
  onTafsir,
  onClosePopover,
}: VerseViewProps) {
  return (
    <div className="mt-20 mb-10">
      {pageAyahs.map((ayah, index) => {
        // a Mushaf page can start a new surah partway through -
        // show its name inline, like a real Mushaf does
        const showSurahHeading = index > 0 && ayah.numberInSurah === 1;
        // every surah's first ayah gets a Basmala line above it (whether the
        // surah starts at the top of the page or partway through it), except
        // surah 9 (Al-Tawbah has none) and Al-Fatiha (whose ayah 1 IS the
        // Basmala, so nothing to strip/duplicate)
        const showBasmala = ayah.numberInSurah === 1 && ayah.surahNumber !== 9;
        const displayText = showBasmala ? stripBasmala(ayah.text) : ayah.text;
        const basmalaVisible = showBasmala && displayText !== ayah.text;
        return (
          <div key={ayah.number}>
            {showSurahHeading && (
              <p
                className="mt-8 mb-2 text-center text-xl font-semibold text-[var(--accent)]"
                style={{ fontFamily: arabicFont }}
              >
                {ayah.surahName}
              </p>
            )}
            {basmalaVisible && (
              <p
                className="mt-4 mb-2 text-center text-2xl text-[var(--quran-text)]"
                style={{ fontFamily: arabicFont }}
              >
                {BASMALA}
              </p>
            )}
            <div
              onClick={() => onSelectVerse(index)}
              className={`relative cursor-pointer flex gap-6 py-7 px-4 -mx-4 rounded-2xl transition-colors border-b border-[var(--border)] last:border-b-0 ${
                selectedVerse === index ? "bg-[var(--verse-highlight)]" : ""
              }`}
            >
              <div
                className="w-10 shrink-0 pt-2 text-[var(--accent)] text-center"
                style={{ fontFamily: arabicFont, fontSize: "34px" }}
              >
                {`${ayah.numberInSurah.toLocaleString("ar-EG")}`}
              </div>

              <div className="flex-1 min-w-0">
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-right text-[var(--quran-text)]"
                  style={{
                    fontFamily: arabicFont,
                    fontSize,
                    lineHeight: 2.4,
                    letterSpacing: "0.01em",
                  }}
                >
                  {displayText}
                </p>

                {popoverIndex === index && (
                  <VersePopover
                    variant="boxed"
                    onListen={() => {
                      onListen(index);
                      onClosePopover();
                    }}
                    onTafsir={() => onTafsir(index)}
                    onClose={onClosePopover}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
