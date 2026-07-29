export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean;
}

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  ayahs: Ayah[];
}

export interface QuranResponse {
  code: number;
  status: string;
  data: {
    surahs: Surah[];
  };
}

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface QuranSearchMatch {
  number: number;
  text: string;
  numberInSurah: number;
  edition: {
    identifier: string;
    language: string;
    name: string;
    englishName: string;
    type: string;
  };
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    revelationType: string;
  };
}

export interface QuranSearchResults {
  count: number;
  matches: QuranSearchMatch[];
}

interface QuranEdition {
  identifier: string;
  language: string;
  name: string;
  englishName: string;
  type: string;
}

interface SurahListResponse {
  code: number;
  status: string;
  data: SurahSummary[];
}

interface QuranSearchResponse {
  code: number;
  status: string;
  data: QuranSearchResults;
}

interface SearchableQuranResponse {
  code: number;
  status: string;
  data: {
    edition: QuranEdition;
    surahs: Surah[];
  };
}

const API_BASE_URL = "https://api.alquran.cloud/v1";
const ARABIC_TEXT_PATTERN = /\p{Script=Arabic}/u;

const normalizeArabicText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{Script=Arabic}\p{N}]+/gu, " ")
    .trim();

const getEditDistance = (left: string, right: string) => {
  const previousRow = Array.from(
    { length: right.length + 1 },
    (_, index) => index,
  );

  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    let diagonal = previousRow[0];
    previousRow[0] = leftIndex;

    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const above = previousRow[rightIndex];
      const substitutionCost =
        left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;

      previousRow[rightIndex] = Math.min(
        previousRow[rightIndex] + 1,
        previousRow[rightIndex - 1] + 1,
        diagonal + substitutionCost,
      );
      diagonal = above;
    }
  }

  return previousRow[right.length];
};

const getArabicPhraseScore = (query: string, text: string) => {
  if (text.includes(query)) return 0;

  const queryWords = query.split(" ");
  const textWords = text.split(" ");
  if (queryWords.length < 2 || textWords.length < queryWords.length) {
    return null;
  }

  let bestScore: number | null = null;

  for (
    let startIndex = 0;
    startIndex <= textWords.length - queryWords.length;
    startIndex += 1
  ) {
    let score = 0;
    let isMatch = true;

    for (let wordIndex = 0; wordIndex < queryWords.length; wordIndex += 1) {
      const queryWord = queryWords[wordIndex];
      const textWord = textWords[startIndex + wordIndex];
      const distance = getEditDistance(queryWord, textWord);
      const allowedDistance = queryWord.length >= 3 ? 1 : 0;

      if (distance > allowedDistance) {
        isMatch = false;
        break;
      }

      score += distance;
    }

    if (isMatch && (bestScore === null || score < bestScore)) {
      bestScore = score;
    }
  }

  return bestScore;
};

const searchArabicQuranAyahs = async (
  query: string,
  signal?: AbortSignal,
): Promise<QuranSearchResults> => {
  const response = await fetch(`${API_BASE_URL}/quran/quran-simple-clean`, {
    cache: "force-cache",
    signal,
  });

  if (!response.ok) {
    throw new Error("Failed to load the searchable Arabic Quran");
  }

  const payload = (await response.json()) as SearchableQuranResponse;
  const normalizedQuery = normalizeArabicText(query);

  const rankedMatches = payload.data.surahs.flatMap((surah) =>
    surah.ayahs.flatMap((ayah) => {
      const score = getArabicPhraseScore(
        normalizedQuery,
        normalizeArabicText(ayah.text),
      );

      if (score === null) return [];

      return [
        {
          score,
          match: {
            number: ayah.number,
            text: ayah.text,
            numberInSurah: ayah.numberInSurah,
            edition: payload.data.edition,
            surah: {
              number: surah.number,
              name: surah.name,
              englishName: surah.englishName,
              englishNameTranslation: surah.englishNameTranslation,
              revelationType: surah.revelationType,
            },
          },
        },
      ];
    }),
  );

  rankedMatches.sort(
    (left, right) =>
      left.score - right.score ||
      left.match.number - right.match.number,
  );

  return {
    count: rankedMatches.length,
    matches: rankedMatches.map(({ match }) => match),
  };
};

export async function getQuran(): Promise<QuranResponse> {
  const response = await fetch(`${API_BASE_URL}/quran/quran-uthmani`, {
    cache: "force-cache",
  });
  if (!response.ok) {
    throw new Error("Failed to fetch Quran");
  }
  return response.json();
}

export async function getSurahList(
  signal?: AbortSignal,
): Promise<SurahSummary[]> {
  const response = await fetch(`${API_BASE_URL}/surah`, {
    cache: "force-cache",
    signal,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch the surah list");
  }

  const payload = (await response.json()) as SurahListResponse;
  return payload.data;
}

export async function searchQuranAyahs(
  query: string,
  signal?: AbortSignal,
): Promise<QuranSearchResults> {
  if (ARABIC_TEXT_PATTERN.test(query)) {
    return searchArabicQuranAyahs(query, signal);
  }

  const searchUrl = `${API_BASE_URL}/search/${encodeURIComponent(query)}`;
  const response = await fetch(searchUrl, {
    cache: "no-store",
    signal,
  });

  if (response.status === 404) {
    return {
      count: 0,
      matches: [],
    };
  }

  if (!response.ok) {
    throw new Error("Failed to search the Quran");
  }

  const payload = (await response.json()) as QuranSearchResponse;
  return payload.data;
}
