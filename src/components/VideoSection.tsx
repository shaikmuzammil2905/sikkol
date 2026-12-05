"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Play, ChevronLeft, ChevronRight, ArrowRight, PlayCircle } from "lucide-react";
import type { VideoRecord } from "@/lib/queries";
import { formatRelativeTime, formatViews } from "@/lib/utils";
import { NewsImage } from "./NewsImage";

export function VideoSection({ videos }: { videos: VideoRecord[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!videos || videos.length === 0) return null;

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = dir === "left" ? -320 : 320;
    scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <section className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="bg-[#006B35] text-white px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2 font-black text-base sm:text-lg">
          <span className="w-6 h-6 rounded bg-[#FF0000] flex items-center justify-center">
            <Play className="w-3.5 h-3.5 fill-white text-white" />
          </span>
          <span>Video /</span>
          <span className="text-[#FFD000]">UNCUT</span>
        </div>
        <Link
          href="/videos"
          className="text-xs sm:text-sm font-bold text-white hover:text-[#FFD000] inline-flex items-center gap-1 transition"
        >
          View All Videos <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Video Cards Carousel on Desktop, 2-col Grid / Scroll on Mobile */}
      <div className="relative p-3 sm:p-4">
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Scroll videos left"
          className="hidden md:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow-md border border-gray-200 items-center justify-center text-[#111111] hover:bg-[#006B35] hover:text-white transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollRef}
          className="grid grid-cols-2 md:flex md:overflow-x-auto gap-3 sm:gap-4 no-scrollbar scroll-smooth"
        >
          {videos.map((v) => (
            <Link
              key={v.id}
              href={`/videos/${v.slug}`}
              className="group md:w-[270px] shrink-0 flex flex-col bg-white rounded-lg overflow-hidden border border-gray-100 hover:border-[#00843D] transition"
            >
              <div className="relative aspect-video bg-gray-900 overflow-hidden">
                <NewsImage
                  src={v.thumbnail_url}
                  alt={v.title}
                  category="video"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-[#FF0000] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                    <PlayCircle className="w-5 h-5 fill-white text-[#FF0000]" />
                  </div>
                </div>
                <span className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                  {v.duration || "05:00"}
                </span>
              </div>
              <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                <h3 className="font-telugu text-xs sm:text-sm font-bold text-[#111111] group-hover:text-[#006B35] line-clamp-2 leading-snug">
                  {v.title}
                </h3>
                <div className="flex items-center justify-between text-[11px] text-gray-500">
                  <span className="text-[#00843D] font-semibold">{v.category_name}</span>
                  <span>
                    {formatViews(v.views)} • {formatRelativeTime(v.published_at)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Scroll videos right"
          className="hidden md:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white shadow-md border border-gray-200 items-center justify-center text-[#111111] hover:bg-[#006B35] hover:text-white transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
