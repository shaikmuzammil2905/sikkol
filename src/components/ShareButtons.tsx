"use client";

import React, { useState } from "react";
import { Share2, Check, Copy, MessageCircle, Facebook, Send } from "lucide-react";

export function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 py-3 border-y border-gray-200">
      <span className="text-xs sm:text-sm font-bold text-gray-700 inline-flex items-center gap-1.5 mr-1">
        <Share2 className="w-4 h-4 text-[#006B35]" /> Share:
      </span>

      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:opacity-90 transition"
      >
        <MessageCircle className="w-4 h-4" />
      </a>

      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="w-9 h-9 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:opacity-90 transition"
      >
        <Facebook className="w-4 h-4" />
      </a>

      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        className="w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center text-sm font-bold hover:opacity-90 transition"
      >
        𝕏
      </a>

      <a
        href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Telegram"
        className="w-9 h-9 rounded-full bg-[#0088CC] text-white flex items-center justify-center hover:opacity-90 transition"
      >
        <Send className="w-4 h-4" />
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="h-9 px-3 rounded-full bg-gray-100 hover:bg-gray-200 text-[#111111] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-[#00843D]" /> Copied
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" /> Copy Link
          </>
        )}
      </button>
    </div>
  );
}
