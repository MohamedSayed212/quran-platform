import { Surah } from "@/lib/quran";

type QuranHeaderProps = {
  surah: Surah;
  versesCount: number;
  arabicFont: string;
};

export default function QuranHeader({
  surah,
  versesCount,
  arabicFont,
}: QuranHeaderProps) {
  return (
    <div className="text-center">
      <h1
        dir="rtl"
        className="text-4xl font-semibold text-[var(--quran-text)]"
        style={{ fontFamily: arabicFont }}
      >
        {surah.name}
      </h1>
      <p className="mt-2 font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] tracking-wide">
        {surah.englishName.toUpperCase()} · {versesCount} VERSES
      </p>
    </div>
  );
}
