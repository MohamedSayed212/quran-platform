"use client";
import { Suspense, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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

const parseSurahNumber = (value: string | null) => {
  if (!value || !/^\d+$/.test(value)) return 1;
  const parsed = Number.parseInt(value, 10);
  return parsed >= 1 && parsed <= 114 ? parsed : 1;
};

const parseAyahNumber = (value: string | null) => {
  if (!value || !/^\d+$/.test(value)) return null;
  const parsed = Number.parseInt(value, 10);
  return parsed >= 1 ? parsed : null;
};

function QuranReader() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedSurahNumber = parseSurahNumber(searchParams.get("surah"));
  const requestedAyahNumber = parseAyahNumber(searchParams.get("ayah"));
  const readerScrollRef = useRef<HTMLDivElement>(null);

  // "Reading Mode" hides the sidebar (in AppShell) and this page's bottom player
  const { readingMode: focusMode, setReadingMode: setFocusMode } =
    useContext(ReadingModeContext);
  // Quran data from the API
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedSurahNumber, setSelectedSurahNumber] = useState(
    requestedSurahNumber,
  );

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
    const requestedSurah = surahs.find(
      (surah) => surah.number === requestedSurahNumber,
    );
    const requestedAyahIndex =
      requestedSurah &&
      requestedAyahNumber &&
      requestedAyahNumber <= requestedSurah.ayahs.length
        ? requestedAyahNumber - 1
        : null;

    const frame = requestAnimationFrame(() => {
      setSelectedSurahNumber(requestedSurahNumber);
      setSelectedVerse(requestedAyahIndex);
      setPopoverIndex(null);
      setTafsirOpen(false);
      setTafsirVerseIndex(requestedAyahIndex ?? 0);
      setPlayingIndex(requestedAyahIndex ?? 0);
      setIsPlaying(false);
      setProgress(0);

      if (requestedAyahIndex !== null) {
        setReadingMode("verse");
      } else {
        readerScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [requestedAyahNumber, requestedSurahNumber, surahs]);

  useEffect(() => {
    if (selectedVerse === null || readingMode !== "verse") return;

    const frame = requestAnimationFrame(() => {
      document
        .getElementById(`ayah-${selectedVerse + 1}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    return () => cancelAnimationFrame(frame);
  }, [readingMode, selectedSurahNumber, selectedVerse]);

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
    setSelectedVerse(null);
    setPopoverIndex(null);
    setTafsirOpen(false);
    setTafsirVerseIndex(0);
    setPlayingIndex(0);
    setIsPlaying(false);
    setProgress(0);
    readerScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    router.replace(`/quran?surah=${number}`, { scroll: false });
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

  // the surah currently being read, and its ayahs
  const surah = surahs.find((s) => s.number === selectedSurahNumber);
  const verses = surah ? surah.ayahs : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-[var(--surface-canvas)] font-['JetBrains_Mono',_monospace] text-sm text-[var(--text-secondary)]">
        Loading the Quran...
      </div>
    );
  }

  if (error || !surah) {
    return (
      <div className="flex items-center justify-center h-full bg-[var(--surface-canvas)] font-['JetBrains_Mono',_monospace] text-sm text-[var(--text-secondary)]">
        Could not load the Quran. Please try again later.
      </div>
    );
  }

  return (
    <div className="flex bg-[var(--surface-canvas)] h-full">
      {!focusMode && (
        <aside className="w-[240px] shrink-0 h-full overflow-y-auto border-r border-[var(--border-subtle)] p-3">
          {surahs.map((item) => (
            <button
              key={item.number}
              onClick={() => selectSurah(item.number)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[16px] text-left transition-colors ${
                item.number === selectedSurahNumber
                  ? "bg-[var(--gold-soft)]"
                  : "hover:bg-[var(--surface-hover)]"
              }`}
            >
              <span className="font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--gold-strong)] w-6 shrink-0">
                {item.number}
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
        </aside>
      )}

      <div
        ref={readerScrollRef}
        className="flex-1 flex flex-col overflow-y-auto"
      >
        <div className="flex-1 px-6 pt-16 pb-32">
          <div className="w-full max-w-[800px] mx-auto">
            <div className="text-center">
              <h1
                dir="rtl"
                className="text-4xl font-semibold text-[var(--text-primary)]"
                style={{ fontFamily: arabicFont }}
              >
                {surah.name}
              </h1>
              <p className="mt-2 font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] tracking-wide">
                {surah.englishName.toUpperCase()} · {verses.length} VERSES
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
                {verses.map((ayah, index) => (
                  <span
                    key={ayah.number}
                    onClick={() => selectVerse(index)}
                    className={`relative cursor-pointer rounded-lg transition-colors [-webkit-box-decoration-break:clone] [box-decoration-break:clone] ${
                      selectedVerse === index ? "bg-[var(--gold-soft)]" : ""
                    }`}
                  >
                    {ayah.text}
                    <span className="text-[var(--gold-strong)] mx-1">{`﴿${ayah.numberInSurah.toLocaleString("ar-EG")}﴾`}</span>{" "}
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
                {verses.map((ayah, index) => (
                  <div
                    key={ayah.number}
                    id={`ayah-${ayah.numberInSurah}`}
                    onClick={() => selectVerse(index)}
                    className={`relative cursor-pointer flex gap-6 py-7 px-4 -mx-4 rounded-2xl transition-colors border-b border-[var(--border-subtle)] last:border-b-0 ${
                      selectedVerse === index ? "bg-[var(--gold-soft)]" : ""
                    }`}
                  >
                    <div
                      className="w-10 shrink-0 pt-2 text-[var(--gold-strong)] text-center"
                      style={{ fontFamily: arabicFont }}
                    >
                      {`﴿${ayah.numberInSurah.toLocaleString("ar-EG")}﴾`}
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
                  Verse {verses[playingIndex]?.numberInSurah}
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

function QuranPageFallback() {
  return (
    <div className="flex h-full items-center justify-center bg-[var(--surface-canvas)] font-['JetBrains_Mono',_monospace] text-sm text-[var(--text-secondary)]">
      Loading the Quran...
    </div>
  );
}

export default function QuranPage() {
  return (
    <Suspense fallback={<QuranPageFallback />}>
      <QuranReader />
    </Suspense>
  );
}
