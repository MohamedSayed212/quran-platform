import { useState } from "react";

// Owns the Tafsir panel's own state. `currentPage` is only used to know when
// the Mushaf page changed so the panel can close. Closing the popover
// (openTafsir) and clearing the highlighted verse (closeTafsir) are cross-
// cutting concerns owned by the caller (page.tsx), which composes them
// alongside the functions returned here.
export function useTafsir(currentPage: number) {
  const [tafsirOpen, setTafsirOpen] = useState(false);
  const [tafsirVerseIndex, setTafsirVerseIndex] = useState(0);
  const [tafsirTab, setTafsirTab] = useState("sadi");

  const openTafsir = (index: number) => {
    setTafsirVerseIndex(index);
    setTafsirOpen(true);
  };

  const closeTafsir = () => {
    setTafsirOpen(false);
  };

  // moving to a new page closes the panel. Done here (during render, not in
  // an effect) so it happens in the same render pass instead of causing an
  // extra one - the pattern React recommends for "resetting state when a
  // value changes".
  const [prevPage, setPrevPage] = useState(currentPage);
  if (currentPage !== prevPage) {
    setPrevPage(currentPage);
    setTafsirOpen(false);
    setTafsirVerseIndex(0);
  }

  return {
    tafsirOpen,
    tafsirVerseIndex,
    tafsirTab,
    setTafsirTab,
    openTafsir,
    closeTafsir,
  };
}
