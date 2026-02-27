import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "松本霖｜室內3D設計・VR漫遊體驗",
  description:
    "丈量 → 平面 → 3D → VR → 粗估預算，讓買方更快決定、讓房仲更好成交、讓賣方包裝未來。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body className="min-h-screen font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
