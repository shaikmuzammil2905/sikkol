import type { MetadataRoute } from "next";
import { getWebsiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const settings = getWebsiteSettings();
  const base = settings.website_url.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
