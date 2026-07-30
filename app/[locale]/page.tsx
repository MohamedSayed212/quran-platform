"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  BookOpen,
  Headphones,
  Bookmark,
  MessageCircle,
  MessageSquare,
  Share2,
} from "lucide-react";
import { useI18n } from "@/Components/I18nProvider";

const quickActions = [
  {
    icon: BookOpen,
    titleKey: "dashboard.actions.readQuranTitle",
    descriptionKey: "dashboard.actions.readQuranDesc",
    href: "/quran",
  },
  {
    icon: Headphones,
    titleKey: "dashboard.actions.listenQuranTitle",
    descriptionKey: "dashboard.actions.listenQuranDesc",
    href: "/audio",
  },
  {
    icon: MessageSquare,
    titleKey: "dashboard.actions.askTafsirTitle",
    descriptionKey: "dashboard.actions.askTafsirDesc",
    href: "/chat-assistant",
  },
  {
    icon: Bookmark,
    titleKey: "dashboard.actions.bookmarksTitle",
    descriptionKey: "dashboard.actions.bookmarksDesc",
    href: "/bookmarks",
  },
];

const bookmarks = [
  {
    surahEn: "Al-Baqarah",
    surahAr: "البقرة",
    verse: 255,
    preview: "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ",
  },
  {
    surahEn: "Al-Kahf",
    surahAr: "الكهف",
    verse: 10,
    preview: "إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ",
  },
  {
    surahEn: "Ar-Rahman",
    surahAr: "الرحمن",
    verse: 13,
    preview: "فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ",
  },
];

const dailyVerseText =
  "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ";

const countryConfig = {
  egypt: { flag: "🇪🇬", city: "Cairo", country: "Egypt", method: 5 },
  saudi: { flag: "🇸🇦", city: "Riyadh", country: "Saudi Arabia", method: 4 },
};

type Country = keyof typeof countryConfig;

// These stay in English: they are keys into the Aladhan API timings object.
// Display names come from the dictionary (prayers.*).
const PRAYER_NAMES = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;

async function fetchPrayerTimes(country: Country) {
  const { city, country: countryName, method } = countryConfig[country];
  const res = await fetch(
    `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(
      city,
    )}&country=${encodeURIComponent(countryName)}&method=${method}`,
  );
  const { data } = await res.json();
  return PRAYER_NAMES.map((name) => ({
    name,
    time: data.timings[name].split(" ")[0],
  }));
}

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function formatTime12(time: string, am: string, pm: string) {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? pm : am;
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${pad(m)} ${period}`;
}

function getPrayerStatus(times: { name: string; time: string }[], now: Date) {
  const todayTimes = times.map((t) => {
    const [h, m] = t.time.split(":").map(Number);
    const date = new Date(now);
    date.setHours(h, m, 0, 0);
    return { ...t, date };
  });

  let current = todayTimes[todayTimes.length - 1];
  let next = todayTimes.find((t) => t.date > now);

  if (next) {
    const index = todayTimes.indexOf(next);
    current =
      index === 0 ? todayTimes[todayTimes.length - 1] : todayTimes[index - 1];
  } else {
    const tomorrowFajr = new Date(todayTimes[0].date);
    tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
    next = { ...todayTimes[0], date: tomorrowFajr };
  }

  const diffMs = next.date.getTime() - now.getTime();
  const hours = Math.floor(diffMs / 3_600_000);
  const minutes = Math.floor((diffMs % 3_600_000) / 60_000);
  const seconds = Math.floor((diffMs % 60_000) / 1000);

  return {
    currentName: current.name,
    nextName: next.name,
    remaining: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
  };
}

function getStoredCountry(): Country {
  if (typeof window === "undefined") return "egypt";
  const saved = localStorage.getItem("prayerCountry");
  return saved === "egypt" || saved === "saudi" ? saved : "egypt";
}

export default function Home() {
  const { locale, t } = useI18n();
  const [isPlaying, setIsPlaying] = useState(false);
  const [country, setCountry] = useState<Country>(getStoredCountry);
  const [now, setNow] = useState<Date | null>(null);
  const [times, setTimes] = useState<{ name: string; time: string }[] | null>(
    null,
  );

  useEffect(() => {
    const raf = requestAnimationFrame(() => setNow(new Date()));
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchPrayerTimes(country).then((result) => {
      if (!cancelled) setTimes(result);
    });
    return () => {
      cancelled = true;
    };
  }, [country]);

  const selectCountry = (c: Country) => {
    setCountry(c);
    localStorage.setItem("prayerCountry", c);
  };

  const status = now && times ? getPrayerStatus(times, now) : null;

  return (
    <div className="min-h-full bg-[#F9F7F2] px-6 py-8">
      <div className="max-w-[1280px] mx-auto space-y-8">
        {/* Continue Your Journey + Prayer Times */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[24px] border border-[#ECEAE4] p-7 md:p-8">
            <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] tracking-wide">
              {t("dashboard.continueJourney")}
            </span>
            <h2 className="mt-3 font-['Plus_Jakarta_Sans',_sans-serif] text-3xl font-semibold text-[#1A1A1A]">
              {t("dashboard.journeySurah")}
            </h2>
            <p className="mt-1 text-sm text-[#706F6C]">
              {t("dashboard.verseLabel", { n: 23 })}
            </p>

            <div className="mt-8">
              <div className="h-[3px] rounded-full bg-[#F0EEE7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D4AF37]"
                  style={{ width: "62%" }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C]">
                <span>{t("dashboard.completed", { percent: 62 })}</span>
                <span>{t("dashboard.minRemaining", { min: 8 })}</span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-3">
                <Link
                  href={`/${locale}/quran`}
                  className="px-5 py-2.5 rounded-full bg-[#D4AF37] text-[#1A1A1A] text-sm font-semibold"
                >
                  {t("dashboard.continueReading")}
                </Link>
                <Link
                  href={`/${locale}/audio`}
                  className="px-5 py-2.5 rounded-full border border-[#ECEAE4] text-[#1A1A1A] text-sm font-semibold hover:bg-[#F0EEE7]"
                >
                  {t("dashboard.continueListening")}
                </Link>
              </div>

              <div className="flex items-center gap-2">
                <button className="w-10 h-10 rounded-full border cursor-pointer border-[#ECEAE4] flex items-center justify-center text-[#1A1A1A] hover:bg-[#F0EEE7]">
                  <SkipBack size={16} />
                </button>
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="w-10 h-10 rounded-full bg-[#575757] cursor-pointer text-white flex items-center justify-center"
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button className="w-10 h-10 rounded-full border cursor-pointer border-[#ECEAE4] flex items-center justify-center text-[#1A1A1A] hover:bg-[#F0EEE7]">
                  <SkipForward size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Prayer Times */}
          <div className="bg-white rounded-[24px] border border-[#ECEAE4] p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A]">
                {t("dashboard.prayerTimes")}
              </h3>
              <div className="flex items-center gap-1">
                {(Object.keys(countryConfig) as Country[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => selectCountry(c)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-sm cursor-pointer ${
                      country === c
                        ? "ring-1 ring-[#D4AF37] bg-[#F0EEE7]"
                        : "hover:bg-[#F0EEE7]"
                    }`}
                  >
                    {countryConfig[c].flag}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              {(times ?? PRAYER_NAMES.map((name) => ({ name, time: "" }))).map(
                (p) => {
                  const isCurrent = status?.currentName === p.name;
                  return (
                    <div
                      key={p.name}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg ${
                        isCurrent ? "bg-[#FBF3DC]" : ""
                      }`}
                    >
                      <span
                        className={`text-sm ${
                          isCurrent
                            ? "font-semibold text-[#8B6F1E]"
                            : "text-[#1A1A1A]"
                        }`}
                      >
                        {t(`prayers.${p.name}`)}
                      </span>
                      <span
                        className={`font-['JetBrains_Mono',_monospace] text-xs ${
                          isCurrent ? "text-[#8B6F1E]" : "text-[#706F6C]"
                        }`}
                      >
                        {p.time
                          ? formatTime12(
                              p.time,
                              t("prayers.am"),
                              t("prayers.pm"),
                            )
                          : "--:--"}
                      </span>
                    </div>
                  );
                },
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-[#ECEAE4]">
              <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] tracking-wide">
                {t("dashboard.nextPrayer")}
              </span>
              <div className="mt-1 flex items-center justify-between">
                <span className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A]">
                  {status ? t(`prayers.${status.nextName}`) : "—"}
                </span>
                <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#8B6F1E]">
                  {status
                    ? t("dashboard.remaining", { time: status.remaining })
                    : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.titleKey}
              href={`/${locale}${action.href}`}
              className="bg-white rounded-[20px] border border-[#ECEAE4] p-5 transition-all   hover:border-[#bca249]"
            >
              <action.icon size={20} className="text-[#D4AF37]" />
              <h3 className="mt-3 font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A]">
                {t(action.titleKey)}
              </h3>
              <p className="mt-1 text-sm text-[#706F6C]">
                {t(action.descriptionKey)}
              </p>
            </Link>
          ))}
        </div>

        {/* Bookmarks + Today's Verse */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-white rounded-[24px] border border-[#ECEAE4] p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A]">
                {t("dashboard.bookmarks")}
              </h3>
              <Link
                href={`/${locale}/bookmarks`}
                className="font-['JetBrains_Mono',_monospace] text-xs text-[#8B6F1E] hover:underline"
              >
                {t("dashboard.viewAll")}
              </Link>
            </div>
            {bookmarks.map((b) => (
              <div
                key={`${b.surahEn}-${b.verse}`}
                className="py-4 border-b border-[#ECEAE4] last:border-b-0"
              >
                <p className="text-sm font-semibold text-[#1A1A1A]">
                  {t("dashboard.bookmarkVerse", {
                    surah: locale === "ar" ? b.surahAr : b.surahEn,
                    n: b.verse,
                  })}
                </p>
                <p
                  dir="rtl"
                  className="mt-1 text-right text-sm text-[#706F6C] truncate"
                >
                  {b.preview}
                </p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2 bg-white rounded-[24px] border border-[#ECEAE4] p-8">
            <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] tracking-wide">
              {t("dashboard.todaysVerse")}
            </span>
            <p
              dir="rtl"
              className="mt-4 text-right text-2xl text-[#1A1A1A]"
              style={{ fontFamily: "Amiri Quran", lineHeight: 2 }}
            >
              {dailyVerseText}
            </p>
            <p className="mt-3 text-sm text-[#706F6C] italic">
              {t("dashboard.dailyVerseCaption")}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button className="px-5 py-2.5 rounded-full border border-[#ECEAE4] text-[#1A1A1A] text-sm font-semibold hover:bg-[#F0EEE7] flex items-center gap-2">
                <MessageCircle size={16} />
                {t("dashboard.readTafsir")}
              </button>
              <button className="w-10 h-10 rounded-full border border-[#ECEAE4] flex items-center justify-center text-[#1A1A1A] hover:bg-[#F0EEE7]">
                <Play size={16} />
              </button>
              <button className="w-10 h-10 rounded-full border border-[#ECEAE4] flex items-center justify-center text-[#1A1A1A] hover:bg-[#F0EEE7]">
                <Share2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
