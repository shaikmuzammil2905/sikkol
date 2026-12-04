import Link from "next/link";
import { Newspaper } from "lucide-react";
import { getLatestArticles } from "@/lib/queries";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

export default async function LatestPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(Number(pageParam || 1), 1);
  const limit = 12;
  const offset = (page - 1) * limit;

  const articles = getLatestArticles(limit, offset);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 space-y-5">
      <div className="bg-[#006B35] text-white rounded-xl p-4 sm:p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
          <Newspaper className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black">
            Latest News <span className="font-telugu text-[#FFD000]">(తాజా వార్తలు)</span>
          </h1>
          <p className="text-xs sm:text-sm text-white/90">
            Real-time news updates from Srikakulam, Andhra Pradesh &amp; India
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>

      <div className="flex items-center justify-between pt-2">
        {page > 1 ? (
          <Link
            href={`/latest?page=${page - 1}`}
            className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm font-bold"
          >
            Previous
          </Link>
        ) : (
          <span />
        )}
        {articles.length === limit && (
          <Link
            href={`/latest?page=${page + 1}`}
            className="px-4 py-2 rounded-lg bg-[#006B35] text-white text-sm font-bold"
          >
            Load More
          </Link>
        )}
      </div>
    </div>
  );
}
