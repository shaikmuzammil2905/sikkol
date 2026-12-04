import Link from "next/link";
import { Search } from "lucide-react";
import { searchArticles } from "@/lib/queries";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();
  const results = trimmed ? searchArticles(trimmed, 30) : [];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 space-y-5">
      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 space-y-3">
        <h1 className="text-xl sm:text-2xl font-black text-[#006B35] flex items-center gap-2">
          <Search className="w-5 h-5" /> Search News
        </h1>
        <form action="/search" method="GET" className="flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={trimmed}
            placeholder="Search Telugu headlines, English keywords, or categories..."
            className="flex-1 border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#00843D]"
          />
          <button
            type="submit"
            className="bg-[#006B35] hover:bg-[#00843D] text-white px-5 py-2.5 rounded-lg text-sm font-bold cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {trimmed ? (
        <div className="space-y-4">
          <div className="text-sm text-gray-600">
            Found <strong className="text-[#111111]">{results.length}</strong> results for{" "}
            <strong className="text-[#006B35]">&ldquo;{trimmed}&rdquo;</strong>
          </div>
          {results.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
              No matching articles found. Try another Telugu or English keyword, or browse{" "}
              <Link href="/categories" className="text-[#006B35] font-bold underline">
                Categories
              </Link>
              .
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
          Enter a keyword above to search across all SIKKOL EXPRESS articles.
        </div>
      )}
    </div>
  );
}
