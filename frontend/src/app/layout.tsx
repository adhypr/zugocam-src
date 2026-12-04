import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { Providers } from "@/providers/providers";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ZUGOCAM — Toko Kamera dan Perlengkapan Fotografi",
    template: "%s | ZUGOCAM",
  },
  description:
    "Temukan kamera, lensa, drone, dan perlengkapan fotografi pilihan di ZUGOCAM.",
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
