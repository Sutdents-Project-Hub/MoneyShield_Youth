import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoneyShield Youth · Cash Flow for Young Freelancers",
  description: "Practice pricing freelance work, negotiating deposits and planning for late payments.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
