"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  Zap,
  FolderTree,
  PlayCircle,
  Megaphone,
  Users,
  FileText,
  UserCheck,
  Mail,
  Globe,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { NewsManager } from "./NewsManager";
import { BreakingManager } from "./BreakingManager";
import { CategoryManager } from "./CategoryManager";
import { VideoManager } from "./VideoManager";
import { BannerManager } from "./BannerManager";
import { ReporterManager } from "./ReporterManager";
import { ContentManager } from "./ContentManager";
import { GrievanceManager } from "./GrievanceManager";
import { EnquiryManager } from "./EnquiryManager";
import { SeoManager } from "./SeoManager";
import { SettingsManager } from "./SettingsManager";

type TabId =
  | "dashboard"
  | "news"
  | "breaking"
  | "categories"
  | "videos"
  | "banners"
  | "reporters"
  | "content"
  | "grievance"
  | "enquiries"
  | "seo"
  | "settings";

interface StatsData {
  counts: {
    totalNews: number;
    publishedNews: number;
    draftNews: number;
    totalCategories: number;
    totalVideos: number;
    totalEnquiries: number;
    newEnquiries: number;
  };
  recentNews: Array<{
    id: number;
    title: string;
    status: string;
    category_name: string;
    views: number;
  }>;
  recentEnquiries: Array<{
    id: number;
    name: string;
    phone: string;
    ad_type: string;
    status: string;
  }>;
}

export function AdminDashboardClient({ user }: { user: SessionUser }) {
  const router = useRouter();
  const isAdmin = user.role === "admin";
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [stats, setStats] = useState<StatsData | null>(null);

  useEffect(() => {
    if (activeTab === "dashboard") {
      fetch("/api/admin/stats")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setStats(d);
        });
    }
  }, [activeTab]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const menuItems: Array<{ id: TabId; label: string; icon: React.ElementType; adminOnly?: boolean }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "news", label: "News Management", icon: Newspaper },
    { id: "breaking", label: "Breaking News", icon: Zap, adminOnly: true },
    { id: "categories", label: "Categories", icon: FolderTree, adminOnly: true },
    { id: "videos", label: "Video / UNCUT", icon: PlayCircle, adminOnly: true },
    { id: "banners", label: "Banners & Ads", icon: Megaphone, adminOnly: true },
    { id: "reporters", label: "Reporters", icon: Users, adminOnly: true },
    { id: "content", label: "Content Pages", icon: FileText, adminOnly: true },
    { id: "grievance", label: "Grievance Officer", icon: UserCheck, adminOnly: true },
    { id: "enquiries", label: "Enquiries", icon: Mail, adminOnly: true },
    { id: "seo", label: "SEO Management", icon: Globe, adminOnly: true },
    { id: "settings", label: "Settings", icon: Settings, adminOnly: true },
  ].filter((item) => !item.adminOnly || isAdmin) as Array<{
    id: TabId;
    label: string;
    icon: React.ElementType;
  }>;

  return (
    <div className="min-h-screen bg-[#F7F9F7] flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-[#006B35] text-white px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
            aria-label="Toggle admin menu"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <img
            src="/images/sikkol-logo.svg"
            alt="SIKKOL EXPRESS"
            className="w-9 h-9 bg-white rounded-full p-0.5 object-contain"
          />
          <div>
            <div className="font-black text-sm sm:text-base leading-none">
              SIKKOL EXPRESS <span className="text-[#FFD000]">ADMIN</span>
            </div>
            <div className="text-[11px] text-white/80">
              {user.name} ({user.role})
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
          >
            View Site <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="bg-[#FFD000] hover:bg-[#f2c600] text-[#111111] text-xs font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sidebar */}
        <aside
          className={`lg:col-span-3 ${
            mobileNavOpen ? "block" : "hidden"
          } lg:block bg-white rounded-xl border border-gray-200 p-3 h-fit shadow-xs`}
        >
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition text-left cursor-pointer ${
                    active
                      ? "bg-[#006B35] text-white"
                      : "text-gray-700 hover:bg-[#F7F9F7] hover:text-[#006B35]"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#FFD000]" : ""}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 min-w-0">
          {activeTab === "dashboard" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: "Total News", val: stats?.counts.totalNews ?? "—" },
                  { label: "Published", val: stats?.counts.publishedNews ?? "—" },
                  { label: "Drafts", val: stats?.counts.draftNews ?? "—" },
                  { label: "Categories", val: stats?.counts.totalCategories ?? "—" },
                  { label: "Videos", val: stats?.counts.totalVideos ?? "—" },
                  { label: "Enquiries", val: stats?.counts.totalEnquiries ?? "—" },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs"
                  >
                    <div className="text-[11px] font-bold text-gray-500 uppercase">
                      {card.label}
                    </div>
                    <div className="text-2xl font-black text-[#006B35] mt-1">{card.val}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <h3 className="font-extrabold text-sm text-[#111111]">Recent News</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("news")}
                      className="text-xs font-bold text-[#006B35] cursor-pointer"
                    >
                      Manage →
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {(stats?.recentNews || []).map((n) => (
                      <div key={n.id} className="py-2 flex items-center justify-between gap-2">
                        <span className="font-telugu text-xs font-bold truncate">{n.title}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-green-50 text-[#006B35] shrink-0">
                          {n.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {isAdmin && (
                  <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                      <h3 className="font-extrabold text-sm text-[#111111]">Recent Enquiries</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("enquiries")}
                        className="text-xs font-bold text-[#006B35] cursor-pointer"
                      >
                        View All →
                      </button>
                    </div>
                    <div className="divide-y divide-gray-100">
                      {(stats?.recentEnquiries || []).map((e) => (
                        <div key={e.id} className="py-2 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{e.name}</div>
                            <div className="text-[11px] text-gray-500">
                              {e.phone} • {e.ad_type}
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-100 text-yellow-800 uppercase shrink-0">
                            {e.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "news" && <NewsManager isAdmin={isAdmin} />}
          {activeTab === "breaking" && isAdmin && <BreakingManager />}
          {activeTab === "categories" && isAdmin && <CategoryManager />}
          {activeTab === "videos" && isAdmin && <VideoManager />}
          {activeTab === "banners" && isAdmin && <BannerManager />}
          {activeTab === "reporters" && isAdmin && <ReporterManager />}
          {activeTab === "content" && isAdmin && <ContentManager />}
          {activeTab === "grievance" && isAdmin && <GrievanceManager />}
          {activeTab === "enquiries" && isAdmin && <EnquiryManager />}
          {activeTab === "seo" && isAdmin && <SeoManager />}
          {activeTab === "settings" && isAdmin && <SettingsManager />}
        </div>
      </div>
    </div>
  );
}
