"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import {
  ArrowLeft,
  PackageSearch,
} from "lucide-react";

import { toast } from "sonner";

import { FormulirProduk } from "@/components/produk/formulir-produk";

import {
  useProdukAdmin,
  useUbahProduk,
} from "@/features/produk/produk.hooks";

import type {
  ProdukInput,
} from "@/features/produk/produk.types";

import { ApiError } from "@/lib/api-client";

export default function EditProdukPage() {
  const router = useRouter();

  const params = useParams<{ id: string }>();

  const produkQuery = useProdukAdmin(params.id);

  const ubahProduk = useUbahProduk();

  async function handleSubmit(input: ProdukInput) {
    try {
      const respons = await ubahProduk.mutateAsync({
        id: params.id,
        input,
      });

      toast.success(
        respons.message ?? "Produk berhasil diperbarui.",
      );

      router.push("/admin/produk");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Gagal memperbarui produk.",
      );

      throw error;
    }
  }

  if (produkQuery.isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] p-10">
        <div className="mx-auto h-96 max-w-4xl animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (produkQuery.isError || !produkQuery.data?.data.product) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] px-4 py-24 text-center">
        <PackageSearch
          size={50}
          className="mx-auto text-[#A0A5AF]"
        />

        <h1 className="mt-5 text-2xl font-black text-[#171717]">
          Produk tidak ditemukan
        </h1>

        <Link
          href="/admin/produk"
          className="mt-6 inline-flex rounded-xl bg-[#FFD400] px-5 py-3 text-sm font-bold text-[#171717]"
        >
          Kembali ke Produk
        </Link>
      </div>
    );
  }

  const produk = produkQuery.data.data.product;

  if (!produk.isActive) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] px-4 py-24 text-center">
        <h1 className="text-2xl font-black text-[#171717]">
          Produk sudah dinonaktifkan
        </h1>

        <Link
          href="/admin/produk"
          className="mt-6 inline-flex rounded-xl bg-[#FFD400] px-5 py-3 text-sm font-bold text-[#171717]"
        >
          Kembali ke Produk
        </Link>
      </div>
    );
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
            Edit Produk
          </h1>

          <p className="mt-2 text-sm text-[#737987]">
            Perbarui informasi {produk.name}.
          </p>
        </div>

        <FormulirProduk
          initialValues={produk}
          isPending={ubahProduk.isPending}
          onSubmit={handleSubmit}
        />
      </div>
    </section>
  );
}
