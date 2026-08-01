import type { PageAyah } from "@/types/quran";
import VersePopover from "@/Components/Quran/VersePopover";
import { BASMALA, stripBasmala } from "@/lib/basmala";

type MushafViewProps = {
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

export default function MushafView({
  pageAyahs,
  selectedVerse,
  popoverIndex,
  arabicFont,
  fontSize,
  onSelectVerse,
  onListen,
  onTafsir,
  onClosePopover,
}: MushafViewProps) {
  return (
    <p
      dir="rtl"
      lang="ar"
      className="mt-17 mb-10 mx-auto max-w-[700px] text-[var(--quran-text)]"
      style={{
        fontFamily: arabicFont,
        fontSize,
        lineHeight: 2.4,
        textAlign: "justify",
        textAlignLast: "right",
      }}
    >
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
          <span key={ayah.number}>
            {showSurahHeading && (
              <div className="flex justify-center my-6">
                <span
                  className="block my-6  text-center text-4xl font-semibold text-[var(--quran-text)]"
                  style={{ fontFamily: arabicFont }}
                >
                  {ayah.surahName}
                </span>
              </div>
            )}
            {basmalaVisible && (
              <span
                className="block text-center my-6 text-4xl text-[var(--quran-text)]"
                style={{
                  fontFamily: arabicFont,
                  textAlign: "center",
                  textAlignLast: "center",
                }}
              >
                {BASMALA}
              </span>
            )}
            <span
              onClick={() => onSelectVerse(index)}
              className={`relative cursor-pointer rounded-lg transition-colors [-webkit-box-decoration-break:clone] [box-decoration-break:clone] ${
                selectedVerse === index ? "bg-[var(--verse-highlight)]" : ""
              }`}
            >
              {displayText}
              <span className="text-[var(--accent)] mx-1">{`${ayah.numberInSurah.toLocaleString("ar-EG")}`}</span>{" "}
              {popoverIndex === index && (
                <VersePopover
                  variant="inline"
                  onListen={() => {
                    onListen(index);
                    onClosePopover();
                  }}
                  onTafsir={() => onTafsir(index)}
                  onClose={onClosePopover}
                />
              )}
            </span>
          </span>
        );
      })}
    </p>
  );
}
