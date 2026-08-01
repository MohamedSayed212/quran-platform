type QuranNavigationProps = {
  currentPage: number;
  totalPages: number;
  pageInput: string;
  onPrev: () => void;
  onNext: () => void;
  onPageInputChange: (value: string) => void;
  onJumpToPage: (e: React.FormEvent) => void;
};

export default function QuranNavigation({
  currentPage,
  totalPages,
  pageInput,
  onPrev,
  onNext,
  onPageInputChange,
  onJumpToPage,
}: QuranNavigationProps) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
      <button
        onClick={onPrev}
        disabled={currentPage === 1}
        className="px-4 py-1.5 rounded-full border border-[var(--border)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)] disabled:opacity-40 disabled:hover:bg-transparent"
      >
        &lt;
      </button>

      <span className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)]">
        Page {currentPage} of {totalPages}
      </span>

      <button
        onClick={onNext}
        disabled={currentPage === totalPages}
        className="px-4 py-1.5 rounded-full border border-[var(--border)] font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)] disabled:opacity-40 disabled:hover:bg-transparent"
      >
        &gt;
      </button>
    </div>
  );
}
