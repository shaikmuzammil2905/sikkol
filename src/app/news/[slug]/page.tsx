import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { User, Calendar, Eye, ArrowRight } from "lucide-react";
import {
  getArticleBySlug,
  getArticleImages,
  getLatestArticles,
  getRelatedArticles,
  getWebsiteSettings,
} from "@/lib/queries";
import { extractYouTubeId, formatDateTime, formatViews } from "@/lib/utils";
import { ShareButtons } from "@/components/ShareButtons";
import { ArticleViewTracker } from "@/components/ArticleViewTracker";
import { NewsCard } from "@/components/NewsCard";
import { NewsImage } from "@/components/NewsImage";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };

  return {
    title: article.seo_title || article.title,
    description: article.seo_description || article.summary,
    keywords: article.seo_keywords || undefined,
    openGraph: {
      title: article.seo_title || article.title,
      description: article.seo_description || article.summary,
      type: "article",
      publishedTime: article.published_at,
      images: article.featured_image ? [article.featured_image] : undefined,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article || article.status !== "published") notFound();

  const settings = getWebsiteSettings();
  const gallery = getArticleImages(article.id);
  const related = getRelatedArticles(article, 4);
  const latest = getLatestArticles(5);
  const ytId = extractYouTubeId(article.video_url);
  const articleUrl = `${settings.website_url.replace(/\/$/, "")}/news/${article.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.summary,
    datePublished: article.published_at,
    dateModified: article.updated_at,
    author: {
      "@type": "Person",
      name: article.reporter_name,
    },
    publisher: {
      "@type": "Organization",
      name: settings.site_name,
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
      <ArticleViewTracker articleId={article.id} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Article Column */}
        <article className="lg:col-span-8 bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-xs space-y-4">
          {/* Category Badge */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/category/${article.category_slug}`}
              className="bg-[#006B35] text-white text-xs font-bold px-3 py-1 rounded-full hover:bg-[#00843D] transition"
            >
              {article.category_name}
            </Link>
            <Link
              href={`/region/${article.region}`}
              className="bg-[#FFD000] text-[#111111] text-xs font-bold px-3 py-1 rounded-full"
            >
              {article.region.replace("-", " ").toUpperCase()}
            </Link>
          </div>

          {/* Headline */}
          <h1 className="font-telugu text-2xl sm:text-3xl font-extrabold text-[#111111] leading-snug">
            {article.title}
          </h1>

          {/* Summary */}
          {article.summary && (
            <p className="font-telugu text-sm sm:text-base text-gray-700 font-medium leading-relaxed">
              {article.summary}
            </p>
          )}

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-600 pt-1">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#111111]">
              <User className="w-4 h-4 text-[#006B35]" />
              {article.reporter_name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#006B35]" />
              {formatDateTime(article.published_at)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-[#006B35]" />
              {formatViews(article.views)} Views
            </span>
          </div>

          {/* Featured Image */}
          <div className="rounded-xl overflow-hidden bg-gray-100 border border-gray-100 aspect-[16/9]">
            <NewsImage
              src={article.featured_image}
              alt={article.title}
              category={article.category_slug}
              region={article.region}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Embedded Video if available */}
          {ytId && (
            <div className="aspect-video rounded-xl overflow-hidden bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${ytId}`}
                title={article.title}
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          )}

          {/* Article Body */}
          <div
            className="font-telugu text-base sm:text-[17px] text-[#111111] leading-[1.85] space-y-4 prose max-w-none"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {/* Additional Gallery Images */}
          {gallery.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {gallery.map((img) => (
                <div key={img.id} className="rounded-lg overflow-hidden border border-gray-200">
                  <img
                    src={img.image_url}
                    alt={img.caption || article.title}
                    loading="lazy"
                    className="w-full h-48 object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Social Share Buttons */}
          <ShareButtons title={article.title} url={articleUrl} />

          {/* Related News */}
          {related.length > 0 && (
            <section className="pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-telugu text-lg font-extrabold text-[#111111]">
                  సంబంధిత వార్తలు (Related News)
                </h2>
                <Link
                  href={`/category/${article.category_slug}`}
                  className="text-xs font-bold text-[#006B35] inline-flex items-center gap-1"
                >
                  View All <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {related.map((rel) => (
                  <NewsCard key={rel.id} article={rel} />
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2.5 mb-3">
              <h2 className="text-base font-extrabold text-[#111111]">Latest News</h2>
              <Link href="/latest" className="text-xs font-bold text-[#006B35]">
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {latest.map((item) => (
                <Link
                  key={item.id}
                  href={`/news/${item.slug}`}
                  className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0 group"
                >
                  <div className="w-20 h-14 rounded overflow-hidden shrink-0 bg-gray-100">
                    <NewsImage
                      src={item.featured_image}
                      alt={item.title}
                      category={item.category_slug}
                      region={item.region}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-telugu text-xs sm:text-sm font-bold text-[#111111] group-hover:text-[#006B35] line-clamp-2">
                      {item.title}
                    </h3>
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
