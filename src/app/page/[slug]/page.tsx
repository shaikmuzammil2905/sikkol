import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getWebsitePage } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getWebsitePage(slug);
  if (!page) return { title: "Page Not Found" };
  return {
    title: page.seo_title || page.title,
    description: page.seo_description,
  };
}

export default async function InfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getWebsitePage(slug);
  if (!page) notFound();

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6">
      <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-8 shadow-xs space-y-4">
        <div className="border-b border-gray-100 pb-4">
          <h1 className="text-2xl sm:text-3xl font-black text-[#006B35]">{page.title}</h1>
          {page.title_te && (
            <p className="font-telugu text-sm font-bold text-gray-600 mt-1">{page.title_te}</p>
          )}
        </div>

        <div
          className="prose max-w-none text-sm sm:text-base text-gray-800 leading-relaxed space-y-3"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      </div>
    </div>
  );
}
