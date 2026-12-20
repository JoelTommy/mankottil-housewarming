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
// ?v=3 busts the link-preview cache so WhatsApp fetches the new ivory-and-green
// invitation card instead of the earlier maroon one.
const shareImage = `${siteUrl}/og-invite.jpg?v=3`;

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
  themeColor: "#f6f1e6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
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
      <body>
        {/* Shows the cover only in a fresh tab: once unlocked, sessionStorage
            keeps it out of the way for the rest of the visit. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var h=document.documentElement;try{if(sessionStorage.getItem('mk-cover')==='1')return}catch(e){}h.classList.add('cover-on');})();",
          }}
        />
        {children}
      </body>
    </html>
  );
}
