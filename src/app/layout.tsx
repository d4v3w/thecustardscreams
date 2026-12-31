import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Bebas_Neue, Geist } from "next/font/google";
import type { ReactNode } from "react";
import { Site } from "~/components/site/Site";
import { CookieConsentProvider } from "~/contexts/CookieConsentContext";
import "~/styles/globals.css";
import "~/styles/punk-icons.css";
import "~/styles/punk-typography.css";
import "~/styles/site.css";
import { LayoutCookieComponents } from "./LayoutCookieComponents";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-bebas-neue",
  display: "swap",
  preload: true,
});

const logo = (size: number) => ({
  url: `/android-chrome-${size}x${size}.png`,
  width: size,
  height: size,
  alt: "The Custard Screams Logo",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.thecustardscreams.com"),
  title: {
    default: "The Custard Screams",
    template: "%s | The Custard Screams",
  },
  description: "London based Post Hardcore Punk Rock Band",
  applicationName: "The Custard Screams",
  // No title or description here: each page's own are used.
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "The Custard Screams",
    images: [logo(512), logo(192)],
  },
  twitter: { card: "summary", images: [logo(512)] },
  icons: {
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
    icon: [
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
    ],
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en-GB"
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${bebasNeue.variable}`}
    >
      <body className="bg-black text-white">
        <CookieConsentProvider>
          <Site />
          {/* Detail views, each a dialog over the site. Other pages add nothing. */}
          {children}
          <LayoutCookieComponents />
        </CookieConsentProvider>
        {/* Visit counting with no cookies, so it needs no consent. Only the
            real domain is counted, not previews or test runs. */}
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="144c52c9-a024-48f7-aa66-4e8d90192547"
          data-domains="www.thecustardscreams.com,thecustardscreams.com"
        />
      </body>
    </html>
  );
}
