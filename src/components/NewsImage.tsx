"use client";

import React, { useState } from "react";

const FALLBACK_BY_CATEGORY: Record<string, string> = {
  politics: "/images/news/ap-politics.jpg",
  crime: "/images/news/crime-police.jpg",
  agriculture: "/images/news/agriculture-farmers.svg",
  weather: "/images/news/weather-rain.jpg",
  jobs: "/images/news/jobs-youth.svg",
  sports: "/images/news/cricket-sports.jpg",
  srikakulam: "/images/news/coastal-srikakulam.jpg",
  "andhra-pradesh": "/images/news/ap-secretariat.svg",
  national: "/images/news/parliament-india.jpg",
  video: "/images/news/video-interview.svg",
};

export function getFallbackImage(category?: string, region?: string): string {
  if (category && FALLBACK_BY_CATEGORY[category.toLowerCase()]) {
    return FALLBACK_BY_CATEGORY[category.toLowerCase()];
  }
  if (region && FALLBACK_BY_CATEGORY[region.toLowerCase()]) {
    return FALLBACK_BY_CATEGORY[region.toLowerCase()];
  }
  return "/images/news/coastal-srikakulam.jpg";
}

export function NewsImage({
  src,
  alt,
  category,
  region,
  className = "w-full h-full object-cover",
  loading = "lazy",
}: {
  src?: string | null;
  alt: string;
  category?: string;
  region?: string;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  const fallback = getFallbackImage(category, region);
  const [imgSrc, setImgSrc] = useState<string>(src && src.trim() ? src : fallback);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative w-full h-full bg-gray-200 overflow-hidden">
      {!loaded && (
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
      )}
      <img
        src={imgSrc}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (imgSrc !== fallback) {
            setImgSrc(fallback);
          } else {
            setLoaded(true);
          }
        }}
        className={`${className} transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
