"use client";

import React from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import type { BreakingNewsRecord } from "@/lib/queries";

export function BreakingTicker({ items }: { items: BreakingNewsRecord[] }) {
  if (!items || items.length === 0) return null;

  const getHref = (item: BreakingNewsRecord) => {
    if (item.article_slug) return `/news/${item.article_slug}`;
    if (item.url) return item.url;
    return "/latest";
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-xs overflow-hidden flex items-center">
      {/* Compact Red BREAKING NEWS badge */}
      <div className="bg-[#D92D20] text-white px-2 sm:px-3 py-1.5 flex items-center gap-1 shrink-0 font-black text-[10px] sm:text-xs uppercase tracking-wide">
        <Zap className="w-3 h-3 fill-[#FFD000] text-[#FFD000] shrink-0" />
        <span>BREAKING NEWS</span>
      </div>

      {/* Continuously auto-scrolling headlines on both mobile and desktop */}
      <div className="flex-1 min-w-0 overflow-hidden px-2.5 sm:px-3 py-1">
        <div className="overflow-hidden whitespace-nowrap">
          <div className="animate-ticker items-center gap-5 sm:gap-6">
            {[...items, ...items].map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                href={getHref(item)}
                className="font-telugu text-xs sm:text-sm font-bold text-[#111111] hover:text-[#006B35] transition inline-flex items-center gap-4"
              >
                <span>{item.headline}</span>
                <span className="text-gray-300">|</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
