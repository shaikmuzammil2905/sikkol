"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Zap, ChevronLeft, ChevronRight } from "lucide-react";
import type { BreakingNewsRecord } from "@/lib/queries";

export function BreakingTicker({ items }: { items: BreakingNewsRecord[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!items || items.length === 0) return null;

  const getHref = (item: BreakingNewsRecord) => {
    if (item.article_slug) return `/news/${item.article_slug}`;
    if (item.url) return item.url;
    return "/latest";
  };

  const prev = () => setActiveIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setActiveIndex((i) => (i + 1) % items.length);

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-xs overflow-hidden flex items-center">
      {/* Red BREAKING NEWS badge */}
      <div className="bg-[#D92D20] text-white px-2.5 sm:px-3.5 py-2 flex items-center gap-1.5 shrink-0 font-black text-[11px] sm:text-xs uppercase tracking-wider">
        <Zap className="w-3.5 h-3.5 fill-[#FFD000] text-[#FFD000]" />
        <span>BREAKING NEWS</span>
      </div>

      {/* Scrolling ticker on desktop, tappable single/scrolling item on mobile */}
      <div className="flex-1 min-w-0 overflow-hidden px-3 py-1.5 relative">
        <div className="hidden md:block overflow-hidden whitespace-nowrap">
          <div className="animate-ticker items-center gap-6">
            {[...items, ...items].map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                href={getHref(item)}
                className="font-telugu text-sm font-bold text-[#111111] hover:text-[#006B35] transition inline-flex items-center gap-4"
              >
                <span>{item.headline}</span>
                <span className="text-gray-300">|</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile: clean single active headline with tap to open */}
        <Link
          href={getHref(items[activeIndex])}
          className="md:hidden block font-telugu text-xs font-bold text-[#111111] truncate"
        >
          {items[activeIndex].headline}
        </Link>
      </div>

      {/* Controls */}
      <div className="flex items-center border-l border-gray-200 shrink-0">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous breaking news"
          className="p-2 text-gray-600 hover:text-[#006B35] hover:bg-gray-100 transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next breaking news"
          className="p-2 text-gray-600 hover:text-[#006B35] hover:bg-gray-100 transition border-l border-gray-200 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
