import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Eye, PlayCircle } from "lucide-react";
import { getVideoBySlug, getVideos, getWebsiteSettings } from "@/lib/queries";
import { extractYouTubeId, formatDateTime, formatViews } from "@/lib/utils";
import { ShareButtons } from "@/components/ShareButtons";
import { NewsImage } from "@/components/NewsImage";

export const dynamic = "force-dynamic";

export default async function VideoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const video = getVideoBySlug(slug);
  if (!video || !video.is_published) notFound();

  const settings = getWebsiteSettings();
  const related = getVideos(undefined, 6).filter((v) => v.id !== video.id);
  const ytId = extractYouTubeId(video.youtube_url);
  const videoUrl = `${settings.website_url.replace(/\/$/, "")}/videos/${video.slug}`;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="bg-[#006B35] text-white text-xs font-bold px-3 py-1 rounded-full">
              {video.category_name}
            </span>
            <span className="bg-[#FFD000] text-[#111111] text-xs font-black px-2.5 py-0.5 rounded-full">
              UNCUT VIDEO
            </span>
          </div>

          <h1 className="font-telugu text-xl sm:text-2xl font-extrabold text-[#111111] leading-snug">
            {video.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#006B35]" />
              {formatDateTime(video.published_at)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-[#006B35]" />
              {formatViews(video.views)} Views
            </span>
          </div>

          {/* Player */}
          <div className="aspect-video rounded-xl overflow-hidden bg-black">
            {ytId ? (
              <iframe
                src={`https://www.youtube.com/embed/${ytId}`}
                title={video.title}
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : video.video_file_url ? (
              <video controls className="w-full h-full" poster={video.thumbnail_url}>
                <source src={video.video_file_url} />
              </video>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white text-sm">
                Video source unavailable
              </div>
            )}
          </div>

          {video.description && (
            <p className="font-telugu text-sm sm:text-base text-gray-700 leading-relaxed">
              {video.description}
            </p>
          )}

          <ShareButtons title={video.title} url={videoUrl} />
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h2 className="text-base font-extrabold text-[#111111] border-b border-gray-100 pb-2 mb-3">
              More UNCUT Videos
            </h2>
            <div className="space-y-3">
              {related.map((v) => (
                <Link
                  key={v.id}
                  href={`/videos/${v.slug}`}
                  className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0 group"
                >
                  <div className="relative w-24 h-14 rounded overflow-hidden shrink-0 bg-gray-900">
                    <NewsImage
                      src={v.thumbnail_url}
                      alt={v.title}
                      category="video"
                      className="w-full h-full object-cover"
                    />
                    <PlayCircle className="w-5 h-5 text-white absolute inset-0 m-auto z-10" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-telugu text-xs sm:text-sm font-bold text-[#111111] group-hover:text-[#006B35] line-clamp-2">
                      {v.title}
                    </h3>
                    <span className="text-[11px] text-gray-500">{v.duration}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
