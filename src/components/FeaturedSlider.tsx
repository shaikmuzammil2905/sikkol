"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Calendar, Eye, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { ArticleRecord } from "@/lib/queries";
import { formatDateTime, formatViews, REGION_LABELS } from "@/lib/utils";

export function FeaturedSlider({ articles }: { articles: ArticleRecord[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (articles.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % articles.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [articles.length]);

  if (!articles || articles.length === 0) return null;

  const current = articles[index];
  const regionLabel = REGION_LABELS[current.region]?.en || current.category_name;

  return (
    <div className="relative rounded-xl overflow-hidden shadow-md bg-[#111111] group">
      <Link href={`/news/${current.slug}`} className="block relative aspect-[16/10] sm:aspect-[16/9] w-full">
        <img
          src={current.featured_image || "/images/news/coastal-srikakulam.svg"}
          alt={current.title}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        {/* Content overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-[#006B35] text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">
              <MapPin className="w-3 h-3 text-[#FFD000]" />
              {regionLabel}
            </span>
            <span className="bg-[#FFD000] text-[#111111] text-[11px] font-bold px-2 py-0.5 rounded-full">
              {current.category_name}
            </span>
          </div>

          <h2 className="font-telugu text-lg sm:text-2xl lg:text-[26px] font-extrabold text-white leading-snug line-clamp-2 drop-shadow">
            {current.title}
          </h2>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-3 text-xs text-white/85">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#FFD000]" />
                {formatDateTime(current.published_at)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-[#FFD000]" />
                {formatViews(current.views)} Views
              </span>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#00843D] hover:bg-[#006B35] text-white text-xs font-bold px-3.5 py-1.5 rounded-full border border-white/25 transition">
              Read More <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </Link>

      {/* Prev / Next arrows on hover */}
      {articles.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setIndex((i) => (i - 1 + articles.length) % articles.length)}
            aria-label="Previous featured story"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 hover:bg-[#006B35] text-white items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % articles.length)}
            aria-label="Next featured story"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 hover:bg-[#006B35] text-white items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Dots */}
      {articles.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:bottom-16 sm:translate-x-0 flex items-center gap-1.5 z-10">
          {articles.map((a, idx) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === index ? "w-5 bg-[#FFD000]" : "w-2 bg-white/50 hover:bg-white"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
