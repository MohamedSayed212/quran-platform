import { arabicFonts } from "@/app/fonts";

type QuranToolbarProps = {
  readingMode: "mushaf" | "verse";
  onReadingModeChange: (mode: "mushaf" | "verse") => void;
  fontSize: number;
  onFontSizeChange: (updater: (size: number) => number) => void;
  arabicFont: string;
  onArabicFontChange: (value: string) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
};

export default function QuranToolbar({
  readingMode,
  onReadingModeChange,
  onFontSizeChange,
  arabicFont,
  onArabicFontChange,
  focusMode,
  onToggleFocusMode,
}: QuranToolbarProps) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3 opacity-80">
      <div className="inline-flex items-center gap-1 bg-[var(--surface)] rounded-full p-1">
        {(["mushaf", "verse"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => onReadingModeChange(mode)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
              readingMode === mode
                ? "bg-[var(--hover)] text-[var(--text-primary)] font-semibold"
                : "text-[var(--text-secondary)]"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                readingMode === mode
                  ? "bg-[var(--accent)]"
                  : "border border-[var(--text-secondary)]"
              }`}
            />
            {mode === "mushaf" ? "Mushaf View" : "Verse View"}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)]">
        Font Size
        <button
          onClick={() => onFontSizeChange((f) => Math.max(20, f - 2))}
          className="w-6 h-6 rounded-full border border-[var(--border)] flex items-center justify-center hover:bg-[var(--hover)]"
        >
          -
        </button>
        <button
          onClick={() => onFontSizeChange((f) => Math.min(48, f + 2))}
          className="w-6 h-6 rounded-full border border-[var(--border)] flex items-center justify-center hover:bg-[var(--hover)]"
        >
          +
        </button>
      </div>

      <select
        value={arabicFont}
        onChange={(e) => onArabicFontChange(e.target.value)}
        className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] bg-transparent border border-[var(--border)] rounded-full px-3 py-1.5 outline-none"
      >
        {arabicFonts.map((font) => (
          <option key={font.value} value={font.value}>
            {font.label}
          </option>
        ))}
      </select>

      <button
        onClick={onToggleFocusMode}
        className={`px-3 py-1.5 rounded-full border border-[var(--border)] font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
          focusMode
            ? "bg-[var(--accent)] text-[var(--on-accent)]"
            : "text-[var(--text-secondary)] hover:bg-[var(--hover)]"
        }`}
      >
        Reading Mode
      </button>
    </div>
  );
}
