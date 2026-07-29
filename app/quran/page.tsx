"use client";
import {
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bookmark,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Repeat1,
  Search,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import { getQuran, Surah } from "@/lib/quran";
import {
  getAyahBookmarkId,
  getSurahBookmarkId,
} from "@/lib/bookmarks";
import { useQuranBookmarks } from "@/hooks/useQuranBookmarks";
import { ReadingModeContext } from "@/Components/AppShell";
import {
  paginateAyahsByHeight,
  type ReaderPageRange,
} from "@/lib/readerPagination";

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

const normalizeReaderSearchText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .toLocaleLowerCase()
    .trim();

function QuranReader() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedSurahNumber = parseSurahNumber(searchParams.get("surah"));
  const requestedAyahNumber = parseAyahNumber(searchParams.get("ayah"));
  const readerScrollRef = useRef<HTMLDivElement>(null);
  const surahListRef = useRef<HTMLDivElement>(null);
  const verseSearchRef = useRef<HTMLDivElement>(null);
  const pageStageRef = useRef<HTMLDivElement>(null);
  const pageMeasureRef = useRef<HTMLDivElement>(null);

  // "Reading Mode" hides the sidebar (in AppShell) and this page's bottom player
  const { readingMode: focusMode, setReadingMode: setFocusMode } =
    useContext(ReadingModeContext);
  const { isBookmarked, toggleBookmark } = useQuranBookmarks();
  // Quran data from the API
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedSurahNumber, setSelectedSurahNumber] = useState(
    requestedSurahNumber,
  );
  const [surahQuery, setSurahQuery] = useState("");
  const [isSurahNavigatorOpen, setIsSurahNavigatorOpen] = useState(false);
  const [verseQuery, setVerseQuery] = useState("");
  const [isVerseSearchFocused, setIsVerseSearchFocused] = useState(false);
  const [activeVerseSearchIndex, setActiveVerseSearchIndex] = useState(0);
  const [currentReaderPage, setCurrentReaderPage] = useState(1);
  const [readerPagination, setReaderPagination] = useState<{
    surahNumber: number;
    readingMode: "mushaf" | "verse";
    availableHeight: number;
    pages: ReaderPageRange[];
  } | null>(null);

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
      setCurrentReaderPage(1);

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
  }, [
    currentReaderPage,
    readingMode,
    selectedSurahNumber,
    selectedVerse,
  ]);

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
    setIsSurahNavigatorOpen(false);
    setVerseQuery("");
    setIsVerseSearchFocused(false);
    setActiveVerseSearchIndex(0);
    setCurrentReaderPage(1);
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

  useEffect(() => {
    if (surahQuery.trim()) return;

    const frame = requestAnimationFrame(() => {
      surahListRef.current
        ?.querySelector(`[data-surah-number="${selectedSurahNumber}"]`)
        ?.scrollIntoView({ block: "nearest" });
    });

    return () => cancelAnimationFrame(frame);
  }, [selectedSurahNumber, surahQuery, surahs.length]);

  useEffect(() => {
    const handleOutsidePointer = (event: PointerEvent) => {
      if (
        verseSearchRef.current &&
        !verseSearchRef.current.contains(event.target as Node)
      ) {
        setIsVerseSearchFocused(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointer);
  }, []);

  const activeVerse = selectedVerse;

  // the surah currently being read, and its ayahs
  const surah = surahs.find((s) => s.number === selectedSurahNumber);
  const verses = useMemo(() => surah?.ayahs ?? [], [surah]);
  const readerPages = useMemo(
    () =>
      readerPagination?.surahNumber === selectedSurahNumber &&
      readerPagination.readingMode === readingMode
        ? readerPagination.pages
        : [],
    [readerPagination, readingMode, selectedSurahNumber],
  );
  const fallbackPage: ReaderPageRange = {
    startIndex: 0,
    endIndex: Math.min(1, verses.length),
    measuredHeight: 0,
    apiPageStart: verses[0]?.page ?? 1,
    apiPageEnd: verses[0]?.page ?? 1,
  };
  const activeReaderPage =
    readerPages[currentReaderPage - 1] ?? fallbackPage;
  const firstVisibleVerseIndex = activeReaderPage.startIndex;
  const visibleVerses = verses.slice(
    activeReaderPage.startIndex,
    activeReaderPage.endIndex,
  );
  const totalReaderPages = Math.max(readerPages.length, 1);
  const availableReaderHeight =
    readerPages.length > 0 ? readerPagination?.availableHeight : undefined;
  const filteredSurahs = useMemo(() => {
    const normalizedQuery = normalizeReaderSearchText(surahQuery).replace(
      /^surah\s+/,
      "",
    );
    if (!normalizedQuery) return surahs;

    return surahs.filter((item) =>
      [
        String(item.number),
        item.name,
        item.englishName,
        item.englishNameTranslation,
      ].some((label) =>
        normalizeReaderSearchText(label).includes(normalizedQuery),
      ),
    );
  }, [surahQuery, surahs]);

  const verseSearchMatches = (() => {
    if (!surah) return [];

    const normalizedQuery = normalizeReaderSearchText(verseQuery);
    if (!normalizedQuery) return [];

    const requestedNumber = /^\d+$/.test(normalizedQuery)
      ? Number.parseInt(normalizedQuery, 10)
      : null;

    return surah.ayahs
      .map((ayah, index) => ({ ayah, index }))
      .filter(({ ayah }) =>
        requestedNumber !== null
          ? ayah.numberInSurah === requestedNumber
          : normalizeReaderSearchText(ayah.text).includes(normalizedQuery),
      );
  })();
  const verseSearchResults = verseSearchMatches.slice(0, 8);
  const currentSurahBookmarkId = surah
    ? getSurahBookmarkId(surah.number)
    : "";
  const isCurrentSurahBookmarked =
    currentSurahBookmarkId !== "" &&
    isBookmarked(currentSurahBookmarkId);

  const toggleCurrentSurahBookmark = () => {
    if (!surah) return;

    toggleBookmark({
      id: getSurahBookmarkId(surah.number),
      kind: "surah",
      surahNumber: surah.number,
      englishName: surah.englishName,
      arabicName: surah.name,
      englishNameTranslation: surah.englishNameTranslation,
      numberOfAyahs: surah.ayahs.length,
      revelationType: surah.revelationType,
    });
  };

  const toggleAyahBookmark = (index: number) => {
    if (!surah) return;

    const ayah = surah.ayahs[index];
    if (!ayah) return;

    toggleBookmark({
      id: getAyahBookmarkId(surah.number, ayah.numberInSurah),
      kind: "ayah",
      surahNumber: surah.number,
      englishName: surah.englishName,
      arabicName: surah.name,
      englishNameTranslation: surah.englishNameTranslation,
      ayahNumber: ayah.numberInSurah,
      arabicText: ayah.text,
    });
    setPopoverIndex(null);
  };

  const isAyahBookmarked = (ayahNumber: number) =>
    surah
      ? isBookmarked(getAyahBookmarkId(surah.number, ayahNumber))
      : false;

  const openVerseSearchResult = (index: number) => {
    const ayah = verses[index];
    if (!ayah) return;

    const targetPageIndex = readerPages.findIndex(
      (page) => index >= page.startIndex && index < page.endIndex,
    );
    if (targetPageIndex >= 0) {
      setCurrentReaderPage(targetPageIndex + 1);
    }
    setSelectedVerse(index);
    setPopoverIndex(null);
    setVerseQuery(`Ayah ${ayah.numberInSurah}`);
    setIsVerseSearchFocused(false);

    requestAnimationFrame(() => {
      document
        .getElementById(`ayah-${ayah.numberInSurah}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const showVerseSearchResults =
    isVerseSearchFocused && verseQuery.trim().length > 0;

  useEffect(() => {
    if (!surah || verses.length === 0) return;

    let frame = 0;
    let cancelled = false;

    const measurePages = () => {
      const reader = readerScrollRef.current;
      const pageStage = pageStageRef.current;
      const measureRoot = pageMeasureRef.current;
      if (!reader || !pageStage || !measureRoot) return;

      const measuredElements = Array.from(
        measureRoot.querySelectorAll<HTMLElement>("[data-ayah-measure]"),
      );
      if (measuredElements.length !== verses.length) return;

      let previousBottom = measureRoot.getBoundingClientRect().top;
      const measuredAyahs = measuredElements.map((element, index) => {
        let height = element.getBoundingClientRect().height;

        if (readingMode === "mushaf") {
          const lineRects = Array.from(element.getClientRects());
          const bottom = lineRects.reduce(
            (furthestBottom, rect) => Math.max(furthestBottom, rect.bottom),
            previousBottom,
          );
          height = Math.max(0, bottom - previousBottom);
          previousBottom = Math.max(previousBottom, bottom);
        }

        return {
          height,
          apiPage: verses[index].page,
        };
      });

      const readerRect = reader.getBoundingClientRect();
      const pageStageRect = pageStage.getBoundingClientRect();
      const playerReserve = focusMode
        ? 72
        : selectedVerse === null
          ? 156
          : 208;
      const availableHeight = Math.max(
        Math.ceil(fontSize * 4.8),
        Math.floor(
          readerRect.bottom -
            pageStageRect.top -
            reader.scrollTop -
            playerReserve,
        ),
      );
      const pages = paginateAyahsByHeight(
        measuredAyahs,
        availableHeight,
      );

      if (cancelled) return;
      setReaderPagination({
        surahNumber: surah.number,
        readingMode,
        availableHeight,
        pages,
      });
      setCurrentReaderPage((page) =>
        Math.min(Math.max(page, 1), Math.max(pages.length, 1)),
      );
    };

    const scheduleMeasurement = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measurePages);
    };

    const resizeObserver = new ResizeObserver(scheduleMeasurement);
    if (readerScrollRef.current) {
      resizeObserver.observe(readerScrollRef.current);
    }
    if (pageMeasureRef.current) {
      resizeObserver.observe(pageMeasureRef.current);
    }
    window.addEventListener("resize", scheduleMeasurement);
    void document.fonts?.ready.then(scheduleMeasurement);
    scheduleMeasurement();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", scheduleMeasurement);
    };
  }, [
    arabicFont,
    focusMode,
    fontSize,
    readingMode,
    selectedVerse,
    surah,
    tafsirOpen,
    verses,
  ]);

  useEffect(() => {
    if (selectedVerse === null || readerPages.length === 0) return;

    const targetPageIndex = readerPages.findIndex(
      (page) =>
        selectedVerse >= page.startIndex &&
        selectedVerse < page.endIndex,
    );
    if (targetPageIndex < 0) return;

    const frame = requestAnimationFrame(() => {
      setCurrentReaderPage(targetPageIndex + 1);
    });

    return () => cancelAnimationFrame(frame);
  }, [readerPages, selectedVerse]);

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
    <div className="relative flex h-full bg-[var(--surface-canvas)]">
      {!focusMode && isSurahNavigatorOpen && (
        <button
          type="button"
          aria-label="Close Surah navigator"
          onClick={() => setIsSurahNavigatorOpen(false)}
          className="fixed inset-x-0 bottom-0 top-20 z-20 bg-black/45 backdrop-blur-[2px] xl:hidden"
        />
      )}

      {!focusMode && (
        <aside
          aria-label="Surah navigator"
          className={`fixed bottom-0 left-0 top-20 z-30 flex w-[268px] shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--surface-canvas)] shadow-[18px_0_50px_rgba(0,0,0,0.22)] transition-transform duration-200 xl:static xl:h-full xl:translate-x-0 xl:bg-[var(--surface-card)]/35 xl:shadow-none ${
            isSurahNavigatorOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="shrink-0 border-b border-[var(--border-subtle)] px-4 pb-4 pt-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--gold-strong)]">
                <BookOpenText size={17} />
              </span>
              <div>
                <h2 className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[var(--text-primary)]">
                  Surahs
                </h2>
                <p className="font-['JetBrains_Mono',_monospace] text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                  Browse all 114
                </p>
              </div>
            </div>

            <label
              htmlFor="surah-sidebar-search"
              className="mt-4 block font-['JetBrains_Mono',_monospace] text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-secondary)]"
            >
              Search for a Surah
            </label>
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-2.5 transition-[border-color,box-shadow] focus-within:border-[var(--gold-muted)] focus-within:ring-2 focus-within:ring-[var(--gold-glow)]">
              <Search
                size={15}
                className="shrink-0 text-[var(--text-secondary)]"
              />
              <input
                id="surah-sidebar-search"
                type="search"
                dir="auto"
                value={surahQuery}
                onChange={(event) => setSurahQuery(event.target.value)}
                placeholder="Name, meaning, or number"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)] [&::-webkit-search-cancel-button]:hidden"
              />
              {surahQuery && (
                <button
                  type="button"
                  onClick={() => setSurahQuery("")}
                  aria-label="Clear Surah search"
                  className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <p className="mt-2 font-['JetBrains_Mono',_monospace] text-[10px] leading-relaxed text-[var(--text-secondary)]">
              This search only filters the Surah list.
            </p>
          </div>

          <div
            ref={surahListRef}
            className="min-h-0 flex-1 overflow-y-auto px-2 py-3"
          >
            {surahQuery && (
              <p className="mb-2 px-2 font-['JetBrains_Mono',_monospace] text-[10px] uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                {filteredSurahs.length}{" "}
                {filteredSurahs.length === 1 ? "Surah" : "Surahs"} found
              </p>
            )}

            {filteredSurahs.length > 0 ? (
              filteredSurahs.map((item) => {
                const isActive = item.number === selectedSurahNumber;

                return (
                  <button
                    key={item.number}
                    type="button"
                    data-surah-number={item.number}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => selectSurah(item.number)}
                    className={`group mb-1 grid w-full grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-2.5 py-2.5 text-left transition-[background-color,border-color] ${
                      isActive
                        ? "border-[var(--gold-muted)] bg-[var(--gold-soft)]"
                        : "border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--surface-hover)]"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg font-['JetBrains_Mono',_monospace] text-[10px] ${
                        isActive
                          ? "bg-[var(--gold)] text-[var(--accent-foreground)]"
                          : "bg-[var(--surface-muted)] text-[var(--gold-strong)]"
                      }`}
                    >
                      {item.number}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-medium text-[var(--text-primary)]">
                        {item.englishName}
                      </span>
                      <span className="block truncate font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-secondary)]">
                        {item.englishNameTranslation} · {item.ayahs.length} ayahs
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1">
                      <span
                        dir="rtl"
                        className="max-w-16 truncate text-xs text-[var(--text-secondary)]"
                        style={{ fontFamily: arabicFont }}
                      >
                        {item.name}
                      </span>
                      <ChevronRight
                        size={13}
                        className={`transition-[color,transform] ${
                          isActive
                            ? "text-[var(--gold-strong)]"
                            : "text-[var(--text-secondary)] group-hover:translate-x-0.5"
                        }`}
                      />
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="mx-2 mt-8 rounded-2xl border border-dashed border-[var(--border-subtle)] px-4 py-8 text-center">
                <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-medium text-[var(--text-primary)]">
                  No Surah found
                </p>
                <p className="mt-1 font-['JetBrains_Mono',_monospace] text-[10px] leading-relaxed text-[var(--text-secondary)]">
                  Try a name such as Yaseen or a number such as 36.
                </p>
              </div>
            )}
          </div>
        </aside>
      )}

      <div
        ref={readerScrollRef}
        className="flex-1 flex flex-col overflow-y-auto"
      >
        <div className="flex-1 px-6 pt-16 pb-32">
          <div className="w-full max-w-[800px] mx-auto">
            <div className="text-center">
              <div className="flex items-center justify-center gap-3">
                <h1
                  dir="rtl"
                  className="text-4xl font-semibold text-[var(--text-primary)]"
                  style={{ fontFamily: arabicFont }}
                >
                  {surah.name}
                </h1>
                <button
                  type="button"
                  onClick={toggleCurrentSurahBookmark}
                  aria-label={
                    isCurrentSurahBookmarked
                      ? `Remove ${surah.englishName} Surah bookmark`
                      : `Bookmark the whole Surah ${surah.englishName}`
                  }
                  aria-pressed={isCurrentSurahBookmarked}
                  title={
                    isCurrentSurahBookmarked
                      ? "Remove whole Surah bookmark"
                      : "Bookmark whole Surah"
                  }
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-[background-color,border-color,color,transform] active:scale-95 ${
                    isCurrentSurahBookmarked
                      ? "border-[var(--gold-muted)] bg-[var(--gold-soft)] text-[var(--gold-strong)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--gold-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--gold-strong)]"
                  }`}
                >
                  <Bookmark
                    size={17}
                    fill={isCurrentSurahBookmarked ? "currentColor" : "none"}
                  />
                </button>
              </div>
              <p className="mt-2 font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] tracking-wide">
                {surah.englishName.toUpperCase()} · {verses.length} VERSES
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2 shadow-[0_12px_40px_rgba(0,0,0,0.04)]">
              <button
                type="button"
                onClick={() => setIsSurahNavigatorOpen(true)}
                className="flex h-9 items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] xl:hidden"
              >
                <BookOpenText size={14} className="text-[var(--gold-strong)]" />
                Surahs
              </button>

              <div
                ref={verseSearchRef}
                className="relative w-full sm:w-[220px]"
              >
                <label htmlFor="active-surah-search" className="sr-only">
                  Search within {surah.englishName}
                </label>
                <div className="flex h-9 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 transition-[border-color,box-shadow] focus-within:border-[var(--gold-muted)] focus-within:ring-2 focus-within:ring-[var(--gold-glow)]">
                  <Search
                    size={14}
                    className="shrink-0 text-[var(--search-verse)]"
                  />
                  <input
                    id="active-surah-search"
                    type="search"
                    dir="auto"
                    value={verseQuery}
                    onChange={(event) => {
                      setVerseQuery(event.target.value);
                      setActiveVerseSearchIndex(0);
                    }}
                    onFocus={() => setIsVerseSearchFocused(true)}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setActiveVerseSearchIndex((index) =>
                          Math.min(
                            index + 1,
                            Math.max(verseSearchResults.length - 1, 0),
                          ),
                        );
                      } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        setActiveVerseSearchIndex((index) =>
                          Math.max(index - 1, 0),
                        );
                      } else if (
                        event.key === "Enter" &&
                        verseSearchResults[activeVerseSearchIndex]
                      ) {
                        event.preventDefault();
                        openVerseSearchResult(
                          verseSearchResults[activeVerseSearchIndex].index,
                        );
                      } else if (event.key === "Escape") {
                        setIsVerseSearchFocused(false);
                      }
                    }}
                    placeholder={`Find in ${surah.englishName}`}
                    aria-label={`Find an ayah in ${surah.englishName}`}
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={showVerseSearchResults}
                    aria-controls="active-surah-search-results"
                    aria-activedescendant={
                      showVerseSearchResults &&
                      verseSearchResults[activeVerseSearchIndex]
                        ? `active-surah-result-${verseSearchResults[activeVerseSearchIndex].ayah.numberInSurah}`
                        : undefined
                    }
                    autoComplete="off"
                    className="min-w-0 flex-1 bg-transparent font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-secondary)] [&::-webkit-search-cancel-button]:hidden"
                  />
                  {verseQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setVerseQuery("");
                        setActiveVerseSearchIndex(0);
                      }}
                      aria-label="Clear current Surah search"
                      className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {showVerseSearchResults && (
                  <div
                    id="active-surah-search-results"
                    className="absolute left-0 top-[calc(100%+0.55rem)] z-40 w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[0_18px_60px_rgba(0,0,0,0.28)] sm:w-[360px]"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3 py-2">
                      <span className="font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-[0.11em] text-[var(--text-secondary)]">
                        In {surah.englishName} only
                      </span>
                      <span className="font-['JetBrains_Mono',_monospace] text-[9px] text-[var(--gold-strong)]">
                        {verseSearchMatches.length > 8
                          ? `Top 8 of ${verseSearchMatches.length}`
                          : `${verseSearchMatches.length} found`}
                      </span>
                    </div>

                    {verseSearchResults.length > 0 ? (
                      <div
                        role="listbox"
                        aria-label={`Ayahs in ${surah.englishName}`}
                        className="max-h-72 overflow-y-auto p-1.5"
                      >
                        {verseSearchResults.map(({ ayah, index }, resultIndex) => (
                          <button
                            key={ayah.number}
                            id={`active-surah-result-${ayah.numberInSurah}`}
                            type="button"
                            role="option"
                            aria-selected={
                              activeVerseSearchIndex === resultIndex
                            }
                            onMouseEnter={() =>
                              setActiveVerseSearchIndex(resultIndex)
                            }
                            onClick={() => openVerseSearchResult(index)}
                            className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                              activeVerseSearchIndex === resultIndex
                                ? "bg-[var(--gold-soft)]"
                                : "hover:bg-[var(--surface-hover)]"
                            }`}
                          >
                            <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] px-1.5 font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--gold-strong)]">
                              {ayah.numberInSurah}
                            </span>
                            <span
                              dir="rtl"
                              className="line-clamp-2 flex-1 text-right text-sm leading-7 text-[var(--text-primary)]"
                              style={{ fontFamily: arabicFont }}
                            >
                              {ayah.text}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="px-4 py-6 text-center font-['JetBrains_Mono',_monospace] text-[10px] leading-relaxed text-[var(--text-secondary)]">
                        No matching ayah in this Surah. Try Arabic text or an
                        ayah number.
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="inline-flex h-9 items-center gap-1 rounded-full bg-[var(--surface-muted)] p-1">
                {(["mushaf", "verse"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setReadingMode(mode)}
                    className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-['JetBrains_Mono',_monospace] text-[10px] transition-colors ${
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

              <div className="flex h-9 items-center gap-2 rounded-full border border-[var(--border-subtle)] px-2 font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-secondary)]">
                <span className="pl-1">Text</span>
                <button
                  onClick={() => setFontSize((f) => Math.max(20, f - 2))}
                  aria-label="Decrease Quran text size"
                  className="w-6 h-6 rounded-full border border-[var(--border-subtle)] flex items-center justify-center hover:bg-[var(--surface-hover)]"
                >
                  -
                </button>
                <button
                  onClick={() => setFontSize((f) => Math.min(48, f + 2))}
                  aria-label="Increase Quran text size"
                  className="w-6 h-6 rounded-full border border-[var(--border-subtle)] flex items-center justify-center hover:bg-[var(--surface-hover)]"
                >
                  +
                </button>
              </div>

              <select
                value={arabicFont}
                onChange={(e) => setArabicFont(e.target.value)}
                aria-label="Arabic font"
                className="h-9 max-w-32 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-canvas)] px-3 font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-secondary)] outline-none"
              >
                {arabicFonts.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>

              <button
                onClick={() => {
                  const nextFocusMode = !focusMode;
                  setFocusMode(nextFocusMode);
                  if (nextFocusMode) setIsSurahNavigatorOpen(false);
                }}
                className={`h-9 rounded-full border border-[var(--border-subtle)] px-3 font-['JetBrains_Mono',_monospace] text-[10px] transition-colors ${
                  focusMode
                    ? "bg-[var(--strong-action)] text-[var(--strong-action-foreground)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                Focus Mode
              </button>
            </div>

            <div
              ref={pageStageRef}
              className="relative mb-10 mt-16 scroll-mt-24"
              data-reader-page={currentReaderPage}
              data-reader-page-start={activeReaderPage.startIndex + 1}
              data-reader-page-end={activeReaderPage.endIndex}
              data-reader-available-height={
                availableReaderHeight
              }
            >
              <div
                ref={pageMeasureRef}
                aria-hidden="true"
                className="pointer-events-none invisible absolute inset-x-0 top-0 -z-10 h-0 overflow-hidden"
              >
                {readingMode === "mushaf" ? (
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
                    {verses.map((ayah) => (
                      <span key={ayah.number} data-ayah-measure>
                        {ayah.text}
                        <span className="mx-1">{`﴿${ayah.numberInSurah.toLocaleString("ar-EG")}﴾`}</span>{" "}
                      </span>
                    ))}
                  </p>
                ) : (
                  <div>
                    {verses.map((ayah) => (
                      <div
                        key={ayah.number}
                        data-ayah-measure
                        className="-mx-4 flex gap-6 border-b border-[var(--border-subtle)] px-4 py-7 last:border-b-0"
                      >
                        <div
                          className="w-10 shrink-0 pt-2 text-center"
                          style={{ fontFamily: arabicFont }}
                        >
                          {`﴿${ayah.numberInSurah.toLocaleString("ar-EG")}﴾`}
                        </div>
                        <p
                          dir="rtl"
                          className="min-w-0 flex-1 text-right"
                          style={{
                            fontFamily: arabicFont,
                            fontSize,
                            lineHeight: 2.4,
                            letterSpacing: "0.01em",
                          }}
                        >
                          {ayah.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div
                style={{
                  minHeight: availableReaderHeight
                    ? `${availableReaderHeight}px`
                    : undefined,
                }}
              >
            {readingMode === "mushaf" ? (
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
                {visibleVerses.map((ayah, visibleIndex) => {
                  const index = firstVisibleVerseIndex + visibleIndex;

                  return (
                  <span
                    key={ayah.number}
                    id={`ayah-${ayah.numberInSurah}`}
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
                        <span
                          dir="ltr"
                          className="absolute left-0 top-full z-30 mt-2 flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1.5 shadow-2xl shadow-black/25"
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              playVerse(index);
                              setPopoverIndex(null);
                            }}
                            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-left font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                          >
                            <Play size={12} />
                            Listen
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openTafsir(index);
                            }}
                            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-left font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                          >
                            <BookOpenText size={12} />
                            Show Tafsir
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleAyahBookmark(index);
                            }}
                            aria-label={
                              isAyahBookmarked(ayah.numberInSurah)
                                ? `Remove bookmark for ayah ${ayah.numberInSurah}`
                                : `Bookmark ayah ${ayah.numberInSurah}`
                            }
                            aria-pressed={isAyahBookmarked(
                              ayah.numberInSurah,
                            )}
                            title={
                              isAyahBookmarked(ayah.numberInSurah)
                                ? "Remove ayah bookmark"
                                : "Bookmark this ayah"
                            }
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                              isAyahBookmarked(ayah.numberInSurah)
                                ? "bg-[var(--gold-soft)] text-[var(--gold-strong)]"
                                : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--gold-strong)]"
                            }`}
                          >
                            <Bookmark
                              size={13}
                              fill={
                                isAyahBookmarked(ayah.numberInSurah)
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          </button>
                        </span>
                      </>
                    )}
                  </span>
                  );
                })}
              </p>
            ) : (
              <div>
                {visibleVerses.map((ayah, visibleIndex) => {
                  const index = firstVisibleVerseIndex + visibleIndex;

                  return (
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
                          <div
                            dir="ltr"
                            className="absolute left-4 top-4 z-30 flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1.5 shadow-2xl shadow-black/25"
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                playVerse(index);
                                setPopoverIndex(null);
                              }}
                              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-left font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                            >
                              <Play size={12} />
                              Listen
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openTafsir(index);
                              }}
                              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-left font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                            >
                              <BookOpenText size={12} />
                              Show Tafsir
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleAyahBookmark(index);
                              }}
                              aria-label={
                                isAyahBookmarked(ayah.numberInSurah)
                                  ? `Remove bookmark for ayah ${ayah.numberInSurah}`
                                  : `Bookmark ayah ${ayah.numberInSurah}`
                              }
                              aria-pressed={isAyahBookmarked(
                                ayah.numberInSurah,
                              )}
                              title={
                                isAyahBookmarked(ayah.numberInSurah)
                                  ? "Remove ayah bookmark"
                                  : "Bookmark this ayah"
                              }
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                isAyahBookmarked(ayah.numberInSurah)
                                  ? "bg-[var(--gold-soft)] text-[var(--gold-strong)]"
                                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--gold-strong)]"
                              }`}
                            >
                              <Bookmark
                                size={13}
                                fill={
                                  isAyahBookmarked(ayah.numberInSurah)
                                    ? "currentColor"
                                    : "none"
                                }
                              />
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
              </div>
              <nav
                aria-label="Surah reader pages"
                className="mt-8 flex items-center justify-center gap-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCurrentReaderPage((page) => Math.max(1, page - 1));
                    setSelectedVerse(null);
                    setPopoverIndex(null);
                    requestAnimationFrame(() => {
                      readerScrollRef.current?.scrollTo({
                        top: Math.max((pageStageRef.current?.offsetTop ?? 0) - 24, 0),
                        behavior: "smooth",
                      });
                    });
                  }}
                  disabled={currentReaderPage === 1}
                  aria-label="Previous reader page"
                  className="flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3 font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>

                <div className="min-w-32 text-center">
                  <p className="font-['JetBrains_Mono',_monospace] text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-primary)]">
                    Page {currentReaderPage} of {totalReaderPages}
                  </p>
                  <p className="mt-1 font-['JetBrains_Mono',_monospace] text-[9px] text-[var(--text-secondary)]">
                    Ayahs {activeReaderPage.startIndex + 1}–
                    {activeReaderPage.endIndex} · API page{" "}
                    {activeReaderPage.apiPageStart ===
                    activeReaderPage.apiPageEnd
                      ? activeReaderPage.apiPageStart
                      : `${activeReaderPage.apiPageStart}–${activeReaderPage.apiPageEnd}`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentReaderPage((page) =>
                      Math.min(totalReaderPages, page + 1),
                    );
                    setSelectedVerse(null);
                    setPopoverIndex(null);
                    requestAnimationFrame(() => {
                      readerScrollRef.current?.scrollTo({
                        top: Math.max((pageStageRef.current?.offsetTop ?? 0) - 24, 0),
                        behavior: "smooth",
                      });
                    });
                  }}
                  disabled={currentReaderPage === totalReaderPages}
                  aria-label="Next reader page"
                  className="flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3 font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </nav>
          </div>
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
