"use client";
import { T } from "@/i18n/text";

import { useState } from "react";
import { Camera, Plus, ShoppingCart } from "lucide-react";

import { KartuProduk } from "@/components/produk/kartu-produk";
import { useDaftarProduk } from "@/features/produk/produk.hooks";
import type { Produk } from "@/features/produk/produk.types";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import { formatRupiah } from "@/lib/format-rupiah";

interface ProdukTerkaitBundleProps {
  readonly produkUtama: Produk;
}

export function ProdukTerkaitBundle({ produkUtama }: ProdukTerkaitBundleProps) {
  const { tambahKeKeranjang } = useAksiBelanja();

  const { data } = useDaftarProduk({
    kategori: produkUtama.category.slug,
    limit: 6,
    sort: "newest",
  });

  const produkTerkait = (data?.data ?? [])
    .filter((item) => item.id !== produkUtama.id)
    .slice(0, 4);

  const kandidatBundle = [produkUtama, ...produkTerkait.slice(0, 2)];
  const [idTercentang, setIdTercentang] = useState<Record<string, boolean>>({});

  function apakahTercentang(id: string): boolean {
    return idTercentang[id] ?? true;
  }

  function toggleItemBundle(id: string) {
    setIdTercentang((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? true),
    }));
  }

  const itemTerpilih = kandidatBundle.filter((item) =>
    apakahTercentang(item.id),
  );
  const totalBundle = itemTerpilih.reduce<number>(
    (acc, item) => acc + Number(item.price),
    0,
  );

  function handleTambahSemua() {
    for (const item of itemTerpilih) {
      if (item.stock <= 0) continue;
      const berhasil = tambahKeKeranjang(
        {
          id: item.id,
          name: item.name,
          slug: item.slug,
          sku: item.sku,
          brand: item.brand,
          price: item.price,
          stock: item.stock,
          imageUrl: item.imageUrl,
        },
        1,
      );
      if (!berhasil) break;
    }
  }

  if (produkTerkait.length === 0) {
    return null;
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1.55fr_0.75fr]">
      {/* Kiri: Produk Terkait */}
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
            <T>{"Produk Terkait"}</T>
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {produkTerkait.map((item) => (
            <KartuProduk key={item.id} produk={item} />
          ))}
        </div>
      </div>

      {/* Kanan: Sering Dibeli Bersama */}
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
            <T>{"Sering Dibeli Bersama"}</T>
          </h2>
        </div>

        <div className="rounded-none border border-[#E5E7EB] bg-white p-4">
          {/* Preview gambar + tanda plus */}
          <div className="mb-4 flex items-center justify-center gap-2">
            {kandidatBundle.map((item, index) => (
              <div key={item.id} className="flex items-center gap-2">
                <div className="flex size-16 items-center justify-center overflow-hidden rounded-none border border-[#E5E7EB] bg-[#F9FAFB] p-1">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Camera className="size-6 text-[#9CA3AF]" />
                  )}
                </div>
                {index < kandidatBundle.length - 1 && (
                  <Plus className="size-4 shrink-0 text-[#525252]" />
                )}
              </div>
            ))}
          </div>

          {/* Checklist item bundle */}
          <div className="space-y-2 border-t border-[#E5E7EB] pt-3">
            {kandidatBundle.map((item) => {
              const aktif = apakahTercentang(item.id);
              return (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center justify-between gap-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={aktif}
                      onChange={() => toggleItemBundle(item.id)}
                      className="size-3.5 shrink-0 accent-[#171717]"
                    />
                    <span className="truncate font-medium text-[#171717]">
                      {item.name}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold text-[#171717]">
                    {formatRupiah(item.price)}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
            <span className="text-xs font-bold text-[#525252]">
              Total ({itemTerpilih.length}
              <T>{" Produk)"}</T>
            </span>
            <span className="text-base font-black text-[#171717]">
              {formatRupiah(totalBundle)}
            </span>
          </div>

          <button
            type="button"
            disabled={itemTerpilih.length === 0}
            onClick={handleTambahSemua}
            className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="size-4" />
            <T>{"Tambah Semua ke Keranjang"}</T>
          </button>
        </div>
      </div>
    </section>
  );
}
