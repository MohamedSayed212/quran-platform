export const QURAN_BOOKMARKS_STORAGE_KEY = "quran-platform-bookmarks-v1";
export const QURAN_BOOKMARKS_UPDATED_EVENT = "quran-bookmarks-updated";

type BookmarkBase = {
  id: string;
  surahNumber: number;
  englishName: string;
  arabicName: string;
  englishNameTranslation: string;
  savedAt: number;
};

export type SurahBookmark = BookmarkBase & {
  kind: "surah";
  numberOfAyahs: number;
  revelationType: string;
};

export type AyahBookmark = BookmarkBase & {
  kind: "ayah";
  ayahNumber: number;
  arabicText: string;
};

export type QuranBookmark = SurahBookmark | AyahBookmark;
export type QuranBookmarkInput =
  | Omit<SurahBookmark, "savedAt">
  | Omit<AyahBookmark, "savedAt">;

export const getSurahBookmarkId = (surahNumber: number) =>
  `surah-${surahNumber}`;

export const getAyahBookmarkId = (
  surahNumber: number,
  ayahNumber: number,
) => `ayah-${surahNumber}-${ayahNumber}`;

type QuranBookmarkLocation =
  | Pick<SurahBookmark, "kind" | "surahNumber">
  | Pick<AyahBookmark, "kind" | "surahNumber" | "ayahNumber">;

export const getQuranBookmarkHref = (bookmark: QuranBookmarkLocation) =>
  bookmark.kind === "surah"
    ? `/quran?surah=${bookmark.surahNumber}`
    : `/quran?surah=${bookmark.surahNumber}&ayah=${bookmark.ayahNumber}`;

export const getDashboardQuranBookmarks = (
  bookmarks: readonly QuranBookmark[],
  limit = 3,
) => bookmarks.slice(0, Math.max(0, limit));

const isPositiveInteger = (value: unknown) =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value > 0;

const isNonEmptyString = (value: unknown) =>
  typeof value === "string" && value.length > 0;

const isQuranBookmark = (value: unknown): value is QuranBookmark => {
  if (!value || typeof value !== "object") return false;

  const bookmark = value as Record<string, unknown>;
  const hasBaseFields =
    isNonEmptyString(bookmark.id) &&
    isPositiveInteger(bookmark.surahNumber) &&
    isNonEmptyString(bookmark.englishName) &&
    isNonEmptyString(bookmark.arabicName) &&
    typeof bookmark.englishNameTranslation === "string" &&
    typeof bookmark.savedAt === "number";

  if (!hasBaseFields) return false;

  if (bookmark.kind === "surah") {
    return (
      isPositiveInteger(bookmark.numberOfAyahs) &&
      isNonEmptyString(bookmark.revelationType)
    );
  }

  if (bookmark.kind === "ayah") {
    return (
      isPositiveInteger(bookmark.ayahNumber) &&
      isNonEmptyString(bookmark.arabicText)
    );
  }

  return false;
};

export const readQuranBookmarks = (): QuranBookmark[] => {
  if (typeof window === "undefined") return [];

  try {
    const storedBookmarks = window.localStorage.getItem(
      QURAN_BOOKMARKS_STORAGE_KEY,
    );
    if (!storedBookmarks) return [];

    const parsedBookmarks = JSON.parse(storedBookmarks) as unknown;
    if (!Array.isArray(parsedBookmarks)) return [];

    return parsedBookmarks
      .filter(isQuranBookmark)
      .sort((left, right) => right.savedAt - left.savedAt);
  } catch {
    return [];
  }
};

const writeQuranBookmarks = (bookmarks: QuranBookmark[]) => {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(
      QURAN_BOOKMARKS_STORAGE_KEY,
      JSON.stringify(bookmarks),
    );
    window.dispatchEvent(
      new CustomEvent<QuranBookmark[]>(QURAN_BOOKMARKS_UPDATED_EVENT, {
        detail: bookmarks,
      }),
    );
    return true;
  } catch {
    return false;
  }
};

export const toggleStoredQuranBookmark = (
  bookmark: QuranBookmarkInput,
) => {
  const bookmarks = readQuranBookmarks();
  const isAlreadyBookmarked = bookmarks.some(
    (savedBookmark) => savedBookmark.id === bookmark.id,
  );
  const savedBookmark = {
    ...bookmark,
    savedAt: Date.now(),
  } as QuranBookmark;
  const nextBookmarks = isAlreadyBookmarked
    ? bookmarks.filter((savedBookmark) => savedBookmark.id !== bookmark.id)
    : [savedBookmark, ...bookmarks];
  const didWrite = writeQuranBookmarks(nextBookmarks);

  return {
    bookmarks: didWrite ? nextBookmarks : bookmarks,
    isBookmarked: didWrite ? !isAlreadyBookmarked : isAlreadyBookmarked,
  };
};

export const removeStoredQuranBookmark = (bookmarkId: string) => {
  const bookmarks = readQuranBookmarks();
  const nextBookmarks = bookmarks.filter(
    (bookmark) => bookmark.id !== bookmarkId,
  );

  writeQuranBookmarks(nextBookmarks);
  return nextBookmarks;
};
