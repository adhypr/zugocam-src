"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Heart, ShoppingCart } from "lucide-react";

import type { ItemWishlist } from "@/features/wishlist/wishlist.types";
import { formatRupiah } from "@/lib/format-rupiah";

interface KartuWishlistProps {
  readonly item: ItemWishlist;
  readonly terpilih: boolean;
  readonly onTogglePilih: (id: string) => void;
  readonly onTambahKeranjang: (item: ItemWishlist) => boolean;
  readonly onHapusWishlist: (item: ItemWishlist) => void;
}

function getInfoStok(stock: number) {
  if (stock > 5) {
    return {
      label: "Tersedia",
      dotClass: "bg-emerald-500",
      textClass: "text-emerald-700",
    };
  }
  if (stock > 0) {
    return {
      label: `Stok Terbatas (${stock})`,
      dotClass: "bg-orange-500",
      textClass: "text-orange-700",
    };
  }
  return {
    label: "Stok Habis",
    dotClass: "bg-red-500",
    textClass: "text-red-600",
  };
}

export function KartuWishlist({
  item,
  terpilih,
  onTogglePilih,
  onTambahKeranjang,
  onHapusWishlist,
}: KartuWishlistProps) {
  const { t } = useBahasa();

  const router = useRouter();
  const hrefProduk = `/produk/${encodeURIComponent(item.slug)}`;
  const stokAda = item.stock > 0;
  const infoStok = getInfoStok(item.stock);

  function handleBeliSekarang() {
    if (!stokAda) return;
    const berhasil = onTambahKeranjang(item);
    if (berhasil) {
      router.push("/checkout");
    }
  }

  return (
    <article className="group flex flex-col justify-between rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717]">
      {/* Frame Gambar + Checkbox Kiri Atas + Hati Merah Kanan Atas */}
      <div>
        <div className="relative aspect-square overflow-hidden border-b border-[#F1F3F5] bg-[#F9FAFB]">
          <Link href={hrefProduk} className="block size-full">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                unoptimized
                className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[#C6CAD2]">
                <Camera size={56} strokeWidth={1.1} />
              </div>
            )}
          </Link>

          <label
            aria-label={t(`Pilih ${item.name}`)}
            className="absolute left-2.5 top-2.5 flex size-7 cursor-pointer items-center justify-center rounded-none border border-[#D4D4D4] bg-white transition hover:border-[#171717]"
          >
            <input
              type="checkbox"
              checked={terpilih}
              onChange={() => onTogglePilih(item.id)}
              className="size-3.5 cursor-pointer accent-[#171717]"
            />
          </label>

          <button
            type="button"
            onClick={() => onHapusWishlist(item)}
            aria-label={t(`Hapus ${item.name} dari wishlist`)}
            className="absolute right-2.5 top-2.5 flex size-7 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#DC2626] transition hover:border-[#DC2626] hover:bg-red-50"
          >
            <Heart className="size-3.5 fill-[#DC2626]" />
          </button>
        </div>

        {/* Detail Produk */}
        <Link href={hrefProduk} className="block space-y-1.5 p-3.5 pb-2">
          <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
            <span className="truncate text-[#9A7D00]">
              {item.categoryName ?? "ZUGOCAM"}
            </span>
            {item.brand && (
              <span className="truncate text-[#737373]">{item.brand}</span>
            )}
          </div>

          <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-black uppercase leading-snug text-[#171717] transition group-hover:underline">
            {item.name}
          </h3>

          <p className="text-base font-black text-[#171717]">
            {formatRupiah(item.price)}
          </p>

          <div className="flex items-center gap-1.5 pt-0.5 text-[11px] font-semibold">
            <span className={`size-2 shrink-0 ${infoStok.dotClass}`} />
            <span className={infoStok.textClass}>
              <T>{infoStok.label}</T>
            </span>
          </div>
        </Link>
      </div>

      {/* 3 Tombol Aksi Bertumpuk */}
      <div className="space-y-1.5 p-3.5 pt-2">
        <button
          type="button"
          disabled={!stokAda}
          onClick={handleBeliSekarang}
          className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-none text-[11px] font-black uppercase tracking-wide transition ${
            stokAda
              ? "bg-[#FFD400] text-[#171717] hover:bg-[#E5BE00]"
              : "cursor-not-allowed bg-[#F4F5F7] text-[#9CA3AF]"
          }`}
        >
          <ShoppingCart className="size-3.5" />
          <span>
            <T>{stokAda ? "Beli Sekarang" : "Stok Habis"}</T>
          </span>
        </button>

        <button
          type="button"
          disabled={!stokAda}
          onClick={() => onTambahKeranjang(item)}
          className={`flex h-8 w-full items-center justify-center gap-1.5 rounded-none border text-[11px] font-bold uppercase tracking-wide transition ${
            stokAda
              ? "border-[#171717] bg-white text-[#171717] hover:bg-[#F9FAFB]"
              : "cursor-not-allowed border-[#E5E7EB] bg-[#F9FAFB] text-[#9CA3AF]"
          }`}
        >
          <ShoppingCart className="size-3.5" />
          <span>
            <T>{"Tambah ke Keranjang"}</T>
          </span>
        </button>

        <Link
          href={hrefProduk}
          className="flex h-8 w-full items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[11px] font-bold uppercase tracking-wide text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
        >
          <T>{"Lihat Produk"}</T>
        </Link>
      </div>
    </article>
  );
}
