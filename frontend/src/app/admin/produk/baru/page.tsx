"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { FormulirProduk } from "@/components/produk/formulir-produk";

import { useBuatProduk } from "@/features/produk/produk.hooks";

import { ApiError } from "@/lib/api-client";

export default function TambahProdukPage() {
  const router = useRouter();
  const buatProduk = useBuatProduk();

  async function handleSubmit(
    input: Parameters<
      typeof buatProduk.mutateAsync
    >[0],
  ) {
    try {
      const respons = await buatProduk.mutateAsync(input);

      toast.success(
        respons.message ?? "Produk berhasil ditambahkan.",
      );

      router.push("/admin/produk");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Gagal menambahkan produk.",
      );

      throw error;
    }
  }

  return (
    <section className="min-h-screen bg-[#F4F5F7] px-4 py-10 md:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin/produk"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#737987] hover:text-[#171717]"
        >
          <ArrowLeft size={17} />
          Kembali ke Produk
        </Link>

        <div className="mb-8 mt-7">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#A48600]">
            Product Management
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#171717]">
            Tambah Produk Baru
          </h1>

          <p className="mt-2 text-sm text-[#737987]">
            Lengkapi informasi kamera dan perlengkapan fotografi.
          </p>
        </div>

        <FormulirProduk
          isPending={buatProduk.isPending}
          onSubmit={handleSubmit}
        />
      </div>
    </section>
  );
}
