"use client";

import {
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  PanelLeft,
  BookOpenText,
  Hash,
  Sparkles,
  LoaderCircle,
  CornerDownLeft,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  getSurahList,
  searchQuranAyahs,
  type QuranSearchMatch,
  type SurahSummary,
} from "@/lib/quran";
import {
  getActiveTheme,
  getOppositeModeTheme,
  setThemePreference,
} from "@/lib/preferences";
import { useAppPreferences } from "@/hooks/useAppPreferences";

type HeaderProps = {
  onMenuClick: () => void;
  onToggleSidebar: () => void;
};

type SearchResult =
  | {
      id: string;
      kind: "surah";
      surahNumber: number;
      englishName: string;
      arabicName: string;
      translation: string;
      ayahCount: number;
    }
  | {
      id: string;
      kind: "verse" | "topic";
      surahNumber: number;
      englishName: string;
      arabicName: string;
      ayahNumber: number;
      text: string;
      editionName?: string;
    };

type SearchResultKind = SearchResult["kind"];

const normalizeSearchText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/([aeiou])\1+/g, "$1");

const normalizeSurahReference = (value: string) =>
  normalizeSearchText(value).replace(/h(?=$| )/g, "");

const containsArabicText = (value: string) =>
  /\p{Script=Arabic}/u.test(value);

const looksLikeVerseReference = (value: string) =>
  /^\s*\d{1,3}\s*[:/]\s*\d{1,3}\s*$/.test(value) ||
  /\b(?:ayah|verse)\s+\d{1,3}\s*$/i.test(value);

const getDirectVerseResult = (
  value: string,
  surahs: SurahSummary[],
): SearchResult | null => {
  const numericReference = value.match(
    /^\s*(\d{1,3})\s*[:/]\s*(\d{1,3})\s*$/,
  );
  const namedReference = value.match(
    /^\s*(?:surah\s+)?(.+?)\s+(?:(?:ayah|verse)\s+)?(\d{1,3})\s*$/i,
  );

  let surah: SurahSummary | undefined;
  let ayahNumber: number | undefined;

  if (numericReference) {
    surah = surahs.find(
      (item) => item.number === Number.parseInt(numericReference[1], 10),
    );
    ayahNumber = Number.parseInt(numericReference[2], 10);
  } else if (namedReference) {
    const requestedName = normalizeSurahReference(namedReference[1]);

    surah = surahs.find((item) =>
      [item.englishName, item.englishNameTranslation].some((label) => {
        const normalizedLabel = normalizeSurahReference(label);
        return (
          normalizedLabel === requestedName ||
          normalizedLabel.endsWith(` ${requestedName}`)
        );
      }),
    );
    ayahNumber = Number.parseInt(namedReference[2], 10);
  }

  if (!surah || !ayahNumber || ayahNumber > surah.numberOfAyahs) {
    return null;
  }

  return {
    id: `verse-${surah.number}-${ayahNumber}`,
    kind: "verse",
    surahNumber: surah.number,
    englishName: surah.englishName,
    arabicName: surah.name,
    ayahNumber,
    text: `Open ${surah.englishName}, ayah ${ayahNumber}`,
  };
};

const searchKindConfig: Record<
  SearchResultKind,
  {
    label: string;
    accentClass: string;
    Icon: typeof BookOpenText;
  }
> = {
  surah: {
    label: "Surah",
    accentClass: "text-[var(--search-surah)]",
    Icon: BookOpenText,
  },
  verse: {
    label: "Verse",
    accentClass: "text-[var(--search-verse)]",
    Icon: Hash,
  },
  topic: {
    label: "Topic",
    accentClass: "text-[var(--search-topic)]",
    Icon: Sparkles,
  },
};

const Header = ({ onMenuClick, onToggleSidebar }: HeaderProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const isQuranReader = pathname === "/quran";
  const { language } = useAppPreferences();
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [ayahMatches, setAyahMatches] = useState<QuranSearchMatch[]>([]);
  const [ayahMatchCount, setAyahMatchCount] = useState(0);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [activeResultIndex, setActiveResultIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getSurahList(controller.signal)
      .then(setSurahs)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (
      trimmedQuery.length < 3 ||
      looksLikeVerseReference(trimmedQuery)
    ) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const searchResults = await searchQuranAyahs(
          trimmedQuery,
          controller.signal,
        );
        setAyahMatches(searchResults.matches);
        setAyahMatchCount(searchResults.count);
        setSearchError(false);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setAyahMatches([]);
        setAyahMatchCount(0);
        setSearchError(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
          setHasSearched(true);
        }
      }
    }, 320);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const handleOutsidePointer = (event: PointerEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointer);
  }, []);

  const results = useMemo<SearchResult[]>(() => {
    const normalizedQuery = normalizeSearchText(query);
    if (normalizedQuery.length < 2) return [];

    const surahResults: SearchResult[] = surahs
      .filter((surah) =>
        [
          surah.name,
          surah.englishName,
          surah.englishNameTranslation,
          `surah ${surah.englishName}`,
        ].some((label) =>
          normalizeSearchText(label).includes(normalizedQuery),
        ),
      )
      .slice(0, 4)
      .map((surah) => ({
        id: `surah-${surah.number}`,
        kind: "surah",
        surahNumber: surah.number,
        englishName: surah.englishName,
        arabicName: surah.name,
        translation: surah.englishNameTranslation,
        ayahCount: surah.numberOfAyahs,
      }));

    const directVerseResult = getDirectVerseResult(query, surahs);

    const matchedAyahKind = containsArabicText(query) ? "verse" : "topic";
    const matchedAyahResults: SearchResult[] = ayahMatches
      .slice(0, 12)
      .map((match) => ({
        id: `${matchedAyahKind}-${match.surah.number}-${match.numberInSurah}-${match.number}`,
        kind: matchedAyahKind,
        surahNumber: match.surah.number,
        englishName: match.surah.englishName,
        arabicName: match.surah.name,
        ayahNumber: match.numberInSurah,
        text: match.text,
        editionName: match.edition.englishName,
      }));

    return [
      ...surahResults,
      ...(directVerseResult ? [directVerseResult] : []),
      ...matchedAyahResults,
    ];
  }, [query, surahs, ayahMatches]);

  const trimmedQuery = query.trim();
  const showSearchPopup = isSearchFocused && trimmedQuery.length >= 2;

  const openSearchResult = (result: SearchResult) => {
    const params = new URLSearchParams({
      surah: String(result.surahNumber),
    });

    if (result.kind !== "surah") {
      params.set("ayah", String(result.ayahNumber));
    }

    setQuery(
      result.kind === "surah"
        ? result.englishName
        : `${result.englishName} ${result.ayahNumber}`,
    );
    setIsSearchFocused(false);
    router.push(`/quran?${params.toString()}`);
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!showSearchPopup) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveResultIndex((index) =>
        Math.min(index + 1, Math.max(results.length - 1, 0)),
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveResultIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && results[activeResultIndex]) {
      event.preventDefault();
      openSearchResult(results[activeResultIndex]);
    } else if (event.key === "Escape") {
      setIsSearchFocused(false);
    }
  };

  const toggleTheme = () => {
    const currentTheme = getActiveTheme();
    setThemePreference(getOppositeModeTheme(currentTheme));
  };

  return (
    <header className="sticky top-0 z-20 min-h-20 w-full bg-[var(--surface-canvas)] border-b border-[var(--border-subtle)] flex items-center justify-between px-4 sm:px-6 py-3 gap-3 sm:gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="hidden md:flex text-[var(--text-primary)] hover:text-[var(--gold)] transition-colors"
        >
          <PanelLeft size={20} />
        </button>
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="md:hidden text-[var(--text-primary)] hover:text-[var(--gold)] transition-colors"
        >
          <Menu size={22} />
        </button>
        {!isQuranReader && (
          <button
            aria-label="Open search"
            className="sm:hidden text-[var(--text-secondary)] hover:text-[var(--gold)] transition-colors"
          >
            <Search size={20} />
          </button>
        )}
      </div>

      <div
        className={`hidden flex-1 sm:flex ${
          isQuranReader ? "" : "justify-center"
        }`}
      >
        {!isQuranReader && (
          <div ref={searchContainerRef} className="relative w-full max-w-sm">
          <div className="w-full flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--surface-muted)] border border-transparent focus-within:border-[var(--gold-muted)] focus-within:ring-2 focus-within:ring-[var(--gold-glow)] transition-[border-color,box-shadow]">
            {isSearching ? (
              <LoaderCircle
                size={18}
                className="text-[var(--gold)] animate-spin"
              />
            ) : (
              <Search size={18} className="text-[var(--text-secondary)]" />
            )}
            <input
              type="search"
              dir="auto"
              value={query}
              onChange={(event) => {
                const nextQuery = event.target.value;
                setQuery(nextQuery);
                setAyahMatches([]);
                setAyahMatchCount(0);
                setSearchError(false);
                setHasSearched(false);
                setIsSearching(
                  nextQuery.trim().length >= 3 &&
                    !looksLikeVerseReference(nextQuery),
                );
                setActiveResultIndex(0);
              }}
              onFocus={() => setIsSearchFocused(true)}
              onKeyDown={handleSearchKeyDown}
              placeholder={
                language === "ar"
                  ? "ابحث عن سورة أو آية أو موضوع..."
                  : "Search surah, verse (2:255), or topic..."
              }
              aria-label={
                language === "ar" ? "البحث في القرآن" : "Search the Quran"
              }
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showSearchPopup}
              aria-controls="quran-search-results"
              aria-activedescendant={
                showSearchPopup && results[activeResultIndex]
                  ? `quran-search-${results[activeResultIndex].id}`
                  : undefined
              }
              autoComplete="off"
              className="w-full bg-transparent outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-['JetBrains_Mono',_monospace] [&::-webkit-search-cancel-button]:hidden"
            />
          </div>

          {showSearchPopup && (
            <div
              id="quran-search-results"
              className="absolute top-[calc(100%+0.75rem)] left-0 right-0 z-50 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[0_24px_80px_rgba(0,0,0,0.32)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
                <div>
                  <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[var(--text-primary)]">
                    Search the Quran
                  </p>
                  <p className="mt-0.5 font-['JetBrains_Mono',_monospace] text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                    One gateway to the Quran
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {(Object.keys(searchKindConfig) as SearchResultKind[]).map(
                      (kind) => {
                        const { Icon, label, accentClass } =
                          searchKindConfig[kind];

                        return (
                          <span
                            key={kind}
                            className={`inline-flex items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2 py-1 font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-wider ${accentClass}`}
                          >
                            <Icon size={10} />
                            {label}
                          </span>
                        );
                      },
                    )}
                  </div>
                </div>
                {results.length > 0 && (
                  <span className="font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--gold-strong)]">
                    {ayahMatchCount > 0
                      ? `${ayahMatchCount} ayah matches`
                      : `${results.length} shown`}
                  </span>
                )}
              </div>

              {results.length > 0 ? (
                <div
                  role="listbox"
                  aria-label="Quran search results"
                  className="max-h-[420px] overflow-y-auto p-2"
                >
                  {results.map((result, index) => {
                    const isActive = index === activeResultIndex;
                    const { Icon, label, accentClass } =
                      searchKindConfig[result.kind];

                    return (
                      <button
                        key={result.id}
                        id={`quran-search-${result.id}`}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveResultIndex(index)}
                        onClick={() => openSearchResult(result)}
                        className={`group flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                          isActive
                            ? "bg-[var(--gold-soft)]"
                            : "hover:bg-[var(--surface-hover)]"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${accentClass} ${
                            isActive
                              ? "border-current"
                              : "border-[var(--border-subtle)]"
                          }`}
                        >
                          <Icon size={15} />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[var(--text-primary)]">
                              {result.englishName}
                              {result.kind !== "surah" &&
                                ` · Ayah ${result.ayahNumber}`}
                            </span>
                            <span
                              className={`rounded-full bg-[var(--surface-muted)] px-2 py-0.5 font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-wider ${accentClass}`}
                            >
                              {label}
                            </span>
                          </span>

                          {result.kind === "surah" ? (
                            <span className="mt-1 block truncate text-xs text-[var(--text-secondary)]">
                              {result.arabicName} · {result.translation} ·{" "}
                              {result.ayahCount} ayahs
                            </span>
                          ) : result.kind === "verse" ? (
                            <span
                              dir="auto"
                              className={`mt-1 block text-xs text-[var(--text-secondary)] ${
                                result.editionName
                                  ? "leading-relaxed"
                                  : "truncate"
                              }`}
                            >
                              {result.editionName ? (
                                <>
                                  <span className="line-clamp-2">
                                    {result.text}
                                  </span>
                                  <span className="mt-1 block font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-wide text-[var(--text-muted)]">
                                    {result.editionName}
                                  </span>
                                </>
                              ) : (
                                `${result.arabicName} · Direct verse reference`
                              )}
                            </span>
                          ) : (
                            <span
                              dir="auto"
                              className="mt-1 block text-xs leading-relaxed text-[var(--text-secondary)]"
                            >
                              <span className="line-clamp-2">{result.text}</span>
                              {result.editionName && (
                                <span className="mt-1 block font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-wide text-[var(--text-muted)]">
                                  {result.editionName}
                                </span>
                              )}
                            </span>
                          )}
                        </span>

                        <CornerDownLeft
                          size={14}
                          className={`mt-2 shrink-0 transition-colors ${
                            isActive
                              ? "text-[var(--gold)]"
                              : "text-transparent group-hover:text-[var(--text-secondary)]"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div
                  role="status"
                  className="px-5 py-8 text-center font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)]"
                >
                  {isSearching
                    ? "Searching the Quran..."
                    : searchError
                      ? "Search is temporarily unavailable."
                      : trimmedQuery.length < 3
                        ? "Keep typing, or enter a verse like 2:255."
                        : hasSearched
                          ? "No matching surah, verse, or topic was found."
                          : "Search by surah, verse, or topic."}
                </div>
              )}

              {results.length > 0 && (
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2.5 font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-secondary)]">
                  <span>↑↓ navigate · Enter open · Esc close</span>
                  {isSearching && (
                    <span className="text-[var(--search-topic)]">
                      Searching topics…
                    </span>
                  )}
                  {!isSearching && ayahMatchCount > 12 && (
                    <span className="text-[var(--search-topic)]">
                      Showing first 12 of {ayahMatchCount}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <span className="md:hidden font-['Plus_Jakarta_Sans',_sans-serif] font-bold text-[var(--text-primary)]">
          {language === "ar" ? "القرآن" : "Al-Qur'an"}
        </span>

        <button
          aria-label="View notifications"
          className="hidden sm:flex relative items-center justify-center text-[var(--text-primary)] hover:text-[var(--gold)] transition-colors"
        >
          <Bell size={20} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--gold)] ring-2 ring-[var(--surface-canvas)]" />
        </button>

        <button
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="hidden sm:flex items-center justify-center text-[var(--text-primary)] hover:text-[var(--gold)] transition-colors"
        >
          <Sun size={20} className="theme-icon-light" />
          <Moon size={20} className="theme-icon-dark" />
        </button>
      </div>
    </header>
  );
};

export default Header;
