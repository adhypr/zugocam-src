import type { ReactNode } from "react";
import { LanguageProvider } from "@/i18n/language-provider";

import { PitaPengumuman } from "@/components/layout/pita-pengumuman";
import { HeaderToko } from "@/components/layout/header-toko";
import { NavigasiToko } from "@/components/layout/navigasi-toko";
import { BagianNewsletter } from "@/components/layout/bagian-newsletter";
import { FooterInformasi } from "@/components/layout/footer-informasi";
import { TombolKeAtas } from "@/components/layout/tombol-ke-atas";
import { ModalPromptMasuk } from "@/components/keranjang/modal-prompt-masuk";
import { BarPerbandingan } from "@/components/produk/bar-perbandingan";
import { TipografiToko } from "@/components/layout/tipografi-toko";

interface TokoLayoutProps {
  children: ReactNode;
}

export default function TokoLayout({ children }: TokoLayoutProps) {
  return (
    <LanguageProvider>
      <TipografiToko>
        <PitaPengumuman />

        <HeaderToko />

        <NavigasiToko />

        <main className="min-h-[60vh]">{children}</main>

        <BagianNewsletter />

        <FooterInformasi />

        <TombolKeAtas />

        <ModalPromptMasuk />

        <BarPerbandingan />
      </TipografiToko>
    </LanguageProvider>
  );
}
