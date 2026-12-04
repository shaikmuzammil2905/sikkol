import {
  Megaphone,
  Phone,
  Mail,
  Globe,
  MessageCircle,
  LayoutTemplate,
  Newspaper,
  PlayCircle,
  Layers,
} from "lucide-react";
import { getWebsiteSettings } from "@/lib/queries";
import { AdvertiseForm } from "@/components/AdvertiseForm";

export const dynamic = "force-dynamic";

export default function AdvertisePage() {
  const settings = getWebsiteSettings();
  const phoneDigits = settings.contact_phone.replace(/\D/g, "");

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-5 space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#006B35] via-[#004D25] to-[#111111] text-white p-6 sm:p-8 border-2 border-[#FFD000] shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 bg-[#FFD000] text-[#111111] text-xs font-black px-3 py-1 rounded-full uppercase">
              <Megaphone className="w-3.5 h-3.5" /> Advertising &amp; Partnerships
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-[#FFD000]">Advertise With Us</h1>
            <p className="text-sm sm:text-base text-white/90">
              Reach Thousands of Readers Daily in Srikakulam, Andhra Pradesh &amp; Beyond with{" "}
              <strong>{settings.site_name} / UNCUT</strong>.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur rounded-xl p-4 sm:p-5 border border-white/20 space-y-3 shrink-0">
            <a
              href={`tel:${settings.contact_phone}`}
              className="w-full bg-[#FFD000] hover:bg-[#f2c600] text-[#111111] font-black text-lg px-5 py-2.5 rounded-full flex items-center justify-center gap-2 transition"
            >
              <Phone className="w-5 h-5" /> {settings.contact_phone}
            </a>
            <a
              href={`https://wa.me/91${phoneDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm px-5 py-2.5 rounded-full flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Enquiry
            </a>
          </div>
        </div>
      </div>

      {/* Placement Opportunities */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Homepage Banner",
            desc: "High-visibility hero & sidebar placements on desktop and mobile.",
            icon: LayoutTemplate,
          },
          {
            title: "News Article Pages",
            desc: "Targeted ad slots inside Telugu news articles & related stories.",
            icon: Newspaper,
          },
          {
            title: "Category Pages",
            desc: "Reach audiences in Politics, Jobs, Agriculture, Sports & more.",
            icon: Layers,
          },
          {
            title: "Video / UNCUT",
            desc: "Video sponsorships, lower-thirds & exclusive interview branding.",
            icon: PlayCircle,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="bg-white rounded-xl border border-gray-200 p-4 space-y-2 shadow-2xs"
            >
              <div className="w-10 h-10 rounded-lg bg-[#006B35]/10 text-[#006B35] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-base text-[#111111]">{item.title}</h2>
              <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Form + Contact Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-xs">
          <h2 className="text-xl font-black text-[#006B35] mb-4">
            Send an Advertising Enquiry
          </h2>
          <AdvertiseForm />
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4 h-fit">
          <h2 className="text-lg font-extrabold text-[#111111] border-b border-gray-100 pb-2">
            Direct Contact
          </h2>
          <div className="space-y-3 text-sm">
            <a
              href={`tel:${settings.contact_phone}`}
              className="flex items-center gap-3 text-gray-800 hover:text-[#006B35] font-semibold"
            >
              <Phone className="w-4 h-4 text-[#006B35]" />
              {settings.contact_phone}
            </a>
            <a
              href={`mailto:${settings.advertise_email}`}
              className="flex items-center gap-3 text-gray-800 hover:text-[#006B35] font-semibold break-all"
            >
              <Mail className="w-4 h-4 text-[#006B35]" />
              {settings.advertise_email}
            </a>
            <a
              href={settings.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-gray-800 hover:text-[#006B35] font-semibold break-all"
            >
              <Globe className="w-4 h-4 text-[#006B35]" />
              {settings.website_url.replace(/^https?:\/\//, "")}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
