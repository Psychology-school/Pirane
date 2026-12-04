import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "پیرانه | زیست‌بوم خودشناسی، ژرف‌اندیشی و رشد انسان",
  description: "سامانه جامع خودشناسی، ارزیابی، تمرین، برنامه‌ریزی، مشاوره، آموزش و همراهی هوشمند پیرانه",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
