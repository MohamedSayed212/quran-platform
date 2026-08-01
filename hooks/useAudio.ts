import { useEffect, useState } from "react";

// Owns audio playback state. `currentPage` is only used to know when the
// Mushaf page changed so playback can stop and reset; `pageAyahsCount` bounds
// skip-next so it never points past the current page's last ayah.
export function useAudio(currentPage: number, pageAyahsCount: number) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingIndex, setPlayingIndex] = useState(0);
  const [progress, setProgress] = useState(0);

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

  // moving to a new page stops playback and resets progress. Done here
  // (during render, not in an effect) so it happens in the same render pass
  // instead of causing an extra one - the pattern React recommends for
  // "resetting state when a value changes".
  const [prevPage, setPrevPage] = useState(currentPage);
  if (currentPage !== prevPage) {
    setPrevPage(currentPage);
    setPlayingIndex(0);
    setIsPlaying(false);
    setProgress(0);
  }

  return {
    isPlaying,
    playingIndex,
    progress,
    playVerse,
    togglePlay: () => setIsPlaying((p) => !p),
    skipPrev: () => setPlayingIndex((i) => Math.max(0, i - 1)),
    skipNext: () =>
      setPlayingIndex((i) => Math.min(pageAyahsCount - 1, i + 1)),
  };
}
