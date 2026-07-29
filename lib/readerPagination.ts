export type MeasuredAyah = {
  height: number;
  apiPage: number;
};

export type ReaderPageRange = {
  startIndex: number;
  endIndex: number;
  measuredHeight: number;
  apiPageStart: number;
  apiPageEnd: number;
};

const getMeasuredHeight = (height: number) =>
  Number.isFinite(height) ? Math.max(0, height) : 0;

export const paginateAyahsByHeight = (
  measuredAyahs: readonly MeasuredAyah[],
  availableHeight: number,
): ReaderPageRange[] => {
  if (measuredAyahs.length === 0) return [];

  const pageHeight = Math.max(1, availableHeight);
  const pages: ReaderPageRange[] = [];
  let startIndex = 0;
  let measuredHeight = 0;

  const pushPage = (endIndex: number) => {
    pages.push({
      startIndex,
      endIndex,
      measuredHeight,
      apiPageStart: measuredAyahs[startIndex].apiPage,
      apiPageEnd: measuredAyahs[endIndex - 1].apiPage,
    });
  };

  measuredAyahs.forEach((ayah, index) => {
    const ayahHeight = getMeasuredHeight(ayah.height);

    if (index > startIndex && measuredHeight + ayahHeight > pageHeight) {
      pushPage(index);
      startIndex = index;
      measuredHeight = ayahHeight;
      return;
    }

    measuredHeight += ayahHeight;
  });

  pushPage(measuredAyahs.length);
  return pages;
};
