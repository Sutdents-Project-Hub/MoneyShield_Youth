import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoneyShield Youth · 青年接案現金流",
  description: "練習接案報價、收款與現金流決策。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-TW">
      <body>{children}</body>
    </html>
  );
}
