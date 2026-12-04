import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getActiveCategories, getWebsiteSettings, getGrievanceDetails } from "@/lib/queries";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileBottomNav } from "@/components/MobileBottomNav";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#006B35",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = getWebsiteSettings();
  return {
    title: {
      default: `${settings.site_name} / UNCUT - ${settings.tagline_te}`,
      template: `%s | ${settings.site_name}`,
    },
    description: settings.footer_description,
    openGraph: {
      title: `${settings.site_name} / UNCUT`,
      description: settings.footer_description,
      siteName: settings.site_name,
      type: "website",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getWebsiteSettings();
  const categories = getActiveCategories();
  const grievance = getGrievanceDetails();

  return (
    <html lang="te">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Noto+Sans+Telugu:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F7F9F7] text-[#111111] antialiased">
        <SiteHeader settings={settings} categories={categories} />
        <main className="flex-1 w-full pb-20 md:pb-0">{children}</main>
        <SiteFooter settings={settings} grievance={grievance} />
        <MobileBottomNav />
      </body>
    </html>
  );
}
