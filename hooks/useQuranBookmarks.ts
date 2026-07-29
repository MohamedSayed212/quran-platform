"use client";

import { useEffect, useState } from "react";
import {
  QURAN_BOOKMARKS_STORAGE_KEY,
  QURAN_BOOKMARKS_UPDATED_EVENT,
  readQuranBookmarks,
  removeStoredQuranBookmark,
  toggleStoredQuranBookmark,
  type QuranBookmarkInput,
  type QuranBookmark,
} from "@/lib/bookmarks";

export const useQuranBookmarks = () => {
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setBookmarks(readQuranBookmarks());
    });

    const handleBookmarksUpdated = (event: Event) => {
      const updatedBookmarks = (
        event as CustomEvent<QuranBookmark[]>
      ).detail;
      setBookmarks(updatedBookmarks ?? readQuranBookmarks());
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === QURAN_BOOKMARKS_STORAGE_KEY) {
        setBookmarks(readQuranBookmarks());
      }
    };

    window.addEventListener(
      QURAN_BOOKMARKS_UPDATED_EVENT,
      handleBookmarksUpdated,
    );
    window.addEventListener("storage", handleStorage);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(
        QURAN_BOOKMARKS_UPDATED_EVENT,
        handleBookmarksUpdated,
      );
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const isBookmarked = (bookmarkId: string) =>
    bookmarks.some((bookmark) => bookmark.id === bookmarkId);

  const toggleBookmark = (bookmark: QuranBookmarkInput) =>
    toggleStoredQuranBookmark(bookmark).isBookmarked;

  const removeBookmark = (bookmarkId: string) =>
    removeStoredQuranBookmark(bookmarkId);

  return {
    bookmarks,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
  };
};
