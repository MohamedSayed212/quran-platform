import { useEffect, useMemo, useRef, useState } from "react";
import { getQuran, Surah } from "@/lib/quran";
import type { PageAyah } from "@/types/quran";

// Loads the Quran, and owns everything about which real Mushaf page (1-604,
// taken straight from the API's ayah.page field) is currently shown.
export function useQuran() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("");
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

  // switching surah opens the Mushaf page that surah's first ayah is on
  const selectSurah = (number: number) => {
    const target = surahs.find((s) => s.number === number);
    const firstPage = target?.ayahs[0]?.page ?? 1;
    setCurrentPage(firstPage);
  };

  // every ayah in the whole Quran, flattened, with its surah info attached
  // (a Mushaf page can contain the end of one surah and the start of the next)
  const flatAyahs: PageAyah[] = useMemo(
    () =>
      surahs.flatMap((s) =>
        s.ayahs.map((a) => ({
          ...a,
          surahNumber: s.number,
          surahName: s.name,
          surahEnglishName: s.englishName,
        })),
      ),
    [surahs],
  );

  const totalPages = flatAyahs.length
    ? flatAyahs[flatAyahs.length - 1].page
    : 1;

  const jumpToPage = (e: React.FormEvent) => {
    e.preventDefault();
    const page = parseInt(pageInput, 10);
    if (!Number.isNaN(page) && page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
    setPageInput("");
  };

  // only the ayahs whose API `page` matches the current Mushaf page - this
  // recomputes only when the page or the data changes, not on every
  // unrelated re-render (e.g. the audio progress bar ticking)
  const pageAyahs = useMemo(
    () => flatAyahs.filter((a) => a.page === currentPage),
    [flatAyahs, currentPage],
  );

  // the surah shown at the top of the page / highlighted in the sidebar is
  // just whichever surah the current page's first ayah belongs to
  const activeSurahNumber = pageAyahs[0]?.surahNumber ?? 1;
  const surah = surahs.find((s) => s.number === activeSurahNumber);
  const verses = surah ? surah.ayahs : [];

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
  }, [currentPage]);

  return {
    surahs,
    loading,
    error,
    currentPage,
    setCurrentPage,
    pageInput,
    setPageInput,
    totalPages,
    pageAyahs,
    activeSurahNumber,
    surah,
    verses,
    selectSurah,
    jumpToPage,
    topRef,
  };
}
