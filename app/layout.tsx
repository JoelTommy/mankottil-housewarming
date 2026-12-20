import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  axes: ["opsz"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = "https://mankottil-housewarming.vercel.app";
const shareTitle = "You’re Invited · Housewarming at Mankottil House";
const shareDescription =
  "Tomy Joseph & family invite you to the housewarming at Mankottil House — Saturday, 26 December 2026, evening from 5:00 PM, dinner from 5:30 PM.";
// ?v=2 busts the link-preview cache so WhatsApp fetches the invitation card
// instead of the older house image it scraped before.
const shareImage = `${siteUrl}/og-invite.jpg?v=2`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Housewarming · Mankottil House",
  description:
    "Tomy Joseph & family invite you to bless their new home — Saturday, 26 December 2026 at Mankottil House, Mutholapuram, Elanji, Ernakulam, Kerala. Evening from 5:00 PM, dinner from 5:30 PM. Get directions on Google Maps.",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Mankottil House",
    title: shareTitle,
    description: shareDescription,
    images: [
      {
        url: shareImage,
        secureUrl: shareImage,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "You’re Invited to the housewarming at Mankottil House — With love, Tomy Joseph and Family",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [shareImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#190a0d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
