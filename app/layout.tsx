import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "介護事業所 収益シミュレータ",
  description: "特別養護老人ホーム向けの介護報酬計算ツール",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
