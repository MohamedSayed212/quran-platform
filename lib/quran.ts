export interface QuranResponse {
  code: number;
  status: string;
  data: {
    surahs: {
      number: number;
      name: string;
      english_name: string;
      englishNameTranslation: string;
      revelationType: string;
      ayahs: {
        number: number;
        text: string;
        numberInSurah: number;
        juz: number;
        manzil: number;
        page: number;
        ruku: number;
        hizbQurater: number;
        sajda: boolean;
      }[];
    }[];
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
