"use client";
import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, Pause, SkipBack, SkipForward, Repeat1, X } from "lucide-react";
import { getQuran, Surah } from "@/lib/quran";
import { ReadingModeContext } from "@/Components/AppShell";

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

<<<<<<< HEAD
// how many ayahs are shown on one reading page
const versesPerPage = 15;
=======
type PageAyah = Ayah & {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
};
>>>>>>> refactor-quran-page

export default function QuranPage() {
  const { readingMode: focusMode, setReadingMode: setFocusMode } =
    useContext(ReadingModeContext);
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
<<<<<<< HEAD
  const [selectedSurahNumber, setSelectedSurahNumber] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  // marks the top of the reading area so we can scroll back up to it
=======
  const [currentPage, setCurrentPage] = useState(1);
  const [prevPage, setPrevPage] = useState(1);
  const [pageInput, setPageInput] = useState("");
  const [sidebarQuery, setSidebarQuery] = useState("");
>>>>>>> refactor-quran-page
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadQuran() {
      try {
        const response = await getQuran();
        setSurahs(response.data.surahs);
      } catch {
        setError(true);
      }
      setLoading(false);
    }
    loadQuran();
  }, []);

  const [readingMode, setReadingMode] = useState<"mushaf" | "verse">("mushaf");
  const [fontSize, setFontSize] = useState(35);
  const [arabicFont, setArabicFont] = useState(arabicFonts[0]);

  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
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

  // switching surah clears anything pointing at the old surah's verses
  const selectSurah = (number: number) => {
    setSelectedSurahNumber(number);
    setCurrentPage(1);
    setSelectedVerse(null);
    setPopoverIndex(null);
    setTafsirOpen(false);
    setTafsirVerseIndex(0);
    setPlayingIndex(0);
    setIsPlaying(false);
    setProgress(0);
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

  // start each new page / surah at the top.
  // The page content scrolls inside a parent container, so we walk up from the
  // reading area to find it. requestAnimationFrame waits for the new verses to
  // be laid out, otherwise the browser keeps the old scroll position.
  useEffect(() => {
    requestAnimationFrame(() => {
      let element = topRef.current?.parentElement;
      while (element && element.scrollHeight <= element.clientHeight) {
        element = element.parentElement;
      }
      element?.scrollTo({ top: 0 });
    });
  }, [currentPage, selectedSurahNumber]);

  const activeVerse = selectedVerse;

  // the surah currently being read, and its ayahs
  const surah = surahs.find((s) => s.number === selectedSurahNumber);
  const verses = surah ? surah.ayahs : [];

  // only the ayahs of the current page are rendered
  const totalPages = Math.ceil(verses.length / versesPerPage);
  const firstVerseIndex = (currentPage - 1) * versesPerPage;
  const visibleVerses = verses.slice(
    firstVerseIndex,
    firstVerseIndex + versesPerPage,
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-[var(--background)] font-['JetBrains_Mono',_monospace] text-sm text-[var(--text-secondary)]">
        Loading the Quran...
      </div>
    );
  }

  if (error || !surah) {
    return (
      <div className="flex items-center justify-center h-full bg-[var(--background)] font-['JetBrains_Mono',_monospace] text-sm text-[var(--text-secondary)]">
        Could not load the Quran. Please try again later.
      </div>
    );
  }

  return (
    <div className="flex bg-[var(--background)] h-screen overflow-hidden">
      {!focusMode && (
<<<<<<< HEAD
        <aside className="w-[240px] shrink-0 h-full overflow-y-auto border-r border-[var(--border)] p-3">
          {surahs.map((item) => (
            <button
              key={item.number}
              onClick={() => selectSurah(item.number)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[16px] text-left transition-colors ${
                item.number === selectedSurahNumber
                  ? "bg-[var(--verse-highlight)]"
                  : "hover:bg-[var(--hover)]"
              }`}
            >
              <span className="font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--accent)] w-6 shrink-0">
                {item.number}
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-[var(--text-primary)] truncate">
                  {item.englishName}
=======
        <aside className="w-[240px] shrink-0 h-screen border-r border-[var(--border)] flex flex-col">
          <div className="sticky top-0 p-2 mt-1 mb-1 z-10 bg-[var(--background)] pb-2">
            <div className="relative">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
              />
              <input
                value={sidebarQuery}
                onChange={(e) => setSidebarQuery(e.target.value)}
                placeholder="Search surah..."
                className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-full pl-8 pr-3 py-1.5 font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {filteredSurahs.map((item) => (
              <button
                key={item.number}
                onClick={() => selectSurah(item.number)}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-[14px] text-left transition-colors ${
                  item.number === activeSurahNumber
                    ? "bg-[var(--verse-highlight)]"
                    : "hover:bg-[var(--hover)]"
                }`}
              >
                <span className="font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--accent)] w-5 shrink-0">
                  {item.number}
>>>>>>> refactor-quran-page
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-[var(--text-primary)] truncate">
                    {item.englishName}
                  </span>
                  <span className="block font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--text-secondary)]">
                    {item.ayahs.length} verses
                  </span>
                </span>
              </button>
            ))}
          </div>
        </aside>
      )}

      <div className="flex-1 flex flex-col overflow-y-auto">
        <div className="flex-1 px-6 pt-16 pb-32">
          <div ref={topRef} className="w-full max-w-[800px] mx-auto">
            <div className="text-center">
              <h1
                dir="rtl"
                className="text-4xl font-semibold text-[var(--quran-text)]"
                style={{ fontFamily: arabicFont }}
              >
                {surah.name}
              </h1>
              <p className="mt-2 font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] tracking-wide">
                {surah.englishName.toUpperCase()} · {verses.length} VERSES
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 opacity-80">
              <div className="inline-flex items-center gap-1 bg-[var(--surface)] rounded-full p-1">
                {(["mushaf", "verse"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setReadingMode(mode)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
                      readingMode === mode
                        ? "bg-[var(--hover)] text-[var(--text-primary)] font-semibold"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        readingMode === mode
                          ? "bg-[var(--accent)]"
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
                  className="w-6 h-6 rounded-full border border-[var(--border)] flex items-center justify-center hover:bg-[var(--hover)]"
                >
                  -
                </button>
                <button
                  onClick={() => setFontSize((f) => Math.min(48, f + 2))}
                  className="w-6 h-6 rounded-full border border-[var(--border)] flex items-center justify-center hover:bg-[var(--hover)]"
                >
                  +
                </button>
              </div>

              <select
                value={arabicFont}
                onChange={(e) => setArabicFont(e.target.value)}
                className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] bg-transparent border border-[var(--border)] rounded-full px-3 py-1.5 outline-none"
              >
                {arabicFonts.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setFocusMode(!focusMode)}
                className={`px-3 py-1.5 rounded-full border border-[var(--border)] font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
                  focusMode
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--hover)]"
                }`}
              >
                Reading Mode
              </button>
            </div>

            {readingMode === "mushaf" ? (
              <p
                dir="rtl"
                className="mt-20 mb-10 mx-auto max-w-[700px] text-[var(--quran-text)]"
                style={{
                  fontFamily: arabicFont,
                  fontSize,
                  lineHeight: 2.4,
                  textAlign: "justify",
                  textAlignLast: "right",
                }}
              >
<<<<<<< HEAD
                {visibleVerses.map((ayah, i) => {
                  // index inside the whole surah, so selection/tafsir/audio keep working
                  const index = firstVerseIndex + i;
                  return (
                    <span
                      key={ayah.number}
                      onClick={() => selectVerse(index)}
                      className={`relative cursor-pointer rounded-lg transition-colors [-webkit-box-decoration-break:clone] [box-decoration-break:clone] ${
                        selectedVerse === index
                          ? "bg-[var(--verse-highlight)]"
                          : ""
                      }`}
                    >
                      {ayah.text}
                      <span className="text-[var(--accent)] mx-1">{`﴿${ayah.numberInSurah.toLocaleString("ar-EG")}﴾`}</span>{" "}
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
                          <span className="absolute z-30 top-full left-0 mt-2 flex flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
                            <button
=======
                {pageAyahs.map((ayah, index) => {
                  // a Mushaf page can start a new surah partway through -
                  // show its name inline, like a real Mushaf does
                  const showSurahHeading =
                    index > 0 && ayah.numberInSurah === 1;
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
                      <span
                        onClick={() => selectVerse(index)}
                        className={`relative cursor-pointer rounded-lg transition-colors [-webkit-box-decoration-break:clone] [box-decoration-break:clone] ${
                          selectedVerse === index
                            ? "bg-[var(--verse-highlight)]"
                            : ""
                        }`}
                      >
                        {ayah.text}
                        <span className="text-[var(--accent)] mx-1">{`${ayah.numberInSurah.toLocaleString("ar-EG")}`}</span>{" "}
                        {popoverIndex === index && (
                          <>
                            {/* invisible overlay: clicking outside the popover closes it */}
                            <span
>>>>>>> refactor-quran-page
                              onClick={(e) => {
                                e.stopPropagation();
                                setPopoverIndex(null);
                              }}
<<<<<<< HEAD
                              className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
                            >
                              Listen
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openTafsir(index);
                              }}
                              className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
                            >
                              Show Tafsir
                            </button>
                          </span>
                        </>
                      )}
=======
                              className="fixed inset-0 z-20"
                            />
                            <span className="absolute z-30 top-full left-0 mt-2 flex flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  playVerse(index);
                                  setPopoverIndex(null);
                                }}
                                className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
                              >
                                Listen
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openTafsir(index);
                                }}
                                className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
                              >
                                Show Tafsir
                              </button>
                            </span>
                          </>
                        )}
                      </span>
>>>>>>> refactor-quran-page
                    </span>
                  );
                })}
              </p>
            ) : (
              <div className="mt-20 mb-10">
                {visibleVerses.map((ayah, i) => {
                  // index inside the whole surah, so selection/tafsir/audio keep working
                  const index = firstVerseIndex + i;
                  return (
<<<<<<< HEAD
                    <div
                      key={ayah.number}
                      onClick={() => selectVerse(index)}
                      className={`relative cursor-pointer flex gap-6 py-7 px-4 -mx-4 rounded-2xl transition-colors border-b border-[var(--border)] last:border-b-0 ${
                        selectedVerse === index
                          ? "bg-[var(--verse-highlight)]"
                          : ""
                      }`}
                    >
                      <div
                        className="w-10 shrink-0 pt-2 text-[var(--accent)] text-center"
                        style={{ fontFamily: arabicFont }}
                      >
                        {`﴿${ayah.numberInSurah.toLocaleString("ar-EG")}﴾`}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p
                          dir="rtl"
                          className="text-right text-[var(--quran-text)]"
                          style={{
                            fontFamily: arabicFont,
                            fontSize,
                            lineHeight: 2.4,
                            letterSpacing: "0.01em",
                          }}
=======
                    <div key={ayah.number}>
                      {showSurahHeading && (
                        <p
                          className="mt-8 mb-2 text-center text-xl font-semibold text-[var(--accent)]"
                          style={{ fontFamily: arabicFont }}
                        >
                          {ayah.surahName}
                        </p>
                      )}
                      <div
                        onClick={() => selectVerse(index)}
                        className={`relative cursor-pointer flex gap-6 py-7 px-4 -mx-4 rounded-2xl transition-colors border-b border-[var(--border)] last:border-b-0 ${
                          selectedVerse === index
                            ? "bg-[var(--verse-highlight)]"
                            : ""
                        }`}
                      >
                        <div
                          className="w-10 shrink-0 pt-2 text-[var(--accent)] text-center"
                          style={{ fontFamily: arabicFont }}
>>>>>>> refactor-quran-page
                        >
                          {`﴿${ayah.numberInSurah.toLocaleString("ar-EG")}﴾`}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p
                            dir="rtl"
                            className="text-right text-[var(--quran-text)]"
                            style={{
                              fontFamily: arabicFont,
                              fontSize,
                              lineHeight: 2.4,
                              letterSpacing: "0.01em",
                            }}
                          >
                            {ayah.text}
                          </p>

                          {popoverIndex === index && (
                            <>
                              {/* invisible overlay: clicking outside the popover closes it */}
                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPopoverIndex(null);
                                }}
<<<<<<< HEAD
                                className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
                              >
                                Listen
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openTafsir(index);
                                }}
                                className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
                              >
                                Show Tafsir
                              </button>
                            </div>
                          </>
                        )}
=======
                                className="fixed inset-0 z-20"
                              />
                              <div className="absolute z-30 top-4 left-4 flex flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    playVerse(index);
                                    setPopoverIndex(null);
                                  }}
                                  className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
                                >
                                  Listen
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openTafsir(index);
                                  }}
                                  className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
                                >
                                  Show Tafsir
                                </button>
                              </div>
                            </>
                          )}
                        </div>
>>>>>>> refactor-quran-page
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                onClick={() => setCurrentPage((p) => p - 1)}
                disabled={currentPage === 1}
                className="px-4 py-1.5 rounded-full border border-[var(--border)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)] disabled:opacity-40 disabled:hover:bg-transparent"
              >
                &lt; Previous
              </button>

              <span className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)]">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-1.5 rounded-full border border-[var(--border)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)] disabled:opacity-40 disabled:hover:bg-transparent"
              >
                Next &gt;
              </button>
            </div>
          </div>
        </div>

        <div
          className={`sticky bottom-0 inset-x-0 bg-[var(--surface)] border-t border-[var(--border)] px-6 py-4 ${
            focusMode ? "hidden" : ""
          }`}
        >
          {activeVerse !== null && (
            <div className="flex items-center justify-center gap-3 pb-3 mb-3 border-b border-[var(--border)]">
              <button
                onClick={() => playVerse(activeVerse)}
                className="px-4 py-1.5 rounded-full border border-[var(--border)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
              >
                Listen
              </button>
              <Link
                href="/chat-assistant"
                className="px-4 py-1.5 rounded-full bg-[var(--accent)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--on-accent)]"
              >
                Ask Chat
              </Link>
            </div>
          )}

          <div className="flex items-center gap-6">
            <div className="min-w-[160px] flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-[var(--accent)]" />
              <div className="min-w-0">
                <p className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] truncate">
                  Mishary Al-Afasy
                </p>
                <p className="font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--text-secondary)] truncate">
                  Verse {verses[playingIndex]?.numberInSurah}
                </p>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-2">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setPlayingIndex((i) => Math.max(0, i - 1))}
                  className="text-[var(--text-primary)] hover:text-[var(--accent)]"
                >
                  <SkipBack size={18} />
                </button>
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="w-10 h-10 rounded-full bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center"
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button
                  onClick={() =>
                    setPlayingIndex((i) => Math.min(verses.length - 1, i + 1))
                  }
                  className="text-[var(--text-primary)] hover:text-[var(--accent)]"
                >
                  <SkipForward size={18} />
                </button>
              </div>

              <div className="w-full max-w-md h-1 rounded-full bg-[var(--border)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="min-w-[160px] flex items-center justify-end gap-4">
              <button
                onClick={() => setRepeat((r) => !r)}
                className={
                  repeat
                    ? "text-[var(--accent)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--accent)]"
                }
              >
                <Repeat1 size={18} />
              </button>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] bg-transparent border border-[var(--border)] rounded-full px-2 py-1 outline-none"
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
        <aside className="w-[380px] shrink-0 h-full overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[var(--text-primary)]">
              Tafsir · Verse {verses[tafsirVerseIndex]?.numberInSurah}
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
                    ? "bg-[var(--hover)] text-[var(--text-primary)] font-semibold border border-[var(--border)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--hover)]"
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
