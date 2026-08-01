"use client";
import { useContext, useEffect, useState } from "react";
import { ReadingModeContext } from "@/Components/AppShell";
import { arabicFonts } from "@/app/fonts";
import { useQuran } from "@/hooks/useQuran";
import { useAudio } from "@/hooks/useAudio";
import { useTafsir } from "@/hooks/useTafsir";
import QuranSidebar from "@/Components/Quran/QuranSidebar";
import QuranHeader from "@/Components/Quran/QuranHeader";
import QuranToolbar from "@/Components/Quran/QuranToolbar";
import MushafView from "@/Components/Quran/MushafView";
import VerseView from "@/Components/Quran/VerseView";
import QuranNavigation from "@/Components/Quran/QuranNavigation";
import AudioPlayer from "@/Components/Quran/AudioPlayer";
import TafsirSidebar from "@/Components/Quran/TafsirSidebar";

export default function QuranPage() {
  const { readingMode: focusMode, setReadingMode: setFocusMode } =
    useContext(ReadingModeContext);

  const {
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
  } = useQuran();

  const [readingMode, setReadingMode] = useState<"mushaf" | "verse">("mushaf");
  const [fontSize, setFontSize] = useState(35);
  const [arabicFont, setArabicFont] = useState(arabicFonts[0].value);

  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const [popoverIndex, setPopoverIndex] = useState<number | null>(null);

  const {
    isPlaying,
    playingIndex,
    progress,
    playVerse,
    togglePlay,
    skipPrev,
    skipNext,
  } = useAudio(currentPage, pageAyahs.length);

  const {
    tafsirOpen,
    tafsirVerseIndex,
    tafsirTab,
    setTafsirTab,
    openTafsir: openTafsirPanel,
    closeTafsir: closeTafsirPanel,
  } = useTafsir(currentPage);

  // selecting "Show Tafsir" also closes the verse popover
  const openTafsir = (index: number) => {
    openTafsirPanel(index);
    setPopoverIndex(null);
  };

  // closing the Tafsir panel should also clear the highlighted verse
  const closeTafsir = () => {
    closeTafsirPanel();
    setSelectedVerse(null);
  };

  // clicking a verse just selects it and opens its popover (no auto Tafsir)
  const selectVerse = (index: number) => {
    setSelectedVerse(index);
    setPopoverIndex(index);
  };

  // clicking away from the popover clears both the popover and the highlight
  const clearSelection = () => {
    setSelectedVerse(null);
    setPopoverIndex(null);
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

  // moving to a new page clears anything pointing at the old page's verses.
  // Done here (during render, not in an effect) so it happens in the same
  // render pass instead of causing an extra one - the pattern React
  // recommends for "resetting state when a value changes".
  const [prevPage, setPrevPage] = useState(currentPage);
  if (currentPage !== prevPage) {
    setPrevPage(currentPage);
    setSelectedVerse(null);
    setPopoverIndex(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-[var(--background)] font-['JetBrains_Mono',_monospace] text-sm text-[var(--text-secondary)]">
        Loading the Quran...
      </div>
    );
  }

  if (error || !surah) {
    return (
      <div className="flex items-center justify-center h-full bg-[var(--background)] font-['JetBrains_Mono',_monospace] text-sm text-[var(--text-secondary)]">
        Could not load the Quran. Please try again later.
      </div>
    );
  }

  return (
    <div className="flex bg-[var(--background)] h-screen overflow-hidden">
      {!focusMode && (
        <QuranSidebar
          surahs={surahs}
          activeSurahNumber={activeSurahNumber}
          onSelectSurah={selectSurah}
        />
      )}

      <div className="flex-1 flex flex-col overflow-y-auto">
        <div
          className="flex-1 px-6 pt-16 pb-32"
          onClick={(e) => {
            if (e.target === e.currentTarget) clearSelection();
          }}
        >
          <div
            ref={topRef}
            className="w-full max-w-[800px] mx-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) clearSelection();
            }}
          >
            <QuranHeader
              surah={surah}
              versesCount={verses.length}
              arabicFont={arabicFont}
            />

            <QuranToolbar
              readingMode={readingMode}
              onReadingModeChange={setReadingMode}
              fontSize={fontSize}
              onFontSizeChange={setFontSize}
              arabicFont={arabicFont}
              onArabicFontChange={setArabicFont}
              focusMode={focusMode}
              onToggleFocusMode={() => setFocusMode(!focusMode)}
            />

            {readingMode === "mushaf" ? (
              <MushafView
                pageAyahs={pageAyahs}
                selectedVerse={selectedVerse}
                popoverIndex={popoverIndex}
                arabicFont={arabicFont}
                fontSize={fontSize}
                onSelectVerse={selectVerse}
                onListen={playVerse}
                onTafsir={openTafsir}
                onClosePopover={clearSelection}
              />
            ) : (
              <VerseView
                pageAyahs={pageAyahs}
                selectedVerse={selectedVerse}
                popoverIndex={popoverIndex}
                arabicFont={arabicFont}
                fontSize={fontSize}
                onSelectVerse={selectVerse}
                onListen={playVerse}
                onTafsir={openTafsir}
                onClosePopover={clearSelection}
              />
            )}

            <QuranNavigation
              currentPage={currentPage}
              totalPages={totalPages}
              pageInput={pageInput}
              onPrev={() => setCurrentPage((p) => p - 1)}
              onNext={() => setCurrentPage((p) => p + 1)}
              onPageInputChange={setPageInput}
              onJumpToPage={jumpToPage}
            />
          </div>
        </div>

        <AudioPlayer
          focusMode={focusMode}
          activeVerse={activeVerse}
          isPlaying={isPlaying}
          playingIndex={playingIndex}
          progress={progress}
          pageAyahs={pageAyahs}
          onPlayVerse={playVerse}
          onTogglePlay={togglePlay}
          onSkipPrev={skipPrev}
          onSkipNext={skipNext}
        />
      </div>

      <TafsirSidebar
        tafsirOpen={tafsirOpen}
        tafsirVerseIndex={tafsirVerseIndex}
        tafsirTab={tafsirTab}
        pageAyahs={pageAyahs}
        onTabChange={setTafsirTab}
        onClose={closeTafsir}
      />
    </div>
  );
}
