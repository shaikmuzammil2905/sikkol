"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  MapPin,
  Search,
  Menu,
  X,
  Home,
  PlayCircle,
  Megaphone,
  Phone,
  Youtube,
  Facebook,
  Instagram,
  MessageCircle,
  ChevronRight,
} from "lucide-react";
import type { CategoryRecord, WebsiteSettings } from "@/lib/queries";
import { CategoryIcon } from "./CategoryIcon";

export function SiteHeader({
  settings,
  categories,
}: {
  settings: WebsiteSettings;
  categories: CategoryRecord[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Hide public header on /admin routes
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const todayStr = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <header className="w-full bg-white shadow-sm sticky top-0 z-40">
      {/* SECTION 1 - DESKTOP TOP INFO BAR */}
      <div className="hidden md:block bg-[#006B35] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#FFD000]" />
              {todayStr}
            </span>
            <span className="text-white/40">|</span>
            <span className="inline-flex items-center gap-1 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#FFD000]" />
              {settings.location_label}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-white/90 font-medium">Follow Us:</span>
            <a
              href={settings.youtube_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-6 h-6 rounded-full bg-[#FF0000] flex items-center justify-center hover:opacity-90 transition"
            >
              <Youtube className="w-3.5 h-3.5 text-white" />
            </a>
            <a
              href={settings.facebook_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-6 h-6 rounded-full bg-[#1877F2] flex items-center justify-center hover:opacity-90 transition"
            >
              <Facebook className="w-3.5 h-3.5 text-white" />
            </a>
            <a
              href={settings.instagram_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center hover:opacity-90 transition"
            >
              <Instagram className="w-3.5 h-3.5 text-white" />
            </a>
            <a
              href={settings.x_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="w-6 h-6 rounded-full bg-[#111111] flex items-center justify-center text-[11px] font-bold hover:opacity-90 transition"
            >
              𝕏
            </a>
            <a
              href={settings.whatsapp_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-6 h-6 rounded-full bg-[#25D366] flex items-center justify-center hover:opacity-90 transition"
            >
              <MessageCircle className="w-3.5 h-3.5 text-white" />
            </a>
          </div>
        </div>
      </div>

      {/* SECTION 2 - DESKTOP MAIN BRAND HEADER */}
      <div className="hidden md:block bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src={settings.logo_url || "/images/sikkol-logo.svg"}
              alt={settings.site_name}
              className="w-16 h-16 object-contain shrink-0"
            />
            <div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-[#006B35] leading-none">
                {settings.site_name}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-telugu text-sm font-bold text-[#111111]">
                  {settings.tagline_te}
                </span>
                <span className="bg-[#FFD000] text-[#111111] text-xs font-black px-2 py-0.5 rounded uppercase tracking-wider">
                  UNCUT
                </span>
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <form onSubmit={handleSearch} className="flex items-center">
              <div className="relative flex items-center border border-gray-300 rounded-md overflow-hidden bg-white focus-within:border-[#00843D]">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search news, topics, videos..."
                  className="px-3 py-2 text-sm w-56 lg:w-64 outline-none text-[#111111]"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="bg-[#006B35] hover:bg-[#00843D] text-white px-3 py-2.5 transition cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            <Link
              href="/advertise"
              className="bg-[#006B35] hover:bg-[#005529] text-white rounded-full px-4 py-2 flex items-center gap-2.5 shadow-sm border-2 border-[#FFD000] transition shrink-0"
            >
              <div className="w-8 h-8 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                <Megaphone className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#FFD000]">Advertise With Us</div>
                <div className="text-sm font-black inline-flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {settings.contact_phone}
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* SECTION 3 - DESKTOP MAIN NAVIGATION */}
      <nav className="hidden md:block bg-[#00843D] text-white">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 overflow-x-auto no-scrollbar">
          <Link
            href="/"
            className={`px-3.5 py-2.5 text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition ${
              isActive("/")
                ? "bg-[#FFD000] text-[#111111]"
                : "hover:bg-[#006B35] text-white"
            }`}
          >
            <Home className="w-4 h-4" /> Home
          </Link>
          <Link
            href="/region/srikakulam"
            className={`px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
              isActive("/region/srikakulam")
                ? "bg-[#FFD000] text-[#111111]"
                : "hover:bg-[#006B35] text-white"
            }`}
          >
            Srikakulam
          </Link>
          <Link
            href="/region/andhra-pradesh"
            className={`px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
              isActive("/region/andhra-pradesh")
                ? "bg-[#FFD000] text-[#111111]"
                : "hover:bg-[#006B35] text-white"
            }`}
          >
            Andhra Pradesh
          </Link>
          <Link
            href="/region/national"
            className={`px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
              isActive("/region/national")
                ? "bg-[#FFD000] text-[#111111]"
                : "hover:bg-[#006B35] text-white"
            }`}
          >
            National
          </Link>

          <span className="text-white/30 px-1">|</span>

          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className={`px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                isActive(`/category/${cat.slug}`)
                  ? "bg-[#FFD000] text-[#111111]"
                  : "hover:bg-[#006B35] text-white"
              }`}
            >
              {cat.name}
            </Link>
          ))}

          <span className="text-white/30 px-1">|</span>

          <Link
            href="/videos"
            className={`px-3.5 py-2.5 text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition ml-auto ${
              isActive("/videos")
                ? "bg-[#FFD000] text-[#111111]"
                : "hover:bg-[#006B35] text-white"
            }`}
          >
            <PlayCircle className="w-4 h-4 text-[#FFD000]" />
            Video / UNCUT
          </Link>
        </div>
      </nav>

      {/* MOBILE COMPACT HEADER (NO PHONE FRAME) */}
      <div className="md:hidden bg-white border-b border-gray-200">
        <div className="px-3 py-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="p-2 -ml-1 rounded-lg text-[#111111] hover:bg-gray-100 active:bg-gray-200"
          >
            <Menu className="w-6 h-6" />
          </button>

          <Link href="/" className="flex items-center gap-2 min-w-0">
            <img
              src={settings.logo_url || "/images/sikkol-logo.svg"}
              alt={settings.site_name}
              className="w-9 h-9 object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="text-base font-black tracking-tight text-[#006B35] leading-none truncate">
                {settings.site_name}
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="font-telugu text-[10px] font-semibold text-[#111111] truncate">
                  {settings.tagline_te}
                </span>
                <span className="bg-[#FFD000] text-[#111111] text-[9px] font-black px-1.5 py-0.2 rounded uppercase shrink-0">
                  UNCUT
                </span>
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            aria-label="Search"
            className="p-2 -mr-1 rounded-lg text-[#111111] hover:bg-gray-100 active:bg-gray-200"
          >
            {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Expandable Search */}
        {mobileSearchOpen && (
          <form onSubmit={handleSearch} className="px-3 pb-2.5">
            <div className="flex items-center border border-[#00843D] rounded-lg overflow-hidden bg-[#F7F9F7]">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Telugu news, topics..."
                className="flex-1 px-3 py-2 text-sm bg-transparent outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="bg-[#006B35] text-white px-3.5 py-2 text-sm font-semibold"
              >
                Search
              </button>
            </div>
          </form>
        )}

        {/* Mobile Location Strip */}
        <div className="bg-[#006B35] text-white px-3 py-1.5 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium truncate">
            <MapPin className="w-3.5 h-3.5 text-[#FFD000] shrink-0" />
            {settings.location_label}
          </span>
          <Link href="/advertise" className="text-[#FFD000] font-bold shrink-0">
            Ad: {settings.contact_phone}
          </Link>
        </div>
      </div>

      {/* MOBILE SLIDE-OUT DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col overflow-y-auto">
            <div className="bg-[#006B35] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src={settings.logo_url || "/images/sikkol-logo.svg"}
                  alt={settings.site_name}
                  className="w-9 h-9 bg-white rounded-full p-0.5 object-contain"
                />
                <div>
                  <div className="font-black text-sm">{settings.site_name}</div>
                  <div className="text-[11px] text-[#FFD000] font-bold">UNCUT DIGITAL NEWS</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 space-y-1 flex-1">
              <div className="text-xs font-bold uppercase text-gray-400 px-3 pt-2 pb-1">
                Regions
              </div>
              {[
                { label: "Home", href: "/" },
                { label: "Srikakulam (శ్రీకాకుళం)", href: "/region/srikakulam" },
                { label: "Andhra Pradesh (ఆంధ్రప్రదేశ్)", href: "/region/andhra-pradesh" },
                { label: "National (జాతీయం)", href: "/region/national" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[#111111] hover:bg-[#F7F9F7]"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </Link>
              ))}

              <div className="text-xs font-bold uppercase text-gray-400 px-3 pt-3 pb-1">
                Categories
              </div>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[#111111] hover:bg-[#F7F9F7]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <CategoryIcon icon={cat.icon} className="w-4 h-4 text-[#00843D]" />
                    {cat.name} {cat.name_te ? `(${cat.name_te})` : ""}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </Link>
              ))}

              <div className="text-xs font-bold uppercase text-gray-400 px-3 pt-3 pb-1">
                More
              </div>
              <Link
                href="/videos"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-bold text-[#006B35] bg-green-50"
              >
                <span className="inline-flex items-center gap-2">
                  <PlayCircle className="w-4 h-4" /> Video / UNCUT
                </span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/advertise"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-bold text-[#111111] bg-[#FFD000]/30"
              >
                <span className="inline-flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-[#006B35]" /> Advertise With Us
                </span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/more"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-700 hover:bg-[#F7F9F7]"
              >
                <span>About, Contact & Legal</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
