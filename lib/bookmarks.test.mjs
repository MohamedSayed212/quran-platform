import assert from "node:assert/strict";
import test from "node:test";

import * as bookmarkModule from "./bookmarks.ts";

test("builds the Quran reader link for surah and ayah bookmarks", () => {
  assert.equal(
    typeof bookmarkModule.getQuranBookmarkHref,
    "function",
    "getQuranBookmarkHref should be exported",
  );

  assert.equal(
    bookmarkModule.getQuranBookmarkHref({
      kind: "surah",
      surahNumber: 18,
    }),
    "/quran?surah=18",
  );
  assert.equal(
    bookmarkModule.getQuranBookmarkHref({
      kind: "ayah",
      surahNumber: 2,
      ayahNumber: 255,
    }),
    "/quran?surah=2&ayah=255",
  );
});

test("returns only the newest bookmarks requested for the dashboard preview", () => {
  assert.equal(
    typeof bookmarkModule.getDashboardQuranBookmarks,
    "function",
    "getDashboardQuranBookmarks should be exported",
  );

  const bookmarks = [
    { id: "ayah-2-255" },
    { id: "surah-18" },
    { id: "ayah-55-13" },
    { id: "surah-36" },
  ];

  assert.deepEqual(
    bookmarkModule
      .getDashboardQuranBookmarks(bookmarks, 3)
      .map((bookmark) => bookmark.id),
    ["ayah-2-255", "surah-18", "ayah-55-13"],
  );
  assert.equal(bookmarks.length, 4);
});
