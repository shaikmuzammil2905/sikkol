import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getDb } from "./db";
import { ensureDatabaseReady } from "./schema";

const CATEGORY_PROMPT_MAP: Record<string, string> = {
  politics: "Indian legislative assembly or government secretariat building, clean editorial news photography, no text",
  crime: "Indian police patrol car outside a modern police station at dusk, sober news photography, no text, no faces",
  agriculture: "Lush green rice paddy fields in Andhra Pradesh with Indian farmers and irrigation canal, daylight editorial photo, no text",
  weather: "Dramatic monsoon storm clouds and rainfall over coastal Andhra Pradesh, editorial weather photo, no text",
  jobs: "Indian young professionals at a modern career fair and office interview hall, bright editorial photo, no text",
  sports: "Indian cricket stadium match under floodlights, wide angle sports editorial photography, no text",
};

const CURATED_BY_CATEGORY_REGION: Record<string, string> = {
  "politics:srikakulam": "/images/news/roads-infra.jpg",
  "politics:andhra-pradesh": "/images/news/ap-politics.jpg",
  "politics:national": "/images/news/parliament-india.jpg",
  "crime:srikakulam": "/images/news/crime-police.jpg",
  "agriculture:srikakulam": "/images/news/fishermen-srikakulam.jpg",
  "agriculture:andhra-pradesh": "/images/news/agriculture-farmers.svg",
  "weather:srikakulam": "/images/news/weather-rain.jpg",
  "jobs:srikakulam": "/images/news/jobs-youth.svg",
  "jobs:andhra-pradesh": "/images/news/tech-ai.jpg",
  "sports:national": "/images/news/cricket-sports.jpg",
  politics: "/images/news/ap-politics.jpg",
  crime: "/images/news/crime-police.jpg",
  agriculture: "/images/news/agriculture-farmers.svg",
  weather: "/images/news/weather-rain.jpg",
  jobs: "/images/news/jobs-youth.svg",
  sports: "/images/news/cricket-sports.jpg",
  srikakulam: "/images/news/coastal-srikakulam.jpg",
  "andhra-pradesh": "/images/news/ap-secretariat.svg",
  national: "/images/news/parliament-india.jpg",
};

export function selectCuratedEditorialImage(
  categorySlug: string,
  region: string,
  title = ""
): string {
  const lower = title.toLowerCase();
  if (lower.includes("ఇస్రో") || lower.includes("isro") || lower.includes("space")) {
    return "/images/news/isro-launch.jpg";
  }
  if (lower.includes("మత్స్య") || lower.includes("fish")) {
    return "/images/news/fishermen-srikakulam.jpg";
  }
  if (lower.includes("తీర") || lower.includes("పర్యాటక") || lower.includes("coastal")) {
    return "/images/news/coastal-srikakulam.jpg";
  }
  if (lower.includes("జల") || lower.includes("water") || lower.includes("irrigation")) {
    return "/images/news/water-conservation.svg";
  }
  if (lower.includes("రోడ్ల") || lower.includes("road") || lower.includes("highway")) {
    return "/images/news/roads-infra.jpg";
  }
  if (lower.includes("ai") || lower.includes("టెక్నాలజీ") || lower.includes("tech")) {
    return "/images/news/tech-ai.jpg";
  }

  return (
    CURATED_BY_CATEGORY_REGION[`${categorySlug}:${region}`] ||
    CURATED_BY_CATEGORY_REGION[categorySlug] ||
    CURATED_BY_CATEGORY_REGION[region] ||
    "/images/news/coastal-srikakulam.jpg"
  );
}

export async function generateOrSelectArticleImage(options: {
  title: string;
  categorySlug: string;
  region: string;
  userId?: number;
  forceRegenerate?: boolean;
}): Promise<{ url: string; source: "ai" | "cached" | "curated"; error?: string }> {
  const { title, categorySlug, region, userId, forceRegenerate } = options;
  ensureDatabaseReady();
  const db = getDb();

  const promptBase =
    CATEGORY_PROMPT_MAP[categorySlug] ||
    "Regional Indian digital news editorial scene in Andhra Pradesh, photorealistic, no text";
  const prompt = `${promptBase}. Context: ${region} news report titled "${title.slice(0, 120)}". 16:9 widescreen, high quality, no text, no watermarks.`;
  const promptHash = crypto.createHash("sha256").update(prompt).digest("hex").slice(0, 16);

  if (!forceRegenerate) {
    const cached = db
      .prepare("SELECT url FROM media_files WHERE original_name = ? LIMIT 1")
      .get(`ai-${promptHash}`) as { url: string } | undefined;
    if (cached?.url) {
      return { url: cached.url, source: "cached" };
    }
  }

  // Try OpenAI Images API if OPENAI_API_KEY is configured on server
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const resp = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-image-1",
          prompt,
          size: "1536x1024",
          n: 1,
        }),
      });

      if (resp.ok) {
        const json = await resp.json();
        const b64 = json?.data?.[0]?.b64_json;
        if (b64) {
          const url = await persistGeneratedPng(b64, promptHash, userId);
          return { url, source: "ai" };
        }
      }
    } catch (err) {
      console.error("OpenAI image generation fallback:", err);
    }
  }

  // Fallback to curated, subject-matched editorial photograph
  const curatedUrl = selectCuratedEditorialImage(categorySlug, region, title);
  return { url: curatedUrl, source: "curated" };
}

async function persistGeneratedPng(
  b64: string,
  promptHash: string,
  userId?: number
): Promise<string> {
  const buffer = Buffer.from(b64, "base64");
  const filename = `ai-${promptHash}-${Date.now()}.png`;
  let url = "";

  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    url = `data:image/png;base64,${b64}`;
  } else {
    const dir = path.join(process.cwd(), "public", "uploads", "generated");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, filename), buffer);
    url = `/uploads/generated/${filename}`;
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO media_files (filename, original_name, mime_type, size_bytes, url, category, uploaded_by)
     VALUES (?, ?, 'image/png', ?, ?, 'generated', ?)`
  ).run(filename, `ai-${promptHash}`, buffer.length, url, userId ?? null);

  return url;
}
