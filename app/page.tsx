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

const quickActions = [
  {
    icon: BookOpen,
    title: "Read Quran",
    description: "Continue from where you left off",
    href: "/quran",
  },
  {
    icon: Headphones,
    title: "Listen to Quran",
    description: "Recitations from top reciters",
    href: "/audio",
  },
  {
    icon: MessageSquare,
    title: "Ask For Tafsir",
    description: "Understand any verse instantly",
    href: "/chat-assistant",
  },
  {
    icon: Bookmark,
    title: "Bookmarks",
    description: "Return to your saved verses",
    href: "/bookmarks",
  },
];

const bookmarks = [
  {
    surah: "Al-Baqarah",
    verse: 255,
    preview: "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ",
  },
  {
    surah: "Al-Kahf",
    verse: 10,
    preview: "إِذْ أَوَى ٱلْفِتْيَةُ إِلَى ٱلْكَهْفِ",
  },
  {
    surah: "Ar-Rahman",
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

function formatTime12(time: string) {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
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
    <div className="min-h-full bg-[var(--surface-canvas)] px-6 py-8">
      <div className="max-w-[1280px] mx-auto space-y-8">
        {/* Continue Your Journey + Prayer Times */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-[var(--surface-card)] rounded-[24px] border border-[var(--border-subtle)] p-7 md:p-8">
            <span className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] tracking-wide">
              CONTINUE YOUR JOURNEY
            </span>
            <h2 className="mt-3 font-['Plus_Jakarta_Sans',_sans-serif] text-3xl font-semibold text-[var(--text-primary)]">
              Surah Al-Kahf
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">Verse 23</p>

            <div className="mt-8">
              <div className="h-[3px] rounded-full bg-[var(--surface-muted)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--gold)]"
                  style={{ width: "62%" }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)]">
                <span>62% completed</span>
                <span>8 min remaining</span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-3">
                <Link
                  href="/quran"
                  className="px-5 py-2.5 rounded-full bg-[var(--gold)] text-[var(--accent-foreground)] text-sm font-semibold hover:brightness-105 transition-[filter]"
                >
                  Continue Reading
                </Link>
                <Link
                  href="/audio"
                  className="px-5 py-2.5 rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--surface-hover)]"
                >
                  Continue Listening
                </Link>
              </div>

              <div className="flex items-center gap-2">
                <button className="w-10 h-10 rounded-full border cursor-pointer border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--surface-hover)]">
                  <SkipBack size={16} />
                </button>
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="w-10 h-10 rounded-full bg-[var(--media-action)] cursor-pointer text-[var(--media-action-foreground)] flex items-center justify-center"
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button className="w-10 h-10 rounded-full border cursor-pointer border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--surface-hover)]">
                  <SkipForward size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Prayer Times */}
          <div className="bg-[var(--surface-card)] rounded-[24px] border border-[var(--border-subtle)] p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[var(--text-primary)]">
                Prayer Times
              </h3>
              <div className="flex items-center gap-1">
                {(Object.keys(countryConfig) as Country[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => selectCountry(c)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-sm cursor-pointer ${
                      country === c
                        ? "ring-1 ring-[var(--gold)] bg-[var(--surface-muted)]"
                        : "hover:bg-[var(--surface-hover)]"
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
                        isCurrent ? "bg-[var(--gold-soft)]" : ""
                      }`}
                    >
                      <span
                        className={`text-sm ${
                          isCurrent
                            ? "font-semibold text-[var(--gold-strong)]"
                            : "text-[var(--text-primary)]"
                        }`}
                      >
                        {p.name}
                      </span>
                      <span
                        className={`font-['JetBrains_Mono',_monospace] text-xs ${
                          isCurrent
                            ? "text-[var(--gold-strong)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {p.time ? formatTime12(p.time) : "--:--"}
                      </span>
                    </div>
                  );
                },
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
              <span className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] tracking-wide">
                NEXT PRAYER
              </span>
              <div className="mt-1 flex items-center justify-between">
                <span className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[var(--text-primary)]">
                  {status?.nextName ?? "—"}
                </span>
                <span className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--gold-strong)]">
                  {status ? `${status.remaining} Remaining` : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              href={action.href}
              className="bg-[var(--surface-card)] rounded-[20px] border border-[var(--border-subtle)] p-5 transition-all hover:border-[var(--gold-muted)] hover:-translate-y-0.5"
            >
              <action.icon size={20} className="text-[var(--gold)]" />
              <h3 className="mt-3 font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[var(--text-primary)]">
                {action.title}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {action.description}
              </p>
            </Link>
          ))}
        </div>

        {/* Bookmarks + Today's Verse */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-[var(--surface-card)] rounded-[24px] border border-[var(--border-subtle)] p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[var(--text-primary)]">
                Bookmarks
              </h3>
              <Link
                href="/bookmarks"
                className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--gold-strong)] hover:underline"
              >
                View All
              </Link>
            </div>
            {bookmarks.map((b) => (
              <div
                key={`${b.surah}-${b.verse}`}
                className="py-4 border-b border-[var(--border-subtle)] last:border-b-0"
              >
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {b.surah} · Verse {b.verse}
                </p>
                <p
                  dir="rtl"
                  className="mt-1 text-right text-sm text-[var(--text-secondary)] truncate"
                >
                  {b.preview}
                </p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2 bg-[var(--surface-card)] rounded-[24px] border border-[var(--border-subtle)] p-8">
            <span className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] tracking-wide">
              TODAY&apos;S VERSE
            </span>
            <p
              dir="rtl"
              className="mt-4 text-right text-2xl text-[var(--text-primary)]"
              style={{ fontFamily: "Amiri Quran", lineHeight: 2 }}
            >
              {dailyVerseText}
            </p>
            <p className="mt-3 text-sm text-[var(--text-secondary)] italic">
              &quot;Allah! There is no deity except Him, the Ever-Living, the
              Sustainer of existence.&quot; — Al-Baqarah 255
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button className="px-5 py-2.5 rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--surface-hover)] flex items-center gap-2">
                <MessageCircle size={16} />
                Read Tafsir
              </button>
              <button className="w-10 h-10 rounded-full border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--surface-hover)]">
                <Play size={16} />
              </button>
              <button className="w-10 h-10 rounded-full border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--surface-hover)]">
                <Share2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
