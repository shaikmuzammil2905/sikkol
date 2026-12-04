import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, Globe } from "lucide-react";
import { getArticlesByRegion, getLatestArticles } from "@/lib/queries";
import { REGION_LABELS } from "@/lib/utils";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

export default async function RegionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const info = REGION_LABELS[slug];
  if (!info) notFound();

  const page = Math.max(Number(pageParam || 1), 1);
  const limit = 12;
  const offset = (page - 1) * limit;

  const articles = getArticlesByRegion(slug, limit, offset);
  const latest = getLatestArticles(5);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 space-y-5">
      <div className="bg-[#006B35] text-white rounded-xl p-4 sm:p-6 shadow-xs flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
          {slug === "national" ? <Globe className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black">
            {info.en} News <span className="font-telugu text-[#FFD000]">({info.te})</span>
          </h1>
          <p className="text-xs sm:text-sm text-white/90 mt-0.5">
            Latest news and updates from {info.en}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-4">
          {articles.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
              No articles available for this region yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {articles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            {page > 1 ? (
              <Link
                href={`/region/${slug}?page=${page - 1}`}
                className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm font-bold"
              >
                Previous
              </Link>
            ) : (
              <span />
            )}
            {articles.length === limit && (
              <Link
                href={`/region/${slug}?page=${page + 1}`}
                className="px-4 py-2 rounded-lg bg-[#006B35] text-white text-sm font-bold"
              >
                Load More
              </Link>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h2 className="text-base font-extrabold text-[#111111] border-b border-gray-100 pb-2 mb-3">
              Latest News
            </h2>
            <div className="space-y-3">
              {latest.map((item) => (
                <Link
                  key={item.id}
                  href={`/news/${item.slug}`}
                  className="block font-telugu text-sm font-bold text-[#111111] hover:text-[#006B35] line-clamp-2 pb-2 border-b border-gray-100 last:border-0 last:pb-0"
                >
                  {item.title}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
