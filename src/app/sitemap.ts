import type { MetadataRoute } from "next";
import { getActiveCategories, getLatestArticles, getVideos, getWebsiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const settings = getWebsiteSettings();
  const base = settings.website_url.replace(/\/$/, "");

  const staticRoutes = [
    "",
    "/latest",
    "/categories",
    "/videos",
    "/advertise",
    "/grievance",
    "/region/srikakulam",
    "/region/andhra-pradesh",
    "/region/national",
    "/page/about-us",
    "/page/contact-us",
    "/page/privacy-policy",
    "/page/terms-and-conditions",
    "/page/disclaimer",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));

  const categories = getActiveCategories().map((c) => ({
    url: `${base}/category/${c.slug}`,
    lastModified: new Date(),
  }));

  const articles = getLatestArticles(100).map((a) => ({
    url: `${base}/news/${a.slug}`,
    lastModified: new Date(a.updated_at || a.published_at),
  }));

  const videos = getVideos(undefined, 50).map((v) => ({
    url: `${base}/videos/${v.slug}`,
    lastModified: new Date(v.published_at),
  }));

  return [...staticRoutes, ...categories, ...articles, ...videos];
}
