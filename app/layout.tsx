import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Providers } from "./providers";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { resolveAssetSrc } from "@/lib/utils/paths";
import "@/styles/globals.scss";

const openRunde = localFont({
  src: [
    {
      path: "../public/fonts/OpenRunde-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/OpenRunde-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/OpenRunde-Semibold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-open-runde",
});

// Variable build of Open Runde (Latin subset, wght 400-700) made from the upstream sources,
// only for type that animates its weight. Not preloaded: it is used below the fold.
const openRundeVF = localFont({
  src: "../public/fonts/OpenRundeVF-latin.woff2",
  weight: "400 700",
  display: "swap",
  preload: false,
  variable: "--font-open-runde-vf",
});

export const metadata: Metadata = {
  title: {
    default: "Jonatan Designer Portfolio",
    template: "%s | Portfolio",
  },
  description: "Design Engineer & Technical UX Designer portfolio showcasing projects and work.",
  icons: {
    icon: resolveAssetSrc("/icon.png"),
    apple: resolveAssetSrc("/apple-icon.png"),
  },
};

// viewport-fit=cover exposes env(safe-area-inset-bottom) for the phone tab bar.
export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${openRunde.variable} ${openRundeVF.variable}`}>
      <body>
        <Providers>
          <SiteHeader />
          <main id="main-content">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
