import { Suspense } from "react";
import type { Metadata } from "next";
import { FormulirMasuk } from "@/components/autentikasi/formulir-masuk";
import { KartuAutentikasi } from "@/components/autentikasi/kartu-autentikasi";

export const metadata: Metadata = {
  title: "Masuk",
  description:
    "Masuk ke akun ZUGOCAM untuk berbelanja kamera dan perlengkapan fotografi.",
};
export default function Page() {
  return (
    <KartuAutentikasi>
      <Suspense fallback={<p role="status">Memuat formulir...</p>}>
        <FormulirMasuk />
      </Suspense>
    </KartuAutentikasi>
  );
}
