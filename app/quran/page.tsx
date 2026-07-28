"use client";

import { useEffect, useState } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat1,
  MessageCircle,
  Bookmark,
  Copy,
  Share2,
  X,
} from "lucide-react";

const verses = [
  { number: 1, marker: "١", text: "الٓمٓ" },
  {
    number: 2,
    marker: "٢",
    text: "ذَٰلِكَ ٱلْكِتَـٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى لِّلْمُتَّقِينَ",
  },
  {
    number: 3,
    marker: "٣",
    text: "ٱلَّذِينَ يُؤْمِنُونَ بِٱلْغَيْبِ وَيُقِيمُونَ ٱلصَّلَوٰةَ وَمِمَّا رَزَقْنَـٰهُمْ يُنفِقُونَ",
  },
  {
    number: 4,
    marker: "٤",
    text: "وَٱلَّذِينَ يُؤْمِنُونَ بِمَآ أُنزِلَ إِلَيْكَ وَمَآ أُنزِلَ مِن قَبْلِكَ وَبِٱلْـَٔاخِرَةِ هُمْ يُوقِنُونَ",
  },
  {
    number: 5,
    marker: "٥",
    text: "أُو۟لَـٰٓئِكَ عَلَىٰ هُدًى مِّن رَّبِّهِمْ ۖ وَأُو۟لَـٰٓئِكَ هُمُ ٱلْمُفْلِحُونَ",
  },
  {
    number: 6,
    marker: "٦",
    text: "إِنَّ ٱلَّذِينَ كَفَرُوا۟ سَوَآءٌ عَلَيْهِمْ ءَأَنذَرْتَهُمْ أَمْ لَمْ تُنذِرْهُمْ لَا يُؤْمِنُونَ",
  },
  {
    number: 7,
    marker: "٧",
    text: "خَتَمَ ٱللَّهُ عَلَىٰ قُلُوبِهِمْ وَعَلَىٰ سَمْعِهِمْ ۖ وَعَلَىٰٓ أَبْصَـٰرِهِمْ غِشَـٰوَةٌ ۖ وَلَهُمْ عَذَابٌ عَظِيمٌ",
  },
];

const totalVerses = 286;

const arabicFonts = [
  "Amiri Quran",
  "Amiri",
  "Scheherazade New",
  "Noto Naskh Arabic",
];

const tafsirSources = [
  { key: "sadi", label: "Al-Sa'di" },
  { key: "kathir", label: "Ibn Kathir" },
  { key: "muyassar", label: "Al-Muyassar" },
];

export default function QuranPage() {
  const [readingMode, setReadingMode] = useState<"mushaf" | "verse">("mushaf");
  const [fontSize, setFontSize] = useState(35);
  const [arabicFont, setArabicFont] = useState(arabicFonts[0]);
  const [bookmarked, setBookmarked] = useState<number[]>([]);

  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);

  const [tafsirOpen, setTafsirOpen] = useState(false);
  const [tafsirVerseIndex, setTafsirVerseIndex] = useState(0);
  const [tafsirTab, setTafsirTab] = useState("sadi");

  const [isPlaying, setIsPlaying] = useState(false);
  const [playingIndex, setPlayingIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [repeat, setRepeat] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 1));
    }, 200);
    return () => clearInterval(id);
  }, [isPlaying]);

  const toggleBookmark = (number: number) => {
    setBookmarked((b) =>
      b.includes(number) ? b.filter((n) => n !== number) : [...b, number],
    );
  };

  const playVerse = (index: number) => {
    setPlayingIndex(index);
    setIsPlaying(true);
    setProgress(0);
  };

  const openTafsir = (index: number) => {
    setTafsirVerseIndex(index);
    setTafsirOpen(true);
  };

  const selectVerse = (index: number) => {
    setSelectedVerse(index);
    openTafsir(index);
  };

  const activeVerse = selectedVerse;

  return (
    <div className="flex bg-[#F9F7F2] h-full">
      <div className="flex-1 flex flex-col overflow-y-auto">
        <div className="flex-1 px-6 pt-16 pb-32">
          <div className="w-full max-w-[800px] mx-auto">
            <div className="text-center">
              <h1
                dir="rtl"
                className="text-4xl font-semibold text-[#1A1A1A]"
                style={{ fontFamily: arabicFont }}
              >
                سورة البقرة
              </h1>
              <p className="mt-2 font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] tracking-wide">
                AL-BAQARAH · {totalVerses} VERSES
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 opacity-80">
              <div className="inline-flex items-center gap-1 bg-[#F0EEE7] rounded-full p-1">
                {(["mushaf", "verse"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setReadingMode(mode)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
                      readingMode === mode
                        ? "bg-white text-[#1A1A1A] font-semibold"
                        : "text-[#706F6C]"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        readingMode === mode
                          ? "bg-[#D4AF37]"
                          : "border border-[#706F6C]"
                      }`}
                    />
                    {mode === "mushaf" ? "Mushaf View" : "Verse View"}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C]">
                Font Size
                <button
                  onClick={() => setFontSize((f) => Math.max(20, f - 2))}
                  className="w-6 h-6 rounded-full border border-[#ECEAE4] flex items-center justify-center hover:bg-[#F0EEE7]"
                >
                  -
                </button>
                <button
                  onClick={() => setFontSize((f) => Math.min(48, f + 2))}
                  className="w-6 h-6 rounded-full border border-[#ECEAE4] flex items-center justify-center hover:bg-[#F0EEE7]"
                >
                  +
                </button>
              </div>

              <select
                value={arabicFont}
                onChange={(e) => setArabicFont(e.target.value)}
                className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] bg-transparent border border-[#ECEAE4] rounded-full px-3 py-1.5 outline-none"
              >
                {arabicFonts.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </div>

            {readingMode === "mushaf" ? (
              <p
                dir="rtl"
                className="mt-20 mb-10 text-right text-[#1A1A1A]"
                style={{
                  fontFamily: arabicFont,
                  fontSize,
                  lineHeight: 2.4,
                  letterSpacing: "0.01em",
                }}
              >
                {verses.map((verse, index) => (
                  <span
                    key={verse.number}
                    onClick={() => selectVerse(index)}
                    className={`cursor-pointer rounded-lg transition-colors [-webkit-box-decoration-break:clone] [box-decoration-break:clone] ${
                      selectedVerse === index ? "bg-[#D4AF37]/15" : ""
                    }`}
                  >
                    {verse.text}
                    <span className="text-[#8B6F1E] mx-1">{`﴿${verse.marker}﴾`}</span>{" "}
                  </span>
                ))}
              </p>
            ) : (
              <div className="mt-20 mb-10">
                {verses.map((verse, index) => (
                  <div
                    key={verse.number}
                    onClick={() => selectVerse(index)}
                    className={`cursor-pointer flex gap-6 py-7 px-4 -mx-4 rounded-2xl transition-colors border-b border-[#ECEAE4] last:border-b-0 ${
                      selectedVerse === index ? "bg-[#D4AF37]/10" : ""
                    }`}
                  >
                    <div
                      className="w-10 shrink-0 pt-2 text-[#8B6F1E] text-center"
                      style={{ fontFamily: arabicFont }}
                    >
                      {`﴿${verse.marker}﴾`}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p
                        dir="rtl"
                        className="text-right text-[#1A1A1A]"
                        style={{
                          fontFamily: arabicFont,
                          fontSize,
                          lineHeight: 2.4,
                          letterSpacing: "0.01em",
                        }}
                      >
                        {verse.text}
                      </p>

                      <div
                        className={`mt-3 flex items-center gap-5 transition-opacity ${
                          selectedVerse === index ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            playVerse(index);
                          }}
                          className="text-[#706F6C] hover:text-[#8B6F1E]"
                        >
                          <Play size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openTafsir(index);
                          }}
                          className="text-[#706F6C] hover:text-[#8B6F1E]"
                        >
                          <MessageCircle size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(verse.number);
                          }}
                          className={
                            bookmarked.includes(verse.number)
                              ? "text-[#8B6F1E]"
                              : "text-[#706F6C] hover:text-[#8B6F1E]"
                          }
                        >
                          <Bookmark
                            size={16}
                            className={
                              bookmarked.includes(verse.number)
                                ? "fill-current"
                                : ""
                            }
                          />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(verse.text);
                          }}
                          className="text-[#706F6C] hover:text-[#8B6F1E]"
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (navigator.share) {
                              navigator.share({ text: verse.text });
                            } else {
                              navigator.clipboard.writeText(verse.text);
                            }
                          }}
                          className="text-[#706F6C] hover:text-[#8B6F1E]"
                        >
                          <Share2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 inset-x-0 bg-white border-t border-[#ECEAE4] px-6 py-4">
          {activeVerse !== null && (
            <div className="flex items-center justify-center gap-6 pb-3 mb-3 border-b border-[#ECEAE4]">
              <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C]">
                Verse {verses[activeVerse].marker}
              </span>
              <button
                onClick={() => playVerse(activeVerse)}
                className="text-[#706F6C] hover:text-[#8B6F1E]"
              >
                <Play size={16} />
              </button>
              <button
                onClick={() => openTafsir(activeVerse)}
                className="text-[#706F6C] hover:text-[#8B6F1E]"
              >
                <MessageCircle size={16} />
              </button>
              <button
                onClick={() => toggleBookmark(verses[activeVerse].number)}
                className={
                  bookmarked.includes(verses[activeVerse].number)
                    ? "text-[#8B6F1E]"
                    : "text-[#706F6C] hover:text-[#8B6F1E]"
                }
              >
                <Bookmark
                  size={16}
                  className={
                    bookmarked.includes(verses[activeVerse].number)
                      ? "fill-current"
                      : ""
                  }
                />
              </button>
            </div>
          )}

          <div className="flex items-center gap-6">
            <div className="min-w-[160px] flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-[#D4AF37]" />
              <div className="min-w-0">
                <p className="font-['JetBrains_Mono',_monospace] text-xs text-[#1A1A1A] truncate">
                  Mishary Al-Afasy
                </p>
                <p className="font-['JetBrains_Mono',_monospace] text-[11px] text-[#706F6C] truncate">
                  Verse {verses[playingIndex].number}
                </p>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-2">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setPlayingIndex((i) => Math.max(0, i - 1))}
                  className="text-[#1A1A1A] hover:text-[#8B6F1E]"
                >
                  <SkipBack size={18} />
                </button>
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="w-10 h-10 rounded-full bg-[#1A1A1A] text-white flex items-center justify-center"
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button
                  onClick={() =>
                    setPlayingIndex((i) => Math.min(verses.length - 1, i + 1))
                  }
                  className="text-[#1A1A1A] hover:text-[#8B6F1E]"
                >
                  <SkipForward size={18} />
                </button>
              </div>

              <div className="w-full max-w-md h-1 rounded-full bg-[#ECEAE4] overflow-hidden">
                <div
                  className="h-full bg-[#D4AF37]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="min-w-[160px] flex items-center justify-end gap-4">
              <button
                onClick={() => setRepeat((r) => !r)}
                className={
                  repeat
                    ? "text-[#8B6F1E]"
                    : "text-[#706F6C] hover:text-[#8B6F1E]"
                }
              >
                <Repeat1 size={18} />
              </button>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] bg-transparent border border-[#ECEAE4] rounded-full px-2 py-1 outline-none"
              >
                <option value={1}>1x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2x</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {tafsirOpen && (
        <aside className="w-[380px] shrink-0 h-full overflow-y-auto border-l border-[#ECEAE4] bg-[#F9F7F2] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A]">
              Tafsir · Verse {verses[tafsirVerseIndex].number}
            </h2>
            <button
              onClick={() => setTafsirOpen(false)}
              className="text-[#706F6C] hover:text-[#1A1A1A]"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex items-center gap-2 mb-6">
            {tafsirSources.map((source) => (
              <button
                key={source.key}
                onClick={() => setTafsirTab(source.key)}
                className={`px-3 py-1.5 rounded-full font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
                  tafsirTab === source.key
                    ? "bg-white text-[#1A1A1A] font-semibold border border-[#ECEAE4]"
                    : "text-[#706F6C] hover:bg-[#F0EEE7]"
                }`}
              >
                {source.label}
              </button>
            ))}
          </div>

          <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm leading-loose text-[#706F6C]">
            {tafsirSources.find((s) => s.key === tafsirTab)?.label} tafsir for
            this verse will appear here.
          </p>
        </aside>
      )}
    </div>
  );
}
