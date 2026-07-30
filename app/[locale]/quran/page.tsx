"use client";
import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, Pause, SkipBack, SkipForward, Repeat1, X } from "lucide-react";
import { getQuran, Surah } from "@/lib/quran";
import { ReadingModeContext } from "@/Components/AppShell";
import { useI18n } from "@/Components/I18nProvider";

const arabicFonts = [
  "Amiri Quran",
  "Amiri",
  "Scheherazade New",
  "Noto Naskh Arabic",
];

// Proper names of tafsir books — intentionally not translated.
const tafsirSources = [
  { key: "sadi", label: "Al-Sa'di" },
  { key: "kathir", label: "Ibn Kathir" },
  { key: "muyassar", label: "Al-Muyassar" },
];

// how many ayahs are shown on one reading page
const versesPerPage = 15;

export default function QuranPage() {
  const { locale, t } = useI18n();
  // "Reading Mode" hides the sidebar (in AppShell) and this page's bottom player
  const { readingMode: focusMode, setReadingMode: setFocusMode } =
    useContext(ReadingModeContext);
  // Quran data from the API
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedSurahNumber, setSelectedSurahNumber] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  // marks the top of the reading area so we can scroll back up to it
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

  // surah names: Arabic from the API for ar locale, transliteration for en
  const surahDisplayName = (item: Surah) =>
    locale === "ar" ? item.name : item.englishName;

  // only the ayahs of the current page are rendered
  const totalPages = Math.ceil(verses.length / versesPerPage);
  const firstVerseIndex = (currentPage - 1) * versesPerPage;
  const visibleVerses = verses.slice(
    firstVerseIndex,
    firstVerseIndex + versesPerPage,
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-paper font-['JetBrains_Mono',_monospace] text-sm text-muted">
        {t("quran.loading")}
      </div>
    );
  }

  if (error || !surah) {
    return (
      <div className="flex items-center justify-center h-full bg-paper font-['JetBrains_Mono',_monospace] text-sm text-muted">
        {t("quran.loadError")}
      </div>
    );
  }

  return (
    <div className="flex bg-paper h-full">
      {!focusMode && (
        <aside className="w-[240px] shrink-0 h-full overflow-y-auto border-e border-line p-3">
          {surahs.map((item) => (
            <button
              key={item.number}
              onClick={() => selectSurah(item.number)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[16px] text-start transition-colors ${
                item.number === selectedSurahNumber
                  ? "bg-gold/10"
                  : "hover:bg-subtle"
              }`}
            >
              <span className="font-['JetBrains_Mono',_monospace] text-[11px] text-golddeep w-6 shrink-0">
                {item.number}
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-ink truncate">
                  {surahDisplayName(item)}
                </span>
                <span className="block font-['JetBrains_Mono',_monospace] text-[11px] text-muted">
                  {t("quran.versesCount", { count: item.ayahs.length })}
                </span>
              </span>
            </button>
          ))}
        </aside>
      )}

      <div className="flex-1 flex flex-col overflow-y-auto">
        <div className="flex-1 px-6 pt-16 pb-32">
          <div ref={topRef} className="w-full max-w-[800px] mx-auto">
            <div className="text-center">
              <h1
                dir="rtl"
                className="text-4xl font-semibold text-ink"
                style={{ fontFamily: arabicFont }}
              >
                {surah.name}
              </h1>
              <p className="mt-2 font-['JetBrains_Mono',_monospace] text-xs text-muted tracking-wide">
                {t("quran.surahHeader", {
                  name:
                    locale === "ar"
                      ? surah.name
                      : surah.englishName.toUpperCase(),
                  count: verses.length,
                })}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 opacity-80">
              <div className="inline-flex items-center gap-1 bg-subtle rounded-full p-1">
                {(["mushaf", "verse"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setReadingMode(mode)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
                      readingMode === mode
                        ? "bg-card text-ink font-semibold"
                        : "text-muted"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        readingMode === mode
                          ? "bg-gold"
                          : "border border-muted"
                      }`}
                    />
                    {mode === "mushaf"
                      ? t("quran.mushafView")
                      : t("quran.verseView")}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 font-['JetBrains_Mono',_monospace] text-xs text-muted">
                {t("quran.fontSize")}
                <button
                  onClick={() => setFontSize((f) => Math.max(20, f - 2))}
                  className="w-6 h-6 rounded-full border border-line flex items-center justify-center hover:bg-subtle"
                >
                  -
                </button>
                <button
                  onClick={() => setFontSize((f) => Math.min(48, f + 2))}
                  className="w-6 h-6 rounded-full border border-line flex items-center justify-center hover:bg-subtle"
                >
                  +
                </button>
              </div>

              <select
                value={arabicFont}
                onChange={(e) => setArabicFont(e.target.value)}
                className="font-['JetBrains_Mono',_monospace] text-xs text-muted bg-transparent border border-line rounded-full px-3 py-1.5 outline-none"
              >
                {arabicFonts.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setFocusMode(!focusMode)}
                className={`px-3 py-1.5 rounded-full border border-line font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
                  focusMode
                    ? "bg-inkbtn text-oninkbtn"
                    : "text-muted hover:bg-subtle"
                }`}
              >
                {t("quran.readingMode")}
              </button>
            </div>

            {readingMode === "mushaf" ? (
              <p
                dir="rtl"
                className="mt-20 mb-10 text-right text-ink"
                style={{
                  fontFamily: arabicFont,
                  fontSize,
                  lineHeight: 2.4,
                  letterSpacing: "0.01em",
                }}
              >
                {visibleVerses.map((ayah, i) => {
                  // index inside the whole surah, so selection/tafsir/audio keep working
                  const index = firstVerseIndex + i;
                  return (
                    <span
                      key={ayah.number}
                      onClick={() => selectVerse(index)}
                      className={`relative cursor-pointer rounded-lg transition-colors [-webkit-box-decoration-break:clone] [box-decoration-break:clone] ${
                        selectedVerse === index ? "bg-gold/15" : ""
                      }`}
                    >
                      {ayah.text}
                      <span className="text-golddeep mx-1">{`﴿${ayah.numberInSurah.toLocaleString("ar-EG")}﴾`}</span>{" "}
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
                          <span className="absolute z-30 top-full start-0 mt-2 flex flex-col gap-1 rounded-xl border border-line bg-card p-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                playVerse(index);
                                setPopoverIndex(null);
                              }}
                              className="rounded-lg px-3 py-1.5 text-start font-['JetBrains_Mono',_monospace] text-xs text-ink hover:bg-subtle"
                            >
                              {t("quran.listen")}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openTafsir(index);
                              }}
                              className="rounded-lg px-3 py-1.5 text-start font-['JetBrains_Mono',_monospace] text-xs text-ink hover:bg-subtle"
                            >
                              {t("quran.showTafsir")}
                            </button>
                          </span>
                        </>
                      )}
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
                    <div
                      key={ayah.number}
                      onClick={() => selectVerse(index)}
                      className={`relative cursor-pointer flex gap-6 py-7 px-4 -mx-4 rounded-2xl transition-colors border-b border-line last:border-b-0 ${
                        selectedVerse === index ? "bg-gold/10" : ""
                      }`}
                    >
                      <div
                        className="w-10 shrink-0 pt-2 text-golddeep text-center"
                        style={{ fontFamily: arabicFont }}
                      >
                        {`﴿${ayah.numberInSurah.toLocaleString("ar-EG")}﴾`}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p
                          dir="rtl"
                          className="text-right text-ink"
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
                              className="fixed inset-0 z-20"
                            />
                            <div className="absolute z-30 top-4 start-4 flex flex-col gap-1 rounded-xl border border-line bg-card p-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  playVerse(index);
                                  setPopoverIndex(null);
                                }}
                                className="rounded-lg px-3 py-1.5 text-start font-['JetBrains_Mono',_monospace] text-xs text-ink hover:bg-subtle"
                              >
                                {t("quran.listen")}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openTafsir(index);
                                }}
                                className="rounded-lg px-3 py-1.5 text-start font-['JetBrains_Mono',_monospace] text-xs text-ink hover:bg-subtle"
                              >
                                {t("quran.showTafsir")}
                              </button>
                            </div>
                          </>
                        )}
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
                className="px-4 py-1.5 rounded-full border border-line font-['JetBrains_Mono',_monospace] text-xs text-ink hover:bg-subtle disabled:opacity-40 disabled:hover:bg-transparent"
              >
                {t("quran.previous")}
              </button>

              <span className="font-['JetBrains_Mono',_monospace] text-xs text-muted">
                {t("quran.pageOf", { current: currentPage, total: totalPages })}
              </span>

              <button
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-1.5 rounded-full border border-line font-['JetBrains_Mono',_monospace] text-xs text-ink hover:bg-subtle disabled:opacity-40 disabled:hover:bg-transparent"
              >
                {t("quran.next")}
              </button>
            </div>
          </div>
        </div>

        <div
          className={`sticky bottom-0 inset-x-0 bg-card border-t border-line px-6 py-4 ${
            focusMode ? "hidden" : ""
          }`}
        >
          {activeVerse !== null && (
            <div className="flex items-center justify-center gap-3 pb-3 mb-3 border-b border-line">
              <button
                onClick={() => playVerse(activeVerse)}
                className="px-4 py-1.5 rounded-full border border-line font-['JetBrains_Mono',_monospace] text-xs text-ink hover:bg-subtle"
              >
                {t("quran.listen")}
              </button>
              <Link
                href={`/${locale}/chat-assistant`}
                className="px-4 py-1.5 rounded-full bg-inkbtn font-['JetBrains_Mono',_monospace] text-xs text-oninkbtn"
              >
                {t("quran.askChat")}
              </Link>
            </div>
          )}

          <div className="flex items-center gap-6">
            <div className="min-w-[160px] flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-gold" />
              <div className="min-w-0">
                <p className="font-['JetBrains_Mono',_monospace] text-xs text-ink truncate">
                  Mishary Al-Afasy
                </p>
                <p className="font-['JetBrains_Mono',_monospace] text-[11px] text-muted truncate">
                  {t("quran.verseLabel", {
                    n: verses[playingIndex]?.numberInSurah,
                  })}
                </p>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center gap-2">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setPlayingIndex((i) => Math.max(0, i - 1))}
                  className="text-ink hover:text-golddeep"
                >
                  <SkipBack size={18} />
                </button>
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="w-10 h-10 rounded-full bg-inkbtn text-oninkbtn flex items-center justify-center"
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button
                  onClick={() =>
                    setPlayingIndex((i) => Math.min(verses.length - 1, i + 1))
                  }
                  className="text-ink hover:text-golddeep"
                >
                  <SkipForward size={18} />
                </button>
              </div>

              <div className="w-full max-w-md h-1 rounded-full bg-line overflow-hidden">
                <div
                  className="h-full bg-gold"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="min-w-[160px] flex items-center justify-end gap-4">
              <button
                onClick={() => setRepeat((r) => !r)}
                className={
                  repeat
                    ? "text-golddeep"
                    : "text-muted hover:text-golddeep"
                }
              >
                <Repeat1 size={18} />
              </button>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="font-['JetBrains_Mono',_monospace] text-xs text-muted bg-transparent border border-line rounded-full px-2 py-1 outline-none"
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
        <aside className="w-[380px] shrink-0 h-full overflow-y-auto border-s border-line bg-paper p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-ink">
              {t("quran.tafsirTitle", {
                n: verses[tafsirVerseIndex]?.numberInSurah,
              })}
            </h2>
            <button
              onClick={closeTafsir}
              className="text-muted hover:text-ink"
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
                    ? "bg-card text-ink font-semibold border border-line"
                    : "text-muted hover:bg-subtle"
                }`}
              >
                {source.label}
              </button>
            ))}
          </div>

          <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm leading-loose text-muted">
            {t("quran.tafsirPlaceholder", {
              source:
                tafsirSources.find((s) => s.key === tafsirTab)?.label ?? "",
            })}
          </p>
        </aside>
      )}
    </div>
  );
}
