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

function normalizeChar(ch: string): string | null {
  const code = ch.codePointAt(0)!;
  if (isIgnorable(code)) return null;
  if (/\s/.test(ch)) return " ";
  if ("أإآٱ".includes(ch)) return "ا";
  return ch;
}

const BASMALA_SKELETON = Array.from(BASMALA)
  .map(normalizeChar)
  .filter((ch): ch is string => ch !== null && ch !== " ")
  .join("");

function matchBasmalaEnd(text: string): number | null {
  const chars = Array.from(text);
  let skeletonIndex = 0;
  let i = 0;
  for (; i < chars.length && skeletonIndex < BASMALA_SKELETON.length; i++) {
    const normalized = normalizeChar(chars[i]);
    if (normalized === null || normalized === " ") continue;
    if (normalized !== BASMALA_SKELETON[skeletonIndex]) return null;
    skeletonIndex++;
  }
  if (skeletonIndex < BASMALA_SKELETON.length) return null;

  while (i < chars.length) {
    const normalized = normalizeChar(chars[i]);
    if (normalized !== null && normalized !== " ") break;
    i++;
  }
  return chars.slice(0, i).join("").length;
}

export function stripBasmala(text: string): string {
  const end = matchBasmalaEnd(text);
  if (end === null) return text;
  const rest = text.slice(end);
  return rest.length > 0 ? rest : text;
}
