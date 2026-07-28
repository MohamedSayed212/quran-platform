"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  MessageCircle,
  Copy,
  Share2,
  Bookmark,
  Sparkles,
} from "lucide-react";

const recentlyRead = [
  { surah: "Al-Kahf", verse: "Verse 23" },
  { surah: "Ya-Sin", verse: "Verse 12" },
  { surah: "Al-Mulk", verse: "Verse 5" },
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

const reciters = [
  { name: "Mishary Rashid Alfasy", lastListened: "2 days ago" },
  { name: "Abdul Rahman Al-Sudais", lastListened: "5 days ago" },
  { name: "Yasser Al-Dosari", lastListened: "1 week ago" },
];

const listeningHistory = [
  { surah: "Al-Kahf", progress: "18 / 110 verses" },
  { surah: "Al-Mulk", progress: "30 / 30 verses" },
];

const dailyVerseText =
  "ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ";

export default function Home() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="min-h-full bg-[#F9F7F2] px-6 py-10">
      <div className="max-w-[1200px] mx-auto space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[24px] border border-[#ECEAE4] p-10 flex flex-col justify-between">
            <div>
              <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] tracking-wide">
                LAST READ
              </span>
              <h2 className="mt-4 font-['Plus_Jakarta_Sans',_sans-serif] text-3xl font-semibold text-[#1A1A1A]">
                Surah Al-Kahf
              </h2>
              <p className="mt-1 text-sm text-[#706F6C]">Verse 23</p>
            </div>

            <div className="mt-12">
              <div className="h-[3px] rounded-full bg-[#F0EEE7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D4AF37]"
                  style={{ width: "62%" }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C]">
                <span>62% completed</span>
                <span>8 min remaining</span>
              </div>
            </div>

            <div className="mt-9 flex items-center justify-between">
              <div className="flex gap-3">
                <Link
                  href="/quran"
                  className="px-5 py-2.5 rounded-full bg-[#D4AF37] text-[#1A1A1A] text-sm font-semibold"
                >
                  Continue Reading
                </Link>
                <Link
                  href="/audio"
                  className="px-5 py-2.5 rounded-full border border-[#ECEAE4] text-[#1A1A1A] text-sm font-semibold hover:bg-[#F0EEE7]"
                >
                  Continue Listening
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

          <div className="bg-white rounded-[24px] border border-[#ECEAE4] p-6 flex flex-col justify-between">
            <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A]">
              Reading Progress
            </h3>

            <div className="mt-4 h-2 rounded-full bg-[#F0EEE7] overflow-hidden">
              <div className="h-full bg-[#D4AF37]" style={{ width: "73%" }} />
            </div>
            <div className="mt-3 flex items-center justify-between font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C]">
              <span>Juz 22</span>
              <span>73%</span>
              <span>Juz 23</span>
            </div>

            <div className="mt-6 pt-4 border-t border-[#ECEAE4] flex items-center justify-between">
              <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C]">
                Days Read This Week
              </span>
              <span className="text-sm font-semibold text-[#1A1A1A]">
                5 / 7
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[24px] border border-[#ECEAE4] p-8">
            <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] tracking-wide">
              DAILY VERSE
            </span>
            <p
              dir="rtl"
              className="mt-4 text-right text-2xl text-[#1A1A1A]"
              style={{ fontFamily: "Amiri Quran", lineHeight: 2 }}
            >
              {dailyVerseText}
            </p>
            <p className="mt-3 text-sm text-[#706F6C] italic">
              &quot;Allah! There is no deity except Him, the Ever-Living, the
              Sustainer of existence.&quot; — Al-Baqarah 255
            </p>

            <div className="mt-6 flex items-center gap-5">
              <button className="text-[#706F6C] hover:text-[#8B6F1E]">
                <MessageCircle size={18} />
              </button>
              <button className="text-[#706F6C] hover:text-[#8B6F1E]">
                <Play size={18} />
              </button>
              <button
                onClick={() => navigator.clipboard.writeText(dailyVerseText)}
                className="text-[#706F6C] hover:text-[#8B6F1E]"
              >
                <Copy size={18} />
              </button>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ text: dailyVerseText });
                  } else {
                    navigator.clipboard.writeText(dailyVerseText);
                  }
                }}
                className="text-[#706F6C] hover:text-[#8B6F1E]"
              >
                <Share2 size={18} />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[24px] border border-[#ECEAE4] p-6 flex flex-col justify-between">
            <div>
              <Sparkles size={20} className="text-[#D4AF37]" />
              <h3 className="mt-3 font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A]">
                Ask about any verse...
              </h3>
              <p className="mt-2 text-sm text-[#706F6C]">
                &quot;What is the meaning of Ayah 255?&quot;
              </p>
            </div>
            <Link
              href="/ai-assistant"
              className="mt-6 flex items-center justify-center px-5 py-2.5 rounded-full bg-[#1A1A1A] text-white text-sm font-semibold"
            >
              Ask AI
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[24px] border border-[#ECEAE4] p-6">
            <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A] mb-2">
              Recently Read
            </h3>
            {recentlyRead.map((item) => (
              <div
                key={item.surah}
                className="flex items-center justify-between py-4 border-b border-[#ECEAE4] last:border-b-0"
              >
                <div>
                  <p className="text-sm font-semibold text-[#1A1A1A]">
                    {item.surah}
                  </p>
                  <p className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C]">
                    {item.verse}
                  </p>
                </div>
                <Link
                  href="/quran"
                  className="font-['JetBrains_Mono',_monospace] text-xs text-[#8B6F1E] hover:underline"
                >
                  Continue
                </Link>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-[24px] border border-[#ECEAE4] p-6">
            <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A] mb-2">
              Popular Reciters
            </h3>
            {reciters.map((r) => (
              <div
                key={r.name}
                className="flex items-center gap-3 py-3 border-b border-[#ECEAE4] last:border-b-0"
              >
                <div className="w-10 h-10 rounded-full bg-[#D4AF37] flex items-center justify-center text-white text-sm font-semibold shrink-0">
                  {r.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1A1A1A] truncate">
                    {r.name}
                  </p>
                  <p className="font-['JetBrains_Mono',_monospace] text-[11px] text-[#706F6C]">
                    Listened {r.lastListened}
                  </p>
                </div>
                <button className="w-8 h-8 rounded-full border border-[#ECEAE4] flex items-center justify-center text-[#1A1A1A] hover:bg-[#F0EEE7]">
                  <Play size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[24px] border border-[#ECEAE4] p-6">
            <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A] mb-2">
              Bookmarks
            </h3>
            {bookmarks.map((b) => (
              <div
                key={`${b.surah}-${b.verse}`}
                className="flex items-center justify-between gap-4 py-4 border-b border-[#ECEAE4] last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1A1A1A]">
                    {b.surah} · Verse {b.verse}
                  </p>
                  <p
                    dir="rtl"
                    className="mt-1 text-right text-sm text-[#706F6C] truncate"
                  >
                    {b.preview}
                  </p>
                </div>
                <Bookmark
                  size={16}
                  className="text-[#8B6F1E] shrink-0 fill-current"
                />
              </div>
            ))}
          </div>

          <div className="bg-white rounded-[24px] border border-[#ECEAE4] p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A] mb-3">
                Listening History
              </h3>
              {listeningHistory.map((h) => (
                <div
                  key={h.surah}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-sm text-[#1A1A1A]">{h.surah}</span>
                  <span className="font-['JetBrains_Mono',_monospace] text-[11px] text-[#706F6C]">
                    {h.progress}
                  </span>
                </div>
              ))}
            </div>
            <Link
              href="/audio"
              className="mt-4 flex items-center justify-center px-5 py-2.5 rounded-full border border-[#ECEAE4] text-[#1A1A1A] text-sm font-semibold hover:bg-[#F0EEE7]"
            >
              Continue Listening
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
