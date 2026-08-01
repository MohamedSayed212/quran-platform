import { useState } from "react";
import Link from "next/link";
import { Play, Pause, SkipBack, SkipForward, Repeat1 } from "lucide-react";
import type { PageAyah } from "@/types/quran";

type AudioPlayerProps = {
  focusMode: boolean;
  activeVerse: number | null;
  isPlaying: boolean;
  playingIndex: number;
  progress: number;
  pageAyahs: PageAyah[];
  onPlayVerse: (index: number) => void;
  onTogglePlay: () => void;
  onSkipPrev: () => void;
  onSkipNext: () => void;
};

export default function AudioPlayer({
  focusMode,
  activeVerse,
  isPlaying,
  playingIndex,
  progress,
  pageAyahs,
  onPlayVerse,
  onTogglePlay,
  onSkipPrev,
  onSkipNext,
}: AudioPlayerProps) {
  const [speed, setSpeed] = useState(1);
  const [repeat, setRepeat] = useState(false);

  return (
    <div
      className={`fixed bottom-0 left-[240px] right-0 z-50 bg-[var(--surface)] border-t border-[var(--border)] px-6 py-4 ${
        focusMode ? "hidden" : ""
      }`}
    >
      {activeVerse !== null && (
        <div className="flex items-center justify-center gap-3 pb-3 mb-3 border-b border-[var(--border)]">
          <button
            onClick={() => onPlayVerse(activeVerse)}
            className="px-4 py-1.5 rounded-full border border-[var(--border)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
          >
            Listen
          </button>
          <Link
            href="/chat-assistant"
            className="px-4 py-1.5 rounded-full bg-[var(--accent)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--on-accent)]"
          >
            Ask Chat
          </Link>
        </div>
      )}

      <div className="flex items-center gap-6">
        <div className="min-w-[160px] flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-[var(--accent)]" />
          <div className="min-w-0">
            <p className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] truncate">
              Mishary Al-Afasy
            </p>
            <p className="font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--text-secondary)] truncate">
              Verse {pageAyahs[playingIndex]?.numberInSurah}
            </p>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center gap-2">
          <div className="flex items-center gap-6">
            <button
              onClick={onSkipPrev}
              className="text-[var(--text-primary)] hover:text-[var(--accent)]"
            >
              <SkipBack size={18} />
            </button>
            <button
              onClick={onTogglePlay}
              className="w-10 h-10 rounded-full bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center"
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              onClick={onSkipNext}
              className="text-[var(--text-primary)] hover:text-[var(--accent)]"
            >
              <SkipForward size={18} />
            </button>
          </div>

          <div className="w-full max-w-md h-1 rounded-full bg-[var(--border)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="min-w-[160px] flex items-center justify-end gap-4">
          <button
            onClick={() => setRepeat((r) => !r)}
            className={
              repeat
                ? "text-[var(--accent)]"
                : "text-[var(--text-secondary)] hover:text-[var(--accent)]"
            }
          >
            <Repeat1 size={18} />
          </button>
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] bg-transparent border border-[var(--border)] rounded-full px-2 py-1 outline-none"
          >
            <option value={1}>1x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2x</option>
          </select>
        </div>
      </div>
    </div>
  );
}
