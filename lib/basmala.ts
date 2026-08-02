export const BASMALA = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

function isIgnorable(code: number): boolean {
  return (
    (code >= 0x0610 && code <= 0x061a) || // Quranic annotation signs
    (code >= 0x064b && code <= 0x065f) || // Arabic diacritics (harakat, shadda, sukun...)
    code === 0x0670 || // superscript alef
    (code >= 0x06d6 && code <= 0x06ed) || // Quranic annotation/small marks
    code === 0x0640 || // tatweel
    (code >= 0x200b && code <= 0x200f) || // zero-width / directional marks
    (code >= 0x202a && code <= 0x202e) || // directional formatting
    code === 0xfeff // BOM
  );
}

// Reduces a UTF-16 code unit to the bare code point used for comparison:
// diacritics/invisible marks become null, whitespace becomes a plain space,
// and every alef variant (hamza above/below, madda, wasla) counts as plain
// alef. Never touches or reconstructs the original string.
function normalizeCode(code: number): number | null {
  if (isIgnorable(code)) return null;
  if (code === 0x09 || code === 0x0a || code === 0x0d || code === 0x20) return 0x20;
  if (code === 0x0623 || code === 0x0625 || code === 0x0622 || code === 0x0671) return 0x0627;
  return code;
}

function buildSkeleton(str: string): number[] {
  const skeleton: number[] = [];
  for (let i = 0; i < str.length; i++) {
    const normalized = normalizeCode(str.charCodeAt(i));
    if (normalized !== null && normalized !== 0x20) skeleton.push(normalized);
  }
  return skeleton;
}

const BASMALA_SKELETON = buildSkeleton(BASMALA);

// Finds where the Basmala ends inside `text` by scanning code units with a
// plain index - no split(), Array.from(), spread, or per-character mapping
// ever touches the ayah text itself, so the string reaching the DOM is
// always an untouched, contiguous slice of the original.
function matchBasmalaEnd(text: string): number | null {
  let skeletonIndex = 0;
  let i = 0;
  for (; i < text.length && skeletonIndex < BASMALA_SKELETON.length; i++) {
    const normalized = normalizeCode(text.charCodeAt(i));
    if (normalized === null || normalized === 0x20) continue;
    if (normalized !== BASMALA_SKELETON[skeletonIndex]) return null;
    skeletonIndex++;
  }
  if (skeletonIndex < BASMALA_SKELETON.length) return null;

  while (i < text.length) {
    const normalized = normalizeCode(text.charCodeAt(i));
    if (normalized !== null && normalized !== 0x20) break;
    i++;
  }
  return i;
}

// Strips a leading Basmala from an ayah's text so it can be shown once,
// separately, above the ayah - matching how a real Mushaf prints it.
// Returns the text unchanged if it doesn't start with the Basmala, or if the
// ayah IS just the Basmala itself (Al-Fatiha's first ayah), since there is
// nothing left to show as a separate verse in that case.
export function stripBasmala(text: string): string {
  const end = matchBasmalaEnd(text);
  if (end === null) return text;
  const rest = text.slice(end);
  return rest.length > 0 ? rest : text;
}
