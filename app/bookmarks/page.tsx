"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  BookOpenText,
  Hash,
  X,
} from "lucide-react";
import { useQuranBookmarks } from "@/hooks/useQuranBookmarks";

type BookmarkFilter = "all" | "surah" | "ayah";

const filterOptions: {
  value: BookmarkFilter;
  label: string;
}[] = [
  { value: "all", label: "All bookmarks" },
  { value: "surah", label: "Surahs" },
  { value: "ayah", label: "Ayahs" },
];

const savedDateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default function BookmarksPage() {
  const { bookmarks, removeBookmark } = useQuranBookmarks();
  const [activeFilter, setActiveFilter] =
    useState<BookmarkFilter>("all");

  const surahCount = bookmarks.filter(
    (bookmark) => bookmark.kind === "surah",
  ).length;
  const ayahCount = bookmarks.length - surahCount;
  const visibleBookmarks =
    activeFilter === "all"
      ? bookmarks
      : bookmarks.filter((bookmark) => bookmark.kind === activeFilter);

  const getFilterCount = (filter: BookmarkFilter) => {
    if (filter === "surah") return surahCount;
    if (filter === "ayah") return ayahCount;
    return bookmarks.length;
  };

  return (
    <main className="min-h-full bg-[var(--surface-canvas)] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <div className="mx-auto w-full max-w-5xl">
        <header className="flex flex-col gap-6 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--gold-muted)] bg-[var(--gold-soft)] text-[var(--gold-strong)] shadow-[0_12px_36px_var(--gold-glow)]">
              <Bookmark size={21} fill="currentColor" />
            </span>
            <div>
              <p className="font-['JetBrains_Mono',_monospace] text-[10px] uppercase tracking-[0.18em] text-[var(--gold-strong)]">
                Your reading shelf
              </p>
              <h1 className="mt-1 font-['Plus_Jakarta_Sans',_sans-serif] text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Bookmarks
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Whole Surahs and individual ayahs, saved together and ready
                to continue.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-5 py-3">
            <div>
              <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-xl font-semibold text-[var(--text-primary)]">
                {surahCount}
              </p>
              <p className="font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-[0.13em] text-[var(--text-secondary)]">
                Surahs
              </p>
            </div>
            <span className="h-8 w-px bg-[var(--border-subtle)]" />
            <div>
              <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-xl font-semibold text-[var(--text-primary)]">
                {ayahCount}
              </p>
              <p className="font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-[0.13em] text-[var(--text-secondary)]">
                Ayahs
              </p>
            </div>
          </div>
        </header>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter bookmarks"
            className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-[var(--surface-muted)] p-1"
          >
            {filterOptions.map((filter) => {
              const isActive = activeFilter === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.value)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 font-['JetBrains_Mono',_monospace] text-[10px] transition-colors ${
                    isActive
                      ? "bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {filter.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                      isActive
                        ? "bg-[var(--gold-soft)] text-[var(--gold-strong)]"
                        : "bg-[var(--surface-hover)]"
                    }`}
                  >
                    {getFilterCount(filter.value)}
                  </span>
                </button>
              );
            })}
          </div>

          {bookmarks.length > 0 && (
            <p className="font-['JetBrains_Mono',_monospace] text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
              Newest saved first
            </p>
          )}
        </div>

        {visibleBookmarks.length > 0 ? (
          <section
            aria-label="Saved Quran bookmarks"
            className="mt-6 space-y-3"
          >
            {visibleBookmarks.map((bookmark) => {
              const isSurah = bookmark.kind === "surah";
              const href = isSurah
                ? `/quran?surah=${bookmark.surahNumber}`
                : `/quran?surah=${bookmark.surahNumber}&ayah=${bookmark.ayahNumber}`;

              return (
                <article
                  key={bookmark.id}
                  className="group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-4 transition-[border-color,transform,box-shadow] hover:-translate-y-0.5 hover:border-[var(--gold-muted)] hover:shadow-[0_18px_50px_rgba(0,0,0,0.12)] sm:px-5"
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-1 ${
                      isSurah
                        ? "bg-[var(--search-surah)]"
                        : "bg-[var(--search-verse)]"
                    }`}
                  />

                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        isSurah
                          ? "border-[var(--gold-muted)] bg-[var(--gold-soft)] text-[var(--search-surah)]"
                          : "border-[var(--border-subtle)] bg-[var(--surface-muted)] text-[var(--search-verse)]"
                      }`}
                    >
                      {isSurah ? (
                        <BookOpenText size={17} />
                      ) : (
                        <Hash size={17} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-['Plus_Jakarta_Sans',_sans-serif] text-base font-semibold text-[var(--text-primary)]">
                          {bookmark.englishName}
                          {!isSurah && ` · Ayah ${bookmark.ayahNumber}`}
                        </h2>
                        <span
                          className={`rounded-full bg-[var(--surface-muted)] px-2 py-1 font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-[0.1em] ${
                            isSurah
                              ? "text-[var(--search-surah)]"
                              : "text-[var(--search-verse)]"
                          }`}
                        >
                          {isSurah ? "Whole Surah" : "Ayah"}
                        </span>
                      </div>

                      {isSurah ? (
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                          <p
                            dir="rtl"
                            className="text-lg text-[var(--text-primary)]"
                            style={{
                              fontFamily:
                                "'Amiri Quran', 'Amiri', serif",
                            }}
                          >
                            {bookmark.arabicName}
                          </p>
                          <p className="font-['JetBrains_Mono',_monospace] text-[10px] text-[var(--text-secondary)]">
                            {bookmark.englishNameTranslation} ·{" "}
                            {bookmark.numberOfAyahs} ayahs ·{" "}
                            {bookmark.revelationType}
                          </p>
                        </div>
                      ) : (
                        <p
                          dir="rtl"
                          className="mt-3 line-clamp-2 text-right text-lg leading-9 text-[var(--text-primary)]"
                          style={{
                            fontFamily:
                              "'Amiri Quran', 'Amiri', serif",
                          }}
                        >
                          {bookmark.arabicText}
                        </p>
                      )}

                      <p className="mt-3 font-['JetBrains_Mono',_monospace] text-[9px] uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                        Saved{" "}
                        {savedDateFormatter.format(
                          new Date(bookmark.savedAt),
                        )}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <Link
                        href={href}
                        aria-label={
                          isSurah
                            ? `Open Surah ${bookmark.englishName}`
                            : `Open ${bookmark.englishName} ayah ${bookmark.ayahNumber}`
                        }
                        title="Open in Quran reader"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--gold-soft)] hover:text-[var(--gold-strong)]"
                      >
                        <ArrowUpRight size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeBookmark(bookmark.id)}
                        aria-label={
                          isSurah
                            ? `Remove Surah ${bookmark.englishName} bookmark`
                            : `Remove ${bookmark.englishName} ayah ${bookmark.ayahNumber} bookmark`
                        }
                        title="Remove bookmark"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : bookmarks.length === 0 ? (
          <section className="mt-10 rounded-3xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)]/45 px-6 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-[var(--gold-strong)]">
              <Bookmark size={23} />
            </span>
            <h2 className="mt-5 font-['Plus_Jakarta_Sans',_sans-serif] text-xl font-semibold text-[var(--text-primary)]">
              Your reading shelf is empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              Save a whole Surah from its title or bookmark a single ayah
              from the verse action popup.
            </p>
            <Link
              href="/quran"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--strong-action)] px-5 py-2.5 font-['JetBrains_Mono',_monospace] text-xs text-[var(--strong-action-foreground)] transition-transform active:scale-95"
            >
              <BookOpenText size={14} />
              Open Quran reader
            </Link>
          </section>
        ) : (
          <section className="mt-10 rounded-3xl border border-dashed border-[var(--border-subtle)] px-6 py-12 text-center">
            <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-base font-medium text-[var(--text-primary)]">
              No {activeFilter === "surah" ? "Surah" : "ayah"} bookmarks yet
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="mt-3 font-['JetBrains_Mono',_monospace] text-[10px] uppercase tracking-[0.12em] text-[var(--gold-strong)]"
            >
              Show all bookmarks
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
