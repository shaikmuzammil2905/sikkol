import Link from "next/link";
import { Play, PlayCircle } from "lucide-react";
import { getActiveCategories, getVideos } from "@/lib/queries";
import { formatRelativeTime, formatViews } from "@/lib/utils";
import { NewsImage } from "@/components/NewsImage";

export const dynamic = "force-dynamic";

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const categories = getActiveCategories();
  const videos = getVideos(category || undefined, 24);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 space-y-5">
      {/* Header */}
      <div className="bg-[#006B35] text-white rounded-xl p-4 sm:p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-[#FF0000] flex items-center justify-center shrink-0">
            <Play className="w-5 h-5 fill-white text-white" />
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-black">
              Video / <span className="text-[#FFD000]">UNCUT</span>
            </h1>
            <p className="text-xs sm:text-sm text-white/90">
              UNCUT interviews, exclusive ground coverage &amp; Telugu video news
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <Link
          href="/videos"
          className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap border ${
            !category
              ? "bg-[#FFD000] text-[#111111] border-[#FFD000]"
              : "bg-white text-[#111111] border-gray-200 hover:border-[#00843D]"
          }`}
        >
          All Videos
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/videos?category=${cat.slug}`}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap border ${
              category === cat.slug
                ? "bg-[#FFD000] text-[#111111] border-[#FFD000]"
                : "bg-white text-[#111111] border-gray-200 hover:border-[#00843D]"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Video Grid */}
      {videos.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
          No videos found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {videos.map((v) => (
            <Link
              key={v.id}
              href={`/videos/${v.slug}`}
              className="group bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs hover:shadow-md hover:border-[#00843D] transition flex flex-col"
            >
              <div className="relative aspect-video bg-gray-900 overflow-hidden">
                <NewsImage
                  src={v.thumbnail_url}
                  alt={v.title}
                  category="video"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#FF0000] text-white flex items-center justify-center shadow-lg">
                    <PlayCircle className="w-6 h-6 fill-white text-[#FF0000]" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 bg-black/85 text-white text-xs font-bold px-2 py-0.5 rounded">
                  {v.duration || "05:00"}
                </span>
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                <h2 className="font-telugu text-sm sm:text-base font-bold text-[#111111] group-hover:text-[#006B35] line-clamp-2 leading-snug">
                  {v.title}
                </h2>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className="font-semibold text-[#00843D]">{v.category_name}</span>
                  <span>
                    {formatViews(v.views)} Views • {formatRelativeTime(v.published_at)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
