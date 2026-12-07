"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  LockKeyhole,
  MapPin,
  Pencil,
  Truck,
  User,
} from "lucide-react";

import {
  DAFTAR_KURIR_ZUGOCAM,
  type BankVirtualAccount,
  type VoucherTerpilih,
} from "@/features/checkout/checkout-draft.store";
import type { ItemKeranjang } from "@/features/keranjang/keranjang.types";
import type {
  AlamatPesanan,
  MetodePembayaran,
} from "@/features/pesanan/pesanan.types";
import { formatRupiah } from "@/lib/format-rupiah";

import type { InfoPelangganCheckout } from "./tahap-pengiriman";

interface TahapKonfirmasiProps {
  readonly pelanggan: InfoPelangganCheckout;
  readonly alamat: AlamatPesanan;
  readonly kurirId: string;
  readonly metodePembayaran: MetodePembayaran;
  readonly bankVa: BankVirtualAccount;
  readonly catatan: string;
  readonly items: ItemKeranjang[];
  readonly totalQty: number;
  readonly subtotal: number;
  readonly voucher: VoucherTerpilih | null;
  readonly setujuSyarat: boolean;
  readonly onToggleSetujuSyarat: (value: boolean) => void;
  readonly sedangMembuat: boolean;
  readonly onKembaliUbah: () => void;
  readonly onBuatPesanan: () => void;
}

function labelMetodeBayar(
  metode: MetodePembayaran,
  bankVa: BankVirtualAccount,
): { judul: string; deskripsi: string } {
  if (metode === "TRANSFER_MANUAL") {
    return {
      judul: `Virtual Account (${bankVa})`,
      deskripsi: `Pembayaran melalui Virtual Account / Transfer Bank ${bankVa}`,
    };
  }
  if (metode === "COD") {
    return {
      judul: "Bayar di Tempat (COD)",
      deskripsi: "Pembayaran tunai langsung saat kurir tiba",
    };
  }
  return {
    judul: "QRIS & E-Wallet",
    deskripsi: "Scan QRIS resmi ZUGOCAM via m-Banking / e-Wallet",
  };
}

export function TahapKonfirmasi({
  pelanggan,
  alamat,
  kurirId,
  metodePembayaran,
  bankVa,
  catatan,
  items,
  totalQty,
  subtotal,
  voucher,
  setujuSyarat,
  onToggleSetujuSyarat,
  sedangMembuat,
  onKembaliUbah,
  onBuatPesanan,
}: TahapKonfirmasiProps) {
  const kurirAktif =
    DAFTAR_KURIR_ZUGOCAM.find((item) => item.id === kurirId) ??
    DAFTAR_KURIR_ZUGOCAM[0]!;
  const infoBayar = labelMetodeBayar(metodePembayaran, bankVa);
  const totalPembayaran = subtotal + kurirAktif.ongkir;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.05fr_1fr]">
      {/* Kiri: Detail Pelanggan, Alamat, Kurir, Metode Bayar + Syarat */}
      <div className="space-y-4">
        {/* Detail Pelanggan */}
        <div className="rounded-none border border-[#E5E7EB] bg-white p-4">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#171717]">
              <User className="size-4" />
              <span>Detail Pelanggan</span>
            </div>
            <button
              type="button"
              onClick={onKembaliUbah}
              className="inline-flex items-center gap-1 rounded-none border border-[#D4D4D4] px-2.5 py-1 text-[11px] font-bold text-[#171717] transition hover:border-[#171717]"
            >
              <Pencil className="size-3" />
              <span>Ubah</span>
            </button>
          </div>

          <dl className="mt-3 space-y-1.5 text-xs">
            <div className="grid grid-cols-[80px_1fr] gap-2">
              <dt className="text-[#737373]">Nama</dt>
              <dd className="font-bold text-[#171717]">{pelanggan.name}</dd>
            </div>
            <div className="grid grid-cols-[80px_1fr] gap-2">
              <dt className="text-[#737373]">Email</dt>
              <dd className="font-medium text-[#171717]">{pelanggan.email}</dd>
            </div>
            <div className="grid grid-cols-[80px_1fr] gap-2">
              <dt className="text-[#737373]">Telepon</dt>
              <dd className="font-medium text-[#171717]">{pelanggan.phone}</dd>
            </div>
          </dl>
        </div>

        {/* Alamat Pengiriman */}
        <div className="rounded-none border border-[#E5E7EB] bg-white p-4">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#171717]">
              <MapPin className="size-4" />
              <span>Alamat Pengiriman</span>
            </div>
            <button
              type="button"
              onClick={onKembaliUbah}
              className="inline-flex items-center gap-1 rounded-none border border-[#D4D4D4] px-2.5 py-1 text-[11px] font-bold text-[#171717] transition hover:border-[#171717]"
            >
              <Pencil className="size-3" />
              <span>Ubah</span>
            </button>
          </div>

          <div className="mt-3 space-y-1 text-xs">
            <p className="font-bold text-[#171717]">
              {alamat.recipientName} &nbsp;|&nbsp; {alamat.phone}
            </p>
            <p className="leading-relaxed text-[#525252]">
              {alamat.streetAddress}, Kec. {alamat.district}, {alamat.city},{" "}
              {alamat.province} {alamat.postalCode}
            </p>
            {catatan.trim() && (
              <p className="pt-1 text-[11px] text-[#737373]">
                Catatan: <strong className="text-[#171717]">{catatan}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Metode Pengiriman */}
        <div className="rounded-none border border-[#E5E7EB] bg-white p-4">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#171717]">
              <Truck className="size-4" />
              <span>Metode Pengiriman</span>
            </div>
            <button
              type="button"
              onClick={onKembaliUbah}
              className="inline-flex items-center gap-1 rounded-none border border-[#D4D4D4] px-2.5 py-1 text-[11px] font-bold text-[#171717] transition hover:border-[#171717]"
            >
              <Pencil className="size-3" />
              <span>Ubah</span>
            </button>
          </div>

          <p className="mt-3 text-xs text-[#171717]">
            <strong>{kurirAktif.nama}</strong> &mdash;{" "}
            <span className="text-[#525252]">{kurirAktif.estimasi}</span>
          </p>
        </div>

        {/* Metode Pembayaran */}
        <div className="rounded-none border border-[#E5E7EB] bg-white p-4">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#171717]">
              <Building2 className="size-4" />
              <span>Metode Pembayaran</span>
            </div>
            <button
              type="button"
              onClick={onKembaliUbah}
              className="inline-flex items-center gap-1 rounded-none border border-[#D4D4D4] px-2.5 py-1 text-[11px] font-bold text-[#171717] transition hover:border-[#171717]"
            >
              <Pencil className="size-3" />
              <span>Ubah</span>
            </button>
          </div>

          <div className="mt-3 text-xs">
            <p className="font-bold text-[#171717]">{infoBayar.judul}</p>
            <p className="mt-0.5 text-[#525252]">{infoBayar.deskripsi}</p>
          </div>
        </div>

        {/* Checkbox Syarat & Ketentuan */}
        <label className="flex cursor-pointer items-start gap-2.5 rounded-none border border-[#E5E7EB] bg-white p-4 text-xs text-[#404040]">
          <input
            type="checkbox"
            checked={setujuSyarat}
            onChange={(event) => onToggleSetujuSyarat(event.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[#171717]"
          />
          <span className="leading-relaxed">
            Saya telah membaca dan menyetujui{" "}
            <Link
              href="/syarat-ketentuan"
              className="font-bold text-[#171717] underline"
            >
              Syarat &amp; Ketentuan
            </Link>
            ,{" "}
            <Link
              href="/kebijakan-privasi"
              className="font-bold text-[#171717] underline"
            >
              Kebijakan Privasi
            </Link>
            , serta ketentuan pengembalian barang dari ZUGOCAM.
          </span>
        </label>
      </div>

      {/* Kanan: Produk Pesanan + Ringkasan Pembayaran + Buat Pesanan */}
      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="rounded-none border border-[#E5E7EB] bg-white p-5">
          <h2 className="border-b border-[#E5E7EB] pb-3 text-xs font-black uppercase tracking-wider text-[#171717]">
            Produk Pesanan ({totalQty} Item)
          </h2>

          <div className="divide-y divide-[#E5E7EB]">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden border border-[#E5E7EB] bg-[#F9FAFB] p-1">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="56px"
                        unoptimized
                        className="object-contain p-1"
                      />
                    ) : (
                      <Camera size={22} className="text-[#C6CAD2]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="line-clamp-2 text-xs font-bold text-[#171717]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#737373]">
                      {formatRupiah(item.price)} × {item.quantity}
                    </p>
                  </div>
                </div>

                <p className="shrink-0 text-xs font-black text-[#171717]">
                  {formatRupiah(Number(item.price) * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-none border border-[#E5E7EB] bg-white p-5">
          <h2 className="border-b border-[#E5E7EB] pb-3 text-xs font-black uppercase tracking-wider text-[#171717]">
            Ringkasan Pembayaran
          </h2>

          <div className="space-y-2.5 py-3 text-xs">
            <div className="flex items-center justify-between text-[#525252]">
              <span>Subtotal Produk</span>
              <span className="font-bold text-[#171717]">
                {formatRupiah(subtotal)}
              </span>
            </div>

            {voucher && (
              <div className="flex items-center justify-between text-[#525252]">
                <span>Kode Voucher ({voucher.code})</span>
                <span className="font-semibold text-[#9A7D00]">
                  Tercatat di catatan
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-[#525252]">
              <span>Ongkos Kirim ({kurirAktif.nama})</span>
              <span className="font-bold text-emerald-700">
                {kurirAktif.ongkir === 0
                  ? "Rp0 (Gratis)"
                  : formatRupiah(kurirAktif.ongkir)}
              </span>
            </div>

            <div className="flex items-center justify-between text-[#525252]">
              <span>Biaya Tambahan</span>
              <span className="font-bold text-[#171717]">Rp0</span>
            </div>
          </div>

          <div className="flex items-center justify-between bg-[#FFD400] px-3.5 py-2.5">
            <span className="text-xs font-black uppercase tracking-wide text-[#171717]">
              Total Pembayaran
            </span>
            <span className="text-base font-black text-[#171717]">
              {formatRupiah(totalPembayaran)}
            </span>
          </div>

          <button
            type="button"
            disabled={sedangMembuat || !setujuSyarat}
            onClick={onBuatPesanan}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <LockKeyhole className="size-4" />
            <span>{sedangMembuat ? "Membuat Pesanan..." : "Buat Pesanan"}</span>
            <ArrowRight className="size-4" />
          </button>

          <button
            type="button"
            disabled={sedangMembuat}
            onClick={onKembaliUbah}
            className="mt-2.5 flex h-10 w-full items-center justify-center gap-2 rounded-none border border-[#D4D4D4] bg-white px-4 text-xs font-bold uppercase tracking-wide text-[#525252] transition hover:border-[#171717] hover:text-[#171717] disabled:opacity-45"
          >
            <ArrowLeft className="size-3.5" />
            <span>Kembali ke Pengiriman</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
