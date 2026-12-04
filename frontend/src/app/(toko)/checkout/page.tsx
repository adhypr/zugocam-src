"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import { AlertCircle, ArrowLeft, LockKeyhole } from "lucide-react";

import { toast } from "sonner";

import {
  FormulirPenerima,
  type DataPenerima,
} from "@/components/checkout/formulir-penerima";

import { FormulirAlamat } from "@/components/checkout/formulir-alamat";

import { MetodePembayaran } from "@/components/checkout/metode-pembayaran";

import { RingkasanCheckout } from "@/components/checkout/ringkasan-checkout";

import { usePenggunaAktif } from "@/features/autentikasi/autentikasi.hooks";
import { useKeranjangStore } from "@/features/keranjang/keranjang.store";

import { useBuatPesanan } from "@/features/pesanan/pesanan.hooks";

import type {
  AlamatPesanan,
  MetodePembayaran as JenisMetodePembayaran,
} from "@/features/pesanan/pesanan.types";

// Nilai awal informasi penerima.
const PENERIMA_AWAL: DataPenerima = {
  name: "",
  email: "",
  phone: "",
};

// Nilai awal alamat pengiriman.
const ALAMAT_AWAL: AlamatPesanan = {
  recipientName: "",
  phone: "",
  province: "",
  city: "",
  district: "",
  postalCode: "",
  streetAddress: "",
};

// Halaman checkout pelanggan.
export default function HalamanCheckout() {
  const router = useRouter();
  const { data: user, isLoading: isAuthLoading } = usePenggunaAktif();

  const items = useKeranjangStore((state) => state.items);

  const isHydrated = useKeranjangStore((state) => state.isHydrated);

  const kosongkanKeranjang = useKeranjangStore(
    (state) => state.kosongkanKeranjang,
  );

  const mutation = useBuatPesanan();

  const [penerima, setPenerima] = useState<DataPenerima>(PENERIMA_AWAL);

  const [alamat, setAlamat] = useState<AlamatPesanan>(ALAMAT_AWAL);

  const [metodePembayaran, setMetodePembayaran] =
    useState<JenisMetodePembayaran>("QRIS_MANUAL");

  const [catatan, setCatatan] = useState("");

  const [errorForm, setErrorForm] = useState("");

  // Memulihkan keranjang sebelum halaman checkout diproses.
  useEffect(() => {
    void useKeranjangStore.persist.rehydrate();
  }, []);

  // Mengalihkan pengguna yang sudah login apabila keranjang memang kosong.
  useEffect(() => {
    if (!isAuthLoading && user && isHydrated && items.length === 0) {
      router.replace("/keranjang");
    }
  }, [isAuthLoading, user, isHydrated, items.length, router]);

  // Memastikan informasi penerima dan alamat lengkap.
  function validasiForm(): string | null {
    if (
      penerima.name.trim().length < 2 ||
      penerima.email.trim().length === 0 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(penerima.email) ||
      penerima.phone.trim().length < 8
    ) {
      return "Lengkapi nama, email, dan nomor telepon dengan benar.";
    }

    const nilaiAlamat = [
      alamat.recipientName,
      alamat.phone,
      alamat.province,
      alamat.city,
      alamat.district,
      alamat.postalCode,
      alamat.streetAddress,
    ];

    if (nilaiAlamat.some((nilai) => nilai.trim().length === 0)) {
      return "Lengkapi seluruh informasi alamat pengiriman.";
    }

    if (items.length === 0) {
      return "Keranjang belanja masih kosong.";
    }

    return null;
  }

  // Membuat pesanan dengan data produk dari keranjang.
  async function prosesPesanan() {
    const pesanValidasi = validasiForm();

    if (pesanValidasi) {
      setErrorForm(pesanValidasi);
      toast.error(pesanValidasi);
      return;
    }

    setErrorForm("");

    try {
      const response = await mutation.mutateAsync({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),

        customerName: penerima.name.trim(),
        customerEmail: penerima.email.trim(),
        customerPhone: penerima.phone.trim(),

        shippingAddress: alamat,

        paymentMethod: metodePembayaran,

        ...(catatan.trim()
          ? {
              customerNote: catatan.trim(),
            }
          : {}),
      });

      // Keranjang hanya dikosongkan setelah server berhasil membuat order.
      kosongkanKeranjang();

      toast.success("Pesanan berhasil dibuat.");

      router.push(`/pesanan/${encodeURIComponent(response.data.id)}`);
    } catch (error) {
      const pesan =
        error instanceof Error
          ? error.message
          : "Pesanan belum berhasil dibuat.";

      setErrorForm(pesan);

      toast.error(pesan);
    }
  }

  if (!isHydrated || isAuthLoading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-neutral-50 px-4">
        <p className="text-sm text-neutral-500">Menyiapkan checkout...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-neutral-50 px-4">
        <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#FFD400] text-[#171717]">
            <LockKeyhole className="size-7" />
          </div>
          <h1 className="mt-5 text-xl font-extrabold text-neutral-950">
            Masuk diperlukan untuk checkout
          </h1>
          <p className="mt-2 text-xs leading-6 text-neutral-500">
            Silakan masuk ke akun ZUGOCAM terlebih dahulu sebelum melanjutkan
            proses pembayaran pesanan.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/masuk?next=%2Fcheckout"
              className="inline-flex h-11 items-center rounded-xl bg-[#FFD400] px-5 text-xs font-extrabold text-[#171717] transition hover:bg-[#E9BD00]"
            >
              Masuk ke Akun
            </Link>
            <Link
              href="/wishlist"
              className="inline-flex h-11 items-center rounded-xl border border-neutral-200 px-5 text-xs font-bold text-neutral-700 transition hover:border-[#FFD400]"
            >
              Lihat Wishlist
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-neutral-50 px-4">
        <p className="text-sm text-neutral-500">Mengalihkan ke keranjang...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-50">
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/keranjang"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft className="size-4" />
            Kembali ke keranjang
          </Link>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-yellow-400 text-neutral-950">
              <LockKeyhole className="size-5" />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                Secure checkout
              </p>

              <h1 className="mt-1 text-2xl font-extrabold text-neutral-950 sm:text-3xl">
                Selesaikan pesanan
              </h1>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        <div className="space-y-5">
          <FormulirPenerima
            value={penerima}
            onChange={setPenerima}
            disabled={mutation.isPending}
          />

          <FormulirAlamat
            value={alamat}
            onChange={setAlamat}
            disabled={mutation.isPending}
          />

          <MetodePembayaran
            value={metodePembayaran}
            onChange={setMetodePembayaran}
            disabled={mutation.isPending}
          />

          <section className="rounded-2xl border border-neutral-200 bg-white p-5">
            <label className="block space-y-2">
              <span className="text-sm font-bold text-neutral-900">
                Catatan pesanan
              </span>

              <textarea
                value={catatan}
                onChange={(event) => setCatatan(event.target.value)}
                maxLength={900}
                rows={3}
                disabled={mutation.isPending}
                placeholder="Catatan tambahan untuk toko (opsional)"
                className="w-full resize-y rounded-xl border border-neutral-200 px-3 py-3 text-sm leading-6 outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
              />
            </label>
          </section>

          {errorForm && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 size-5 shrink-0" />

              <p className="leading-6">{errorForm}</p>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24">
          <RingkasanCheckout
            items={items}
            isSubmitting={mutation.isPending}
            onSubmit={() => {
              void prosesPesanan();
            }}
          />
        </div>
      </section>
    </main>
  );
}
