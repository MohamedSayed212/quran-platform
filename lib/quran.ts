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

export async function getQuran(): Promise<QuranResponse> {
  const response = await fetch(
    "https://api.alquran.cloud/v1/quran/quran-uthmani",
    {
      cache: "force-cache",
    },
  );
  if (!response.ok) {
    throw new Error("Failed to fetch Quran");
  }
  return response.json();
}
