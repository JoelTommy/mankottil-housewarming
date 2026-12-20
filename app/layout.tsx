import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manjari } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-jetbrains",
  display: "swap",
});

const manjari = Manjari({
  subsets: ["malayalam", "latin"],
  weight: ["400", "700"],
  variable: "--font-manjari",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Housewarming · Mankottil House",
  description:
    "Five o'clock, Mankottil House. Evening opens 5:00 PM, dinner served from 5:30 PM — Saturday 26 December 2026 at Mankottil House, Mutholapuram, Elanji, Ernakulam, Kerala. Get directions on Google Maps.",
  openGraph: {
    title: "Housewarming · Mankottil House",
    description:
      "Evening opens 5:00 PM, dinner served from 5:30 PM — Saturday 26 December 2026 at Mankottil House, Mutholapuram, Elanji, Ernakulam, Kerala.",
    images: ["/generated/house-gold.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#14110F",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${jetbrains.variable} ${manjari.variable}`}>{children}</body>
    </html>
  );
}
