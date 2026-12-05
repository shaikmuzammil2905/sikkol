"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Info,
  Mail,
  ShieldCheck,
  FileText,
  AlertTriangle,
  UserCheck,
  Phone,
  Youtube,
  Facebook,
  Instagram,
  MessageCircle,
} from "lucide-react";
import type { GrievanceDetails, WebsiteSettings } from "@/lib/queries";

export function SiteFooter({
  settings,
  grievance,
}: {
  settings: WebsiteSettings;
  grievance: GrievanceDetails;
}) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-[#005529] text-white mt-10 border-t-4 border-[#FFD000]">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Brand */}
        <div className="lg:col-span-1 space-y-3">
          <div className="flex items-center gap-3">
            <img
              src={settings.logo_url || "/images/sikkol-logo.svg"}
              alt={settings.site_name}
              className="w-14 h-14 bg-white rounded-full p-1 object-contain shrink-0"
            />
            <div>
              <div className="text-lg font-black tracking-tight">{settings.site_name}</div>
              <div className="font-telugu text-xs text-white/90">{settings.tagline_te}</div>
              <span className="inline-block mt-1 bg-[#FFD000] text-[#111111] text-[10px] font-black px-2 py-0.5 rounded uppercase">
                UNCUT
              </span>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-sm font-bold text-[#FFD000] mb-3 uppercase tracking-wide">
            Quick Links
          </h3>
          <ul className="space-y-2 text-sm text-white/90">
            <li>
              <Link href="/" className="inline-flex items-center gap-2 hover:text-[#FFD000] transition">
                <Home className="w-3.5 h-3.5" /> Home
              </Link>
            </li>
            <li>
              <Link href="/page/about-us" className="inline-flex items-center gap-2 hover:text-[#FFD000] transition">
                <Info className="w-3.5 h-3.5" /> About Us
              </Link>
            </li>
            <li>
              <Link href="/page/contact-us" className="inline-flex items-center gap-2 hover:text-[#FFD000] transition">
                <Mail className="w-3.5 h-3.5" /> Contact Us
              </Link>
            </li>
            <li>
              <Link href="/advertise" className="inline-flex items-center gap-2 hover:text-[#FFD000] transition">
                <Phone className="w-3.5 h-3.5" /> Advertise With Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Information */}
        <div>
          <h3 className="text-sm font-bold text-[#FFD000] mb-3 uppercase tracking-wide">
            Information
          </h3>
          <ul className="space-y-2 text-sm text-white/90">
            <li>
              <Link href="/page/privacy-policy" className="inline-flex items-center gap-2 hover:text-[#FFD000] transition">
                <ShieldCheck className="w-3.5 h-3.5" /> Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/page/terms-and-conditions" className="inline-flex items-center gap-2 hover:text-[#FFD000] transition">
                <FileText className="w-3.5 h-3.5" /> Terms and Conditions
              </Link>
            </li>
            <li>
              <Link href="/page/disclaimer" className="inline-flex items-center gap-2 hover:text-[#FFD000] transition">
                <AlertTriangle className="w-3.5 h-3.5" /> Disclaimer
              </Link>
            </li>
            <li>
              <Link href="/grievance" className="inline-flex items-center gap-2 hover:text-[#FFD000] transition">
                <UserCheck className="w-3.5 h-3.5" /> Grievance Officer
              </Link>
            </li>
          </ul>
        </div>

        {/* Grievance Officer */}
        <div>
          <h3 className="text-sm font-bold text-[#FFD000] mb-3 uppercase tracking-wide">
            Grievance Officer
          </h3>
          <div className="space-y-2 text-sm text-white/90">
            <div className="inline-flex items-center gap-2 font-semibold">
              <UserCheck className="w-4 h-4 text-[#FFD000]" />
              {grievance.officer_name || "Grievance Officer"}
            </div>
            {grievance.designation && (
              <div className="text-xs text-white/75">{grievance.designation}</div>
            )}
            <div className="inline-flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#FFD000]" />
              <a href={`tel:${grievance.phone}`} className="hover:text-[#FFD000]">
                {grievance.phone}
              </a>
            </div>
          </div>
        </div>

        {/* Follow Us */}
        <div>
          <h3 className="text-sm font-bold text-[#FFD000] mb-3 uppercase tracking-wide">
            Follow Us
          </h3>
          <div className="flex items-center gap-2.5 flex-wrap">
            <a
              href={settings.youtube_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-9 h-9 rounded-full bg-[#FF0000] flex items-center justify-center hover:scale-105 transition"
            >
              <Youtube className="w-4 h-4 text-white" />
            </a>
            <a
              href={settings.facebook_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-9 h-9 rounded-full bg-[#1877F2] flex items-center justify-center hover:scale-105 transition"
            >
              <Facebook className="w-4 h-4 text-white" />
            </a>
            <a
              href={settings.instagram_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center hover:scale-105 transition"
            >
              <Instagram className="w-4 h-4 text-white" />
            </a>
            <a
              href={settings.x_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="w-9 h-9 rounded-full bg-[#111111] flex items-center justify-center text-sm font-bold hover:scale-105 transition"
            >
              𝕏
            </a>
            <a
              href={settings.whatsapp_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center hover:scale-105 transition"
            >
              <MessageCircle className="w-4 h-4 text-white" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom copyright bar - extra bottom padding on mobile so it clears fixed MobileBottomNav */}
      <div
        className="bg-[#004420] text-white/90 text-xs pt-3.5 px-4 md:pb-3.5"
        style={{ paddingBottom: "calc(5.25rem + env(safe-area-inset-bottom))" }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <span className="font-semibold">{settings.copyright_text}</span>
          <span className="text-white/80">{settings.footer_description}</span>
        </div>
      </div>
    </footer>
  );
}
