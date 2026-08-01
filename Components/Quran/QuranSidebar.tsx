import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Surah } from "@/lib/quran";

type QuranSidebarProps = {
  surahs: Surah[];
  activeSurahNumber: number;
  onSelectSurah: (number: number) => void;
};

export default function QuranSidebar({
  surahs,
  activeSurahNumber,
  onSelectSurah,
}: QuranSidebarProps) {
  // search is a pure display filter local to this sidebar - nothing outside
  // it reads the query or the filtered list
  const [sidebarQuery, setSidebarQuery] = useState("");

  const filteredSurahs = useMemo(() => {
    const query = sidebarQuery.trim().toLowerCase();
    if (!query) return surahs;
    return surahs.filter(
      (s) =>
        s.englishName.toLowerCase().includes(query) ||
        s.name.includes(sidebarQuery.trim()) ||
        String(s.number) === query,
    );
  }, [surahs, sidebarQuery]);

  return (
    <aside className="w-[240px] shrink-0 h-screen border-r border-[var(--border)] flex flex-col">
      <div className="sticky top-0 p-2 mt-1 mb-1 z-10 bg-[var(--background)] pb-2">
        <div className="relative">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
          />
          <input
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder="Search surah..."
            className="w-full bg-[var(--surface)] border border-[var(--border)] rounded-full pl-8 pr-3 py-1.5 font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {filteredSurahs.map((item) => (
          <button
            key={item.number}
            onClick={() => onSelectSurah(item.number)}
            className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-[14px] text-left transition-colors ${
              item.number === activeSurahNumber
                ? "bg-[var(--verse-highlight)]"
                : "hover:bg-[var(--hover)]"
            }`}
          >
            <span className="font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--accent)] w-5 shrink-0">
              {item.number}
            </span>
            <span className="min-w-0">
              <span className="block text-sm text-[var(--text-primary)] truncate">
                {item.englishName}
              </span>
              <span className="block font-['JetBrains_Mono',_monospace] text-[11px] text-[var(--text-secondary)]">
                {item.ayahs.length} verses
              </span>
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}
