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

interface SurahListResponse {
  code: number;
  status: string;
  data: SurahSummary[];
}

interface QuranSearchResponse {
  code: number;
  status: string;
  data: {
    count: number;
    matches: QuranSearchMatch[];
  };
}

const API_BASE_URL = "https://api.alquran.cloud/v1";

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
): Promise<QuranSearchMatch[]> {
  const searchUrl = `${API_BASE_URL}/search/${encodeURIComponent(
    query,
  )}/all/en.sahih`;
  const response = await fetch(searchUrl, {
    cache: "no-store",
    signal,
  });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error("Failed to search the Quran");
  }

  const payload = (await response.json()) as QuranSearchResponse;
  return payload.data.matches;
}
