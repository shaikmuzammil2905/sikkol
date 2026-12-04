import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getActiveCategories,
  getArticlesByCategorySlug,
  getCategoryBySlug,
  getLatestArticles,
} from "@/lib/queries";
import { CategoryIcon } from "@/components/CategoryIcon";
import { NewsCard } from "@/components/NewsCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return { title: "Category Not Found" };
  return {
    title: cat.seo_title || `${cat.name} (${cat.name_te}) News`,
    description: cat.seo_description || cat.description,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(Number(pageParam || 1), 1);
  const limit = 12;
  const offset = (page - 1) * limit;

  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const categories = getActiveCategories();
  const articles = getArticlesByCategorySlug(slug, limit, offset);
  const latest = getLatestArticles(5);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 space-y-5">
      {/* Category Header */}
      <div className="bg-[#006B35] text-white rounded-xl p-4 sm:p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
            <CategoryIcon icon={category.icon} className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black">
              {category.name}{" "}
              {category.name_te && (
                <span className="font-telugu text-[#FFD000]">({category.name_te})</span>
              )}
            </h1>
            {category.description && (
              <p className="font-telugu text-xs sm:text-sm text-white/90 mt-1">
                {category.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Pills (Mobile + Desktop) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((c) => {
          const active = c.slug === slug;
          return (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap border transition ${
                active
                  ? "bg-[#FFD000] text-[#111111] border-[#FFD000]"
                  : "bg-white text-[#111111] border-gray-200 hover:border-[#00843D]"
              }`}
            >
              {c.name}
            </Link>
          );
        })}
      </div>

      {/* Articles Grid + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-4">
          {articles.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
              No articles published in this category yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {articles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between pt-2">
            {page > 1 ? (
              <Link
                href={`/category/${slug}?page=${page - 1}`}
                className="px-4 py-2 rounded-lg bg-white border border-gray-200 text-sm font-bold hover:border-[#006B35]"
              >
                Previous
              </Link>
            ) : (
              <span />
            )}
            {articles.length === limit && (
              <Link
                href={`/category/${slug}?page=${page + 1}`}
                className="px-4 py-2 rounded-lg bg-[#006B35] text-white text-sm font-bold hover:bg-[#00843D]"
              >
                Load More
              </Link>
            )}
          </div>
        </div>

        {/* Sidebar */}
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
