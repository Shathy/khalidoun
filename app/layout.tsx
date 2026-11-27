// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL!),
  title: {
    default: "خالدون | منصة توثيق سير الشهداء",
    template: "%s | خالدون",
  },
  description: "منصة رقمية رسمية لتوثيق سير الشهداء وصورهم وربطهم بمواطن ميلادهم وجبهات استشهادهم.",
  openGraph: { type: "website", locale: "ar_YE", siteName: "خالدون" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://ik.imagekit.io" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Amiri:wght@400;700&display=swap"
          rel="stylesheet" />
      </head>
      <body className="min-h-dvh antialiased">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
