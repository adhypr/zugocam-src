import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { Providers } from "@/providers/providers";

import "@fontsource-variable/google-sans-flex";
import "./globals.css";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ZUGOCAM — Toko Kamera dan Perlengkapan Fotografi",
    template: "%s | ZUGOCAM",
  },
  description:
    "Temukan kamera, lensa, drone, dan perlengkapan fotografi pilihan bergaransi resmi di ZUGOCAM.",
  applicationName: "ZUGOCAM",
  keywords: [
    "ZUGOCAM",
    "kamera",
    "kamera mirrorless",
    "kamera DSLR",
    "lensa kamera",
    "fotografi",
    "drone",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "ZUGOCAM",
    title: "ZUGOCAM — Toko Kamera dan Perlengkapan Fotografi",
    description:
      "Temukan kamera, lensa, drone, dan perlengkapan fotografi pilihan bergaransi resmi di ZUGOCAM.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZUGOCAM — Toko Kamera dan Perlengkapan Fotografi",
    description:
      "Temukan kamera, lensa, drone, dan perlengkapan fotografi pilihan bergaransi resmi di ZUGOCAM.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFD400",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="id">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
