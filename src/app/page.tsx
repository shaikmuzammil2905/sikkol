import Link from "next/link";
import {
  Clock,
  ArrowRight,
  MapPin,
  Newspaper,
  Megaphone,
  Phone,
  Globe,
} from "lucide-react";
import {
  getActiveCategories,
  getArticlesByRegion,
  getBreakingNews,
  getFeaturedArticles,
  getLatestArticles,
  getVideos,
  getWebsiteSettings,
  getActiveAds,
  type ArticleRecord,
} from "@/lib/queries";
import { formatRelativeTime } from "@/lib/utils";
import { BreakingTicker } from "@/components/BreakingTicker";
import { FeaturedSlider } from "@/components/FeaturedSlider";
import { VideoSection } from "@/components/VideoSection";
import { CategoryIcon } from "@/components/CategoryIcon";
import { NewsImage } from "@/components/NewsImage";

export const dynamic = "force-dynamic";

function RegionColumn({
  title,
  href,
  icon,
  articles,
}: {
  title: string;
  href: string;
  icon: React.ReactNode;
  articles: ArticleRecord[];
}) {
  if (!articles.length) return null;
  const lead = articles[0];
  const rest = articles.slice(1, 3);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden flex flex-col">
      <div className="px-3.5 py-2.5 border-b border-gray-100 flex items-center justify-between bg-[#F7F9F7]">
        <h2 className="text-sm sm:text-base font-extrabold text-[#111111] inline-flex items-center gap-1.5">
          {icon}
          <span>{title}</span>
        </h2>
        <Link
          href={href}
          className="text-xs font-bold text-[#006B35] hover:underline inline-flex items-center gap-0.5 shrink-0"
        >
          View All <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Lead Article */}
      <Link href={`/news/${lead.slug}`} className="group relative block aspect-[16/10] bg-gray-900 overflow-hidden">
        <NewsImage
          src={lead.featured_image}
          alt={lead.title}
          category={lead.category_slug}
          region={lead.region}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
          <h3 className="font-telugu text-sm sm:text-base font-bold text-white leading-snug line-clamp-2">
            {lead.title}
          </h3>
        </div>
      </Link>

      {/* Secondary Articles */}
      <div className="divide-y divide-gray-100 flex-1">
        {rest.map((item) => (
          <Link
            key={item.id}
            href={`/news/${item.slug}`}
            className="flex items-start gap-3 p-3 hover:bg-[#F7F9F7] transition group"
          >
            <div className="w-20 h-14 rounded-md overflow-hidden shrink-0 bg-gray-100">
              <NewsImage
                src={item.featured_image}
                alt={item.title}
                category={item.category_slug}
                region={item.region}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-telugu text-xs sm:text-sm font-bold text-[#111111] group-hover:text-[#006B35] line-clamp-2 leading-snug">
                {item.title}
              </h4>
              <div className="mt-1 text-[11px] text-gray-500 inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatRelativeTime(item.published_at)}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const settings = getWebsiteSettings();
  const categories = getActiveCategories();
  const breaking = settings.ticker_enabled ? getBreakingNews() : [];
  const featured = getFeaturedArticles(5);
  const latest = getLatestArticles(6);
  const videos = getVideos(undefined, 8);
  const srikakulamNews = getArticlesByRegion("srikakulam", 3);
  const apNews = getArticlesByRegion("andhra-pradesh", 3);
  const nationalNews = getArticlesByRegion("national", 3);
  const homepageAds = getActiveAds("homepage");

  const shortcutColors: Record<string, string> = {
    politics: "text-[#006B35]",
    crime: "text-[#D92D20]",
    agriculture: "text-[#15803D]",
    weather: "text-[#0284C7]",
    jobs: "text-[#B45309]",
    sports: "text-[#CA8A04]",
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-5 space-y-4 sm:space-y-6">
      {/* SECTION 4 - BREAKING NEWS TICKER */}
      <BreakingTicker items={breaking} />

      {/* SECTION 5 - FEATURED NEWS SLIDER + LATEST NEWS SIDEBAR */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <div className="lg:col-span-8">
          <FeaturedSlider articles={featured.length ? featured : latest.slice(0, 4)} />
        </div>

        {/* Latest News Sidebar */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between bg-[#F7F9F7]">
            <h2 className="text-base font-extrabold text-[#111111] inline-flex items-center gap-2">
              <span className="w-6 h-6 rounded bg-[#006B35] text-white flex items-center justify-center">
                <Newspaper className="w-3.5 h-3.5" />
              </span>
              Latest News
            </h2>
            <Link
              href="/latest"
              className="text-xs font-bold text-[#006B35] hover:underline inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-gray-100 flex-1">
            {latest.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="flex items-start gap-3 p-3 hover:bg-[#F7F9F7] transition group"
              >
                <div className="w-24 h-16 rounded-md overflow-hidden shrink-0 bg-gray-100">
                  <NewsImage
                    src={item.featured_image}
                    alt={item.title}
                    category={item.category_slug}
                    region={item.region}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-telugu text-xs sm:text-sm font-bold text-[#111111] group-hover:text-[#006B35] line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                  <div className="mt-1 text-[11px] text-gray-500 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatRelativeTime(item.published_at)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 - CATEGORY SHORTCUTS */}
      <section aria-label="News Categories">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
          {categories.slice(0, 6).map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className={`rounded-lg px-3 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold border transition shadow-2xs ${
                idx === 0
                  ? "bg-[#006B35] text-white border-[#006B35] hover:bg-[#005529]"
                  : "bg-white text-[#111111] border-gray-200 hover:border-[#00843D] hover:bg-green-50/40"
              }`}
            >
              <CategoryIcon
                icon={cat.icon}
                className={`w-4 h-4 shrink-0 ${
                  idx === 0 ? "text-[#FFD000]" : shortcutColors[cat.slug] || "text-[#00843D]"
                }`}
              />
              <span className="truncate">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 7 - VIDEO / UNCUT */}
      <VideoSection videos={videos} />

      {/* SECTION 8 & 9 - SRIKAKULAM, ANDHRA PRADESH, NATIONAL + ADVERTISE WITH US */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <RegionColumn
          title="Srikakulam News"
          href="/region/srikakulam"
          icon={<MapPin className="w-4 h-4 text-[#00843D]" />}
          articles={srikakulamNews}
        />
        <RegionColumn
          title="Andhra Pradesh News"
          href="/region/andhra-pradesh"
          icon={<MapPin className="w-4 h-4 text-[#00843D]" />}
          articles={apNews}
        />
        <RegionColumn
          title="National News"
          href="/region/national"
          icon={<Globe className="w-4 h-4 text-[#00843D]" />}
          articles={nationalNews}
        />

        {/* SECTION 9 - ADVERTISE WITH US CARD */}
        <div className="rounded-xl overflow-hidden shadow-sm bg-gradient-to-br from-[#006B35] via-[#004D25] to-[#111111] text-white flex flex-col justify-between p-5 border-2 border-[#FFD000]">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <img
                src={settings.logo_url || "/images/sikkol-logo.svg"}
                alt={settings.site_name}
                className="w-12 h-12 bg-white rounded-full p-0.5 object-contain"
              />
              <span className="bg-[#FFD000] text-[#111111] text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
                Business Ad
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-black text-[#FFD000] leading-tight">
                Advertise With Us
              </h2>
              <p className="text-xs sm:text-sm text-white/90 mt-1">
                Reach Thousands of Readers Daily across Srikakulam, Andhra Pradesh &amp; Beyond.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <a
              href={`tel:${settings.contact_phone}`}
              className="w-full bg-[#FFD000] hover:bg-[#f2c600] text-[#111111] font-black text-base py-2.5 px-4 rounded-full flex items-center justify-center gap-2 shadow transition"
            >
              <Phone className="w-4 h-4" /> {settings.contact_phone}
            </a>
            <Link
              href="/advertise"
              className="w-full bg-white/15 hover:bg-white/25 text-white font-bold text-xs py-2 px-4 rounded-full flex items-center justify-center gap-1.5 transition"
            >
              <Megaphone className="w-3.5 h-3.5 text-[#FFD000]" />
              Enquire for Ad Placements
            </Link>
          </div>
        </div>
      </section>

      {/* Dynamic Admin-Managed Homepage Banner Ads (if any) */}
      {homepageAds.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {homepageAds.slice(0, 2).map((ad) => (
            <Link
              key={ad.id}
              href={ad.link_url || "/advertise"}
              className="block rounded-xl overflow-hidden border border-gray-200 bg-white shadow-xs hover:shadow-md transition"
            >
              <img
                src={ad.image_url}
                alt={ad.title}
                loading="lazy"
                className="w-full h-32 sm:h-40 object-cover"
              />
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
