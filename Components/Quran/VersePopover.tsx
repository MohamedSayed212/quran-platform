// The Listen / Show Tafsir popover shown after clicking a verse. Used by both
// MushafView (inline, inside a continuous <span> paragraph) and VerseView
// (boxed, inside an absolutely-positioned card) - those two contexts need
// different wrapper tags and position classes, hence `variant`.
type VersePopoverProps = {
  variant: "inline" | "boxed";
  onListen: () => void;
  onTafsir: () => void;
  onClose: () => void;
};

export default function VersePopover({
  variant,
  onListen,
  onTafsir,
  onClose,
}: VersePopoverProps) {
  const Overlay = variant === "inline" ? "span" : "div";
  const Wrapper = variant === "inline" ? "span" : "div";
  const positionClassName =
    variant === "inline"
      ? "absolute z-30 top-full left-0 mt-2 flex flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2"
      : "absolute z-30 top-4 left-4 flex flex-col gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2";

  return (
    <>
      {/* invisible overlay: clicking outside the popover closes it */}
      <Overlay
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          onClose();
        }}
        className="fixed inset-0 z-20"
      />
      <Wrapper className={positionClassName}>
        <button
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            onListen();
          }}
          className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
        >
          Listen
        </button>
        <button
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            onTafsir();
          }}
          className="rounded-lg px-3 py-1.5 text-left font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-primary)] hover:bg-[var(--hover)]"
        >
          Show Tafsir
        </button>
      </Wrapper>
    </>
  );
}
