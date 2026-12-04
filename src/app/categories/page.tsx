import Link from "next/link";
import { MapPin, Globe, PlayCircle } from "lucide-react";
import { getActiveCategories } from "@/lib/queries";
import { CategoryIcon } from "@/components/CategoryIcon";

export const dynamic = "force-dynamic";

export default function CategoriesDirectoryPage() {
  const categories = getActiveCategories();

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-5 space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#006B35]">News Categories</h1>
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          Browse news by category or region
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="bg-white rounded-xl border border-gray-200 p-4 hover:border-[#00843D] hover:shadow-md transition flex flex-col gap-2"
          >
            <div className="w-10 h-10 rounded-lg bg-[#006B35]/10 text-[#006B35] flex items-center justify-center">
              <CategoryIcon icon={cat.icon} className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base text-[#111111]">{cat.name}</div>
              {cat.name_te && (
                <div className="font-telugu text-xs font-semibold text-[#00843D]">
                  {cat.name_te}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Regional & Video Links */}
      <div className="space-y-3">
        <h2 className="text-base font-extrabold text-[#111111]">Regions &amp; Special</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/region/srikakulam"
            className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#00843D]"
          >
            <MapPin className="w-5 h-5 text-[#006B35]" />
            <div>
              <div className="font-bold text-sm">Srikakulam News</div>
              <div className="font-telugu text-xs text-gray-600">శ్రీకాకుళం జిల్లా వార్తలు</div>
            </div>
          </Link>
          <Link
            href="/region/andhra-pradesh"
            className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#00843D]"
          >
            <MapPin className="w-5 h-5 text-[#006B35]" />
            <div>
              <div className="font-bold text-sm">Andhra Pradesh News</div>
              <div className="font-telugu text-xs text-gray-600">ఆంధ్రప్రదేశ్ రాష్ట్ర వార్తలు</div>
            </div>
          </Link>
          <Link
            href="/region/national"
            className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#00843D]"
          >
            <Globe className="w-5 h-5 text-[#006B35]" />
            <div>
              <div className="font-bold text-sm">National News</div>
              <div className="font-telugu text-xs text-gray-600">జాతీయ వార్తలు</div>
            </div>
          </Link>
          <Link
            href="/videos"
            className="bg-[#006B35] text-white rounded-xl p-4 flex items-center gap-3 hover:bg-[#00843D]"
          >
            <PlayCircle className="w-5 h-5 text-[#FFD000]" />
            <div>
              <div className="font-bold text-sm">Video / UNCUT</div>
              <div className="text-xs text-[#FFD000]">Exclusive Interviews &amp; Coverage</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
