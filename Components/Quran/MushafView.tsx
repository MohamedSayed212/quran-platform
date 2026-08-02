import VersePopover from "@/Components/Quran/VersePopover";
import { BASMALA, stripBasmala } from "@/lib/basmala";
import type { PageAyah } from "@/types/quran";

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

const QURAN_MARKS_REGEX =
 /[\u06D6-\u06ED\u06DF\u06E0\u06E1\u06E2\u06E3\u06E4\u06E5\u06E6\u06E7\u06E8\u06E9\u06EA\u06EB\u06EC\u06ED]/g;

function cleanAyahText(text: string): string {
 return text
  .replace(QURAN_MARKS_REGEX, "")
  .replace(/\s+/g, " ")
  .trim();
}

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
  <div
   dir="rtl"
   lang="ar"
   className="mt-17 mb-10 mx-auto max-w-[700px] text-right text-[var(--quran-text)]"
   style={{
    fontFamily: arabicFont,
    fontSize,
    lineHeight: 2.4,
   }}
  >
   {pageAyahs.map((ayah, index) => {
    const showSurahHeading =
     index > 0 && ayah.numberInSurah === 1;

    const showBasmala =
     ayah.numberInSurah === 1 &&
     ayah.surahNumber !== 9;

    const textWithoutBasmala = showBasmala
     ? stripBasmala(ayah.text)
     : ayah.text;

    const displayText =
     cleanAyahText(textWithoutBasmala);

    const ayahNumber =
     ayah.numberInSurah.toLocaleString("ar-EG");

    const basmalaVisible =
     showBasmala &&
     textWithoutBasmala !== ayah.text;

    return (
     <span key={ayah.number}>
      {showSurahHeading && (
       <span className="block my-8 text-center">
        <span
         className="inline-block text-4xl font-semibold text-[var(--quran-text)]"
         style={{
          fontFamily: arabicFont,
         }}
        >
         {ayah.surahName}
        </span>
       </span>
      )}

      {basmalaVisible && (
       <span
        className="block my-8 text-center text-4xl text-[var(--quran-text)]"
        style={{
         fontFamily: arabicFont,
        }}
       >
        {BASMALA}
       </span>
      )}

      <span
       onClick={() => onSelectVerse(index)}
       className={
        selectedVerse === index
         ? "relative cursor-pointer rounded-lg bg-[var(--verse-highlight)]"
         : "relative cursor-pointer rounded-lg"
       }
       style={{
        WebkitBoxDecorationBreak: "clone",
        boxDecorationBreak: "clone",
       }}
      >
       {displayText}

       <span
        className="inline-flex items-center justify-center align-middle mx-1"
        style={{
         width: "1.55em",
         height: "1.55em",
         fontSize: "0.55em",
         lineHeight: 1,
         fontFamily: "Arial, sans-serif",
         color: "var(--accent)",
         border: "1px solid var(--accent)",
         borderRadius: "9999px",
         verticalAlign: "middle",
         flexShrink: 0,
        }}
       >
        {ayahNumber}
       </span>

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
  </div>
 );
}
