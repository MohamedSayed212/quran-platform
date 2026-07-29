import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const paginationModule = await import("./readerPagination.ts").catch(() => ({}));

test("changes ayah page boundaries when the available screen height changes", () => {
  assert.equal(
    typeof paginationModule.paginateAyahsByHeight,
    "function",
    "paginateAyahsByHeight should be exported",
  );

  const measuredAyahs = [
    { height: 120, apiPage: 1 },
    { height: 80, apiPage: 1 },
    { height: 200, apiPage: 2 },
    { height: 90, apiPage: 2 },
  ];

  assert.deepEqual(
    paginationModule
      .paginateAyahsByHeight(measuredAyahs, 190)
      .map(({ startIndex, endIndex }) => [startIndex, endIndex]),
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  );
  assert.deepEqual(
    paginationModule
      .paginateAyahsByHeight(measuredAyahs, 320)
      .map(({ startIndex, endIndex }) => [startIndex, endIndex]),
    [
      [0, 2],
      [2, 4],
    ],
  );
});

test("keeps an oversized ayah intact and carries API page metadata", () => {
  assert.equal(
    typeof paginationModule.paginateAyahsByHeight,
    "function",
    "paginateAyahsByHeight should be exported",
  );

  const pages = paginationModule.paginateAyahsByHeight(
    [
      { height: 420, apiPage: 293 },
      { height: 80, apiPage: 294 },
      { height: 90, apiPage: 294 },
    ],
    240,
  );

  assert.deepEqual(pages, [
    {
      startIndex: 0,
      endIndex: 1,
      measuredHeight: 420,
      apiPageStart: 293,
      apiPageEnd: 293,
    },
    {
      startIndex: 1,
      endIndex: 3,
      measuredHeight: 170,
      apiPageStart: 294,
      apiPageEnd: 294,
    },
  ]);
});

test("returns no reader pages when the surah has no measured ayahs", () => {
  assert.equal(
    typeof paginationModule.paginateAyahsByHeight,
    "function",
    "paginateAyahsByHeight should be exported",
  );

  assert.deepEqual(paginationModule.paginateAyahsByHeight([], 500), []);
});

test("clips the hidden measurement layer out of reader scroll overflow", () => {
  const readerSource = readFileSync(
    new URL("../app/quran/page.tsx", import.meta.url),
    "utf8",
  );

  assert.match(
    readerSource,
    /ref=\{pageMeasureRef\}[\s\S]*?className="[^"]*\bh-0\b[^"]*\boverflow-hidden\b[^"]*"/,
  );
});
