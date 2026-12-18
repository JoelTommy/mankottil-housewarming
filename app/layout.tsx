import type { Metadata, Viewport } from "next";
import { Fraunces, Chilanka, Manjari, Noto_Serif_Malayalam } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  axes: ["opsz"],
});

const chilanka = Chilanka({
  subsets: ["malayalam", "latin"],
  weight: "400",
  variable: "--font-chilanka",
});

const notoSerifMl = Noto_Serif_Malayalam({
  subsets: ["malayalam"],
  weight: ["400", "700", "900"],
  variable: "--font-noto-ml",
});

const manjari = Manjari({
  subsets: ["malayalam", "latin"],
  weight: ["400", "700"],
  variable: "--font-manjari",
});

export const metadata: Metadata = {
  title: "വീട് വെഞ്ചരിപ്പ് · Mankottil House",
  description:
    "A bilingual English and Malayalam housewarming invitation for Mankottil House in Elanji, Ernakulam, Kerala, on 26 December 2026. A navy line draws itself down the page as you scroll and leads to a Google Maps button.",
  openGraph: {
    title: "വീട് വെഞ്ചരിപ്പ് · Mankottil House",
    description:
      "Join us for prayer, blessing and dinner at Mankottil House, Elanji, Ernakulam — 26 December 2026, 5 PM onwards.",
    images: ["/generated/mankottil-house.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#EFE6D6",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fraunces.variable} ${chilanka.variable} ${notoSerifMl.variable} ${manjari.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
