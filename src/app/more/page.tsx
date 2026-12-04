import Link from "next/link";
import {
  Info,
  Mail,
  ShieldCheck,
  FileText,
  AlertTriangle,
  UserCheck,
  Megaphone,
  ChevronRight,
} from "lucide-react";

export default function MorePage() {
  const links = [
    { label: "About Us", href: "/page/about-us", icon: Info },
    { label: "Contact Us", href: "/page/contact-us", icon: Mail },
    { label: "Privacy Policy", href: "/page/privacy-policy", icon: ShieldCheck },
    { label: "Terms and Conditions", href: "/page/terms-and-conditions", icon: FileText },
    { label: "Disclaimer", href: "/page/disclaimer", icon: AlertTriangle },
    { label: "Grievance Officer", href: "/grievance", icon: UserCheck },
  ];

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-5 space-y-4">
      <h1 className="text-xl font-black text-[#006B35]">More Information</h1>

      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100 overflow-hidden shadow-xs">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between px-4 py-3.5 hover:bg-[#F7F9F7] transition"
            >
              <span className="inline-flex items-center gap-3 text-sm sm:text-base font-semibold text-[#111111]">
                <Icon className="w-5 h-5 text-[#006B35]" />
                {item.label}
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </Link>
          );
        })}
      </div>

      <Link
        href="/advertise"
        className="flex items-center justify-between px-4 py-4 rounded-xl bg-[#FFD000] text-[#111111] font-extrabold shadow-xs hover:bg-[#f2c600] transition"
      >
        <span className="inline-flex items-center gap-3 text-base">
          <Megaphone className="w-5 h-5 text-[#006B35]" />
          Advertise With Us
        </span>
        <ChevronRight className="w-5 h-5" />
      </Link>
    </div>
  );
}
