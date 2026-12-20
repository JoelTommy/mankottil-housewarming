import type { Metadata, Viewport } from "next";
import { Fraunces } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Housewarming · Mankottil House",
  description:
    "Tomy Joseph & family invite you to bless their new home — Saturday, 26 December 2026 at Mankottil House, Mutholapuram, Elanji, Ernakulam, Kerala. Evening from 5:00 PM, dinner from 5:30 PM. Get directions on Google Maps.",
  openGraph: {
    title: "Housewarming · Mankottil House",
    description:
      "Saturday, 26 December 2026 at Mankottil House, Mutholapuram, Elanji, Ernakulam. Evening from 5:00 PM, dinner from 5:30 PM.",
    images: ["/generated/house-gold.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#2b070d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fraunces.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
