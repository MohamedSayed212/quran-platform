"use client";
import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { Play, Pause, SkipBack, SkipForward, Repeat1, X } from "lucide-react";
import { getQuran, QuranResponse } from "@/lib/quran";
import { ReadingModeContext } from "@/Components/AppShell";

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
  // "Reading Mode" hides the sidebar (in AppShell) and this page's bottom player
  const { readingMode: focusMode, setReadingMode: setFocusMode } =
    useContext(ReadingModeContext);
  const [quran, setQuran] = useState<
    QuranResponse["data"]["surahs"] | null
  >(null);
  useEffect(() => {
    async function loadQuran() {
      const quran = await getQuran();
      setQuran(quran.data.surahs);
    }
    loadQuran();
  }, []);
  console.log(quran);
  const [readingMode, setReadingMode] = useState<"mushaf" | "verse">("mushaf");
  const [fontSize, setFontSize] = useState(35);
  const [arabicFont, setArabicFont] = useState(arabicFonts[0]);

  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  // which verse's popover (Listen / Show Tafsir) is open, if any
  const [popoverIndex, setPopoverIndex] = useState<number | null>(null);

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

  const playVerse = (index: number) => {
    setPlayingIndex(index);
    setIsPlaying(true);
    setProgress(0);
  };

  const openTafsir = (index: number) => {
    setTafsirVerseIndex(index);
    setTafsirOpen(true);
    setPopoverIndex(null); // selecting an action closes the popover
  };

  // closing the Tafsir panel should also clear the highlighted verse
  const closeTafsir = () => {
    setTafsirOpen(false);
    setSelectedVerse(null);
  };

  // clicking a verse just selects it and opens its popover (no auto Tafsir)
  const selectVerse = (index: number) => {
    setSelectedVerse(index);
    setPopoverIndex(index);
  };

  // close the popover when the user presses Escape
  useEffect(() => {
    if (popoverIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopoverIndex(null);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [popoverIndex]);

  const activeVerse = selectedVerse;

  return (
    <div className="flex bg-[var(--surface-canvas)] h-full">
      <div className="flex-1 flex flex-col overflow-y-auto">
        <div className="flex-1 px-6 pt-16 pb-32">
          <div className="w-full max-w-[800px] mx-auto">
            <div className="text-center">
              <h1
                dir="rtl"
                className="text-4xl font-semibold text-[var(--text-primary)]"
                style={{ fontFamily: arabicFont }}
              >
                سورة البقرة
              </h1>
              <p className="mt-2 font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] tracking-wide">
                AL-BAQARAH · {totalVerses} VERSES
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 opacity-80">
              <div className="inline-flex items-center gap-1 bg-[var(--surface-muted)] rounded-full p-1">
                {(["mushaf", "verse"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setReadingMode(mode)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
                      readingMode === mode
                        ? "bg-[var(--surface-card)] text-[var(--text-primary)] font-semibold"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        readingMode === mode
                          ? "bg-[var(--gold)]"
                          : "border border-[var(--text-secondary)]"
                      }`}
                    />
                    {mode === "mushaf" ? "Mushaf View" : "Verse View"}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)]">
                Font Size
                <button
                  onClick={() => setFontSize((f) => Math.max(20, f - 2))}
                  className="w-6 h-6 rounded-full border border-[var(--border-subtle)] flex items-center justify-center hover:bg-[var(--surface-hover)]"
                >
                  -
                </button>
                <button
                  onClick={() => setFontSize((f) => Math.min(48, f + 2))}
                  className="w-6 h-6 rounded-full border border-[var(--border-subtle)] flex items-center justify-center hover:bg-[var(--surface-hover)]"
                >
                  +
                </button>
              </div>

              <select
                value={arabicFont}
                onChange={(e) => setArabicFont(e.target.value)}
                className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] bg-[var(--surface-canvas)] border border-[var(--border-subtle)] rounded-full px-3 py-1.5 outline-none"
              >
                {arabicFonts.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setFocusMode(!focusMode)}
                className={`px-3 py-1.5 rounded-full border border-[var(--border-subtle)] font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
                  focusMode
                    ? "bg-[var(--strong-action)] text-[var(--strong-action-foreground)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                Reading Mode
              </button>
            </div>

            {readingMode === "mushaf" ? (
              <p
                dir="rtl"
                className="mt-20 mb-10 text-right text-[var(--text-primary)]"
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
                    className={`relative cursor-pointer rounded-lg transition-colors [-webkit-box-decoration-break:clone] [box-decoration-break:clone] ${
                      selectedVerse === index ? "bg-[var(--gold-soft)]" : ""
                    }`}
                  >
                    {verse.text}
                    <span className="text-[var(--gold-strong)] mx-1">{`﴿${verse.marker}﴾`}</span>{" "}
                    {popoverIndex === index && (
                      <>
                        {/* invisible overlay: clicking outside the popover closes it */}
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            setPopoverIndex(null);
                          }}
                          className="fixed inset-0 z-20"
                        />
                        <span className="absolute z-30 top-full left-0 mt-2 flex flex-col gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2 shadow-2xl shadow-black/25">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              playVerse(index);
                              setPopoverIndex(null);
                            }}
                            className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                          >
                            Listen
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openTafsir(index);
                            }}
                            className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                          >
                            Show Tafsir
                          </button>
                        </span>
                      </>
                    )}
                  </span>
                ))}
              </p>
            ) : (
              <div className="mt-20 mb-10">
                {verses.map((verse, index) => (
                  <div
                    key={verse.number}
                    onClick={() => selectVerse(index)}
                    className={`relative cursor-pointer flex gap-6 py-7 px-4 -mx-4 rounded-2xl transition-colors border-b border-[var(--border-subtle)] last:border-b-0 ${
                      selectedVerse === index ? "bg-[var(--gold-soft)]" : ""
                    }`}
                  >
                    <div
                      className="w-10 shrink-0 pt-2 text-[var(--gold-strong)] text-center"
                      style={{ fontFamily: arabicFont }}
                    >
                      {`﴿${verse.marker}﴾`}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p
                        dir="rtl"
                        className="text-right text-[var(--text-primary)]"
                        style={{
                          fontFamily: arabicFont,
                          fontSize,
                          lineHeight: 2.4,
                          letterSpacing: "0.01em",
                        }}
                      >
                        {verse.text}
                      </p>

                      {popoverIndex === index && (
                        <>
                          {/* invisible overlay: clicking outside the popover closes it */}
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              setPopoverIndex(null);
                            }}
                            className="fixed inset-0 z-20"
                          />
                          <div className="absolute z-30 top-4 left-4 flex flex-col gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2 shadow-2xl shadow-black/25">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                playVerse(index);
                                setPopoverIndex(null);
                              }}
                              className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                            >
                              Listen
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openTafsir(index);
                              }}
                              className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                            >
                              Show Tafsir
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div
          className={`sticky bottom-0 inset-x-0 bg-[var(--surface-card)] border-t border-[var(--border-subtle)] px-6 py-4 ${
            focusMode ? "hidden" : ""
          }`}
        >
          {activeVerse !== null && (
            <div className="flex items-center justify-center gap-3 pb-3 mb-3 border-b border-[var(--border-subtle)]">
              <button
                onClick={() => playVerse(activeVerse)}
                className="px-4 py-1.5 rounded-full border border-[var(--border-subtle)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
              >
                Listen
              </button>
              <Link
                href="/chat-assistant"
                className="px-4 py-1.5 rounded-full bg-[var(--strong-action)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--strong-action-foreground)]"
              >
                Ask Chat
              </Link>
            </div>
          )}

          <div className="flex items-center gap-6">
            <div className="min-w-[160px] flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-[var(--gold)]" />
              <div className="min-w-0">
                <p className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] truncate">
                  Mishary Al-Afasy
                </p>
                <p className="font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--text-secondary)] truncate">
                  Verse {verses[playingIndex].number}
                </p>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-2">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setPlayingIndex((i) => Math.max(0, i - 1))}
                  className="text-[var(--text-primary)] hover:text-[var(--gold-strong)]"
                >
                  <SkipBack size={18} />
                </button>
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="w-10 h-10 rounded-full bg-[var(--strong-action)] text-[var(--strong-action-foreground)] flex items-center justify-center"
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button
                  onClick={() =>
                    setPlayingIndex((i) => Math.min(verses.length - 1, i + 1))
                  }
                  className="text-[var(--text-primary)] hover:text-[var(--gold-strong)]"
                >
                  <SkipForward size={18} />
                </button>
              </div>

              <div className="w-full max-w-md h-1 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                <div
                  className="h-full bg-[var(--gold)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="min-w-[160px] flex items-center justify-end gap-4">
              <button
                onClick={() => setRepeat((r) => !r)}
                className={
                  repeat
                    ? "text-[var(--gold-strong)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--gold-strong)]"
                }
              >
                <Repeat1 size={18} />
              </button>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-full px-2 py-1 outline-none"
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
        <aside className="w-[380px] shrink-0 h-full overflow-y-auto border-l border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[var(--text-primary)]">
              Tafsir · Verse {verses[tafsirVerseIndex].number}
            </h2>
            <button
              onClick={closeTafsir}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
                    ? "bg-[var(--surface-card)] text-[var(--text-primary)] font-semibold border border-[var(--border-subtle)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                {source.label}
              </button>
            ))}
          </div>

          <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm leading-loose text-[var(--text-secondary)]">
            {tafsirSources.find((s) => s.key === tafsirTab)?.label} tafsir for
            this verse will appear here.
          </p>
        </aside>
      )}
    </div>
  );
}
