import { X } from "lucide-react";
import type { PageAyah } from "@/types/quran";

const tafsirSources = [
  { key: "sadi", label: "Al-Sa'di" },
  { key: "kathir", label: "Ibn Kathir" },
  { key: "muyassar", label: "Al-Muyassar" },
];

type TafsirSidebarProps = {
  tafsirOpen: boolean;
  tafsirVerseIndex: number;
  tafsirTab: string;
  pageAyahs: PageAyah[];
  onTabChange: (key: string) => void;
  onClose: () => void;
};

export default function TafsirSidebar({
  tafsirOpen,
  tafsirVerseIndex,
  tafsirTab,
  pageAyahs,
  onTabChange,
  onClose,
}: TafsirSidebarProps) {
  if (!tafsirOpen) return null;

  return (
    <aside className="w-[380px] shrink-0 h-full overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[var(--text-primary)]">
          Tafsir · Verse {pageAyahs[tafsirVerseIndex]?.numberInSurah}
        </h2>
        <button
          onClick={onClose}
          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex items-center gap-2 mb-6">
        {tafsirSources.map((source) => (
          <button
            key={source.key}
            onClick={() => onTabChange(source.key)}
            className={`px-3 py-1.5 rounded-full font-['JetBrains_Mono',_monospace] text-xs transition-colors ${
              tafsirTab === source.key
                ? "bg-[var(--hover)] text-[var(--text-primary)] font-semibold border border-[var(--border)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--hover)]"
            }`}
          >
            {source.label}
          </button>
        ))}
      </div>

      <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm leading-loose text-[var(--text-secondary)]">
        {tafsirSources.find((s) => s.key === tafsirTab)?.label} tafsir for
        this verse will appear here.
      </p>
    </aside>
  );
}
