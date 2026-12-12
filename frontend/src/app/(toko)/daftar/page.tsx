import { Suspense } from "react";
import type { Metadata } from "next";
import { FormulirDaftar } from "@/components/autentikasi/formulir-daftar";
import { KartuAutentikasi } from "@/components/autentikasi/kartu-autentikasi";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description: "Buat akun ZUGOCAM dan temukan perlengkapan fotografi terbaik.",
};
export default function Page() {
  return (
    <KartuAutentikasi daftar>
      <Suspense fallback={<p role="status">Memuat formulir...</p>}>
        <FormulirDaftar />
      </Suspense>
    </KartuAutentikasi>
  );
}
