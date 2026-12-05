import Link from "next/link";
import { Clock, Eye, User } from "lucide-react";
import type { ArticleRecord } from "@/lib/queries";
import { formatRelativeTime, formatViews } from "@/lib/utils";
import { NewsImage } from "./NewsImage";

export function NewsCard({ article }: { article: ArticleRecord }) {
  return (
    <Link
      href={`/news/${article.slug}`}
      className="group bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs hover:shadow-md hover:border-[#00843D] transition flex flex-row sm:flex-col"
    >
      <div className="w-32 sm:w-full h-24 sm:h-auto sm:aspect-[16/10] shrink-0 bg-gray-100 overflow-hidden relative">
        <NewsImage
          src={article.featured_image}
          alt={article.title}
          category={article.category_slug}
          region={article.region}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <span className="hidden sm:inline-block absolute top-2.5 left-2.5 bg-[#006B35] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow z-10">
          {article.category_name}
        </span>
      </div>

      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between min-w-0 gap-1.5">
        <div>
          <span className="sm:hidden inline-block text-[10px] font-bold text-[#006B35] uppercase tracking-wide mb-0.5">
            {article.category_name}
          </span>
          <h3 className="font-telugu text-sm sm:text-base font-bold text-[#111111] group-hover:text-[#006B35] line-clamp-2 leading-snug">
            {article.title}
          </h3>
          {article.summary && (
            <p className="hidden sm:line-clamp-2 font-telugu text-xs text-gray-600 mt-1.5 leading-relaxed">
              {article.summary}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 pt-1">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#00843D]" />
            {formatRelativeTime(article.published_at)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye className="w-3 h-3 text-[#00843D]" />
            {formatViews(article.views)} Views
          </span>
          <span className="hidden sm:inline-flex items-center gap-1">
            <User className="w-3 h-3 text-[#00843D]" />
            {article.reporter_name}
          </span>
        </div>
      </div>
    </Link>
  );
}
