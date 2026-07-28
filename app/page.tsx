"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  BookOpen,
  Headphones,
  Sparkles,
  Bookmark,
  MessageCircle,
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
    icon: Sparkles,
    title: "Ask AI",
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

export default function Home() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="min-h-full bg-[#F9F7F2] px-6 py-10">
      <div className="max-w-[1100px] mx-auto space-y-10">
        {/* Continue Your Journey */}
        <div className="bg-white rounded-[24px] border border-[#ECEAE4] p-8 md:p-10">
          <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] tracking-wide">
            CONTINUE YOUR JOURNEY
          </span>
          <h2 className="mt-3 font-['Plus_Jakarta_Sans',_sans-serif] text-3xl font-semibold text-[#1A1A1A]">
            Surah Al-Kahf
          </h2>
          <p className="mt-1 text-sm text-[#706F6C]">Verse 23</p>

          <div className="mt-10">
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

          <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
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

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              href={action.href}
              className="bg-white rounded-[20px] border border-[#ECEAE4] p-6 transition-all hover:-translate-y-1 hover:border-[#D4AF37]"
            >
              <action.icon size={22} className="text-[#D4AF37]" />
              <h3 className="mt-4 font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A]">
                {action.title}
              </h3>
              <p className="mt-1 text-sm text-[#706F6C]">
                {action.description}
              </p>
            </Link>
          ))}
        </div>

        {/* Bookmarks + Today's Verse */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-white rounded-[24px] border border-[#ECEAE4] p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-['Plus_Jakarta_Sans',_sans-serif] font-semibold text-[#1A1A1A]">
                Bookmarks
              </h3>
              <Link
                href="/bookmarks"
                className="font-['JetBrains_Mono',_monospace] text-xs text-[#8B6F1E] hover:underline"
              >
                View All
              </Link>
            </div>
            {bookmarks.map((b) => (
              <div
                key={`${b.surah}-${b.verse}`}
                className="py-4 border-b border-[#ECEAE4] last:border-b-0"
              >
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
            ))}
          </div>

          <div className="lg:col-span-2 bg-white rounded-[24px] border border-[#ECEAE4] p-8">
            <span className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] tracking-wide">
              TODAY&apos;S VERSE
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

            <div className="mt-6 flex items-center gap-3">
              <button className="px-5 py-2.5 rounded-full border border-[#ECEAE4] text-[#1A1A1A] text-sm font-semibold hover:bg-[#F0EEE7] flex items-center gap-2">
                <MessageCircle size={16} />
                Read Tafsir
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
