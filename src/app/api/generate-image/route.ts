import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, hasPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { generateOrSelectArticleImage } from "@/lib/imageGen";

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || (!hasPermission(session, "create_news") && session.role !== "admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const categoryId = Number(body.category_id || 0);
    const region = String(body.region || "srikakulam");
    const forceRegenerate = Boolean(body.regenerate);

    ensureDatabaseReady();
    const db = getDb();
    let categorySlug = String(body.category_slug || "");
    if (!categorySlug && categoryId) {
      const cat = db
        .prepare("SELECT slug FROM categories WHERE id = ?")
        .get(categoryId) as { slug: string } | undefined;
      categorySlug = cat?.slug || "politics";
    }

    const result = await generateOrSelectArticleImage({
      title: title || "Sikkol Express Regional News",
      categorySlug: categorySlug || "politics",
      region,
      userId: session.userId,
      forceRegenerate,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("Image generation endpoint error:", err);
    return NextResponse.json(
      {
        url: "/images/news/coastal-srikakulam.png",
        source: "curated",
        error: "Image generation failed; fallback applied.",
      },
      { status: 200 }
    );
  }
}
