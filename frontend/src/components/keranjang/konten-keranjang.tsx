"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronDown,
  ChevronRight,
  Heart,
  Home,
  LockKeyhole,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { StepperCheckout } from "@/components/checkout/stepper-checkout";
import { usePenggunaAktif } from "@/features/autentikasi/autentikasi.hooks";
import { useCheckoutDraftStore } from "@/features/checkout/checkout-draft.store";
import { useKeranjangStore } from "@/features/keranjang/keranjang.store";
import { usePromoPublik, useValidasiPromo } from "@/features/promo/promo.hooks";
import { promoApi } from "@/features/promo/promo.api";
import type { PromoPublic } from "@/features/promo/promo.types";
import { formatRupiah } from "@/lib/format-rupiah";

export function KontenKeranjang() {
  const { t } = useBahasa();

  const router = useRouter();
  const { data: user, isLoading: isAuthLoading } = usePenggunaAktif();

  const items = useKeranjangStore((state) => state.items);
  const isHydrated = useKeranjangStore((state) => state.isHydrated);
  const ubahKuantitas = useKeranjangStore((state) => state.ubahKuantitas);
  const hapusItem = useKeranjangStore((state) => state.hapusItem);
  const kosongkanKeranjang = useKeranjangStore(
    (state) => state.kosongkanKeranjang,
  );

  const selectedIdsStore = useCheckoutDraftStore(
    (state) => state.selectedProductIds,
  );
  const setSelectedIdsStore = useCheckoutDraftStore(
    (state) => state.setSelectedProductIds,
  );
  const voucher = useCheckoutDraftStore((state) => state.voucher);
  const setVoucher = useCheckoutDraftStore((state) => state.setVoucher);

  const validasiPromoMutation = useValidasiPromo();
  const promoPublikQuery = usePromoPublik();
  const [kodeVoucherInput, setKodeVoucherInput] = useState(voucher?.code ?? "");
  const [daftarPromoTerbuka, setDaftarPromoTerbuka] = useState(false);

  useEffect(() => {
    if (!useKeranjangStore.getState().isHydrated) {
      void Promise.resolve(useKeranjangStore.persist.rehydrate()).finally(
        () => {
          useKeranjangStore.getState().setHydrated(true);
        },
      );
    }
  }, []);

  const idTerpilih = useMemo(() => {
    const semuaId = items.map((item) => item.productId);
    if (selectedIdsStore === null) return semuaId;
    return selectedIdsStore.filter((id) => semuaId.includes(id));
  }, [items, selectedIdsStore]);

  const semuaTerpilih = items.length > 0 && idTerpilih.length === items.length;

  const itemTerpilih = useMemo(
    () => items.filter((item) => idTerpilih.includes(item.productId)),
    [items, idTerpilih],
  );

  const totalQtySemua = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items],
  );

  const totalQtyTerpilih = useMemo(
    () => itemTerpilih.reduce((acc, item) => acc + item.quantity, 0),
    [itemTerpilih],
  );

  const subtotalTerpilih = useMemo(
    () =>
      itemTerpilih.reduce(
        (acc, item) => acc + Number(item.price) * item.quantity,
        0,
      ),
    [itemTerpilih],
  );

  const itemsPromoPayload = useMemo(
    () =>
      itemTerpilih.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    [itemTerpilih],
  );

  const signaturePilihan = useMemo(
    () =>
      itemsPromoPayload
        .map((item) => `${item.productId}:${item.quantity}`)
        .join("|"),
    [itemsPromoPayload],
  );

  const lastValidatedSigRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isHydrated || !voucher) {
      return;
    }

    if (itemsPromoPayload.length === 0) {
      lastValidatedSigRef.current = null;
      setVoucher(null);
      return;
    }

    if (lastValidatedSigRef.current === signaturePilihan) {
      return;
    }

    let dibatalkan = false;
    const kodeAktif = voucher.code;

    void promoApi
      .validasiKode({
        code: kodeAktif,
        subtotal: subtotalTerpilih,
        items: itemsPromoPayload,
      })
      .then((hasil) => {
        if (dibatalkan) return;
        lastValidatedSigRef.current = signaturePilihan;
        if (hasil.calculation.discountAmount !== voucher.discountAmount) {
          setVoucher({
            code: hasil.promo.code,
            name: hasil.promo.name,
            discountAmount: hasil.calculation.discountAmount,
          });
        }
      })
      .catch(() => {
        if (dibatalkan) return;
        lastValidatedSigRef.current = null;
        setVoucher(null);
        toast.error(
          t(
            `Voucher ${kodeAktif} tidak lagi berlaku untuk pilihan keranjang saat ini.`,
          ),
        );
      });

    return () => {
      dibatalkan = true;
    };
  }, [
    isHydrated,
    voucher,
    itemsPromoPayload,
    subtotalTerpilih,
    signaturePilihan,
    setVoucher,
  ]);

  const diskonVoucher = voucher
    ? Math.min(voucher.discountAmount, subtotalTerpilih)
    : 0;
  const totalPembayaran = Math.max(0, subtotalTerpilih - diskonVoucher);

  function togglePilihSemua() {
    if (semuaTerpilih) {
      setSelectedIdsStore([]);
    } else {
      setSelectedIdsStore(items.map((item) => item.productId));
    }
  }

  function togglePilihSatu(productId: string) {
    if (idTerpilih.includes(productId)) {
      setSelectedIdsStore(idTerpilih.filter((id) => id !== productId));
    } else {
      setSelectedIdsStore([...idTerpilih, productId]);
    }
  }

  function handleHapusTerpilih() {
    if (idTerpilih.length === 0) return;
    const jumlah = idTerpilih.length;
    for (const id of idTerpilih) {
      hapusItem(id);
    }
    setSelectedIdsStore(null);
    toast(`${jumlah} produk dihapus dari keranjang.`);
  }

  function handleKosongkan() {
    kosongkanKeranjang();
    setSelectedIdsStore(null);
    setVoucher(null);
    toast("Keranjang belanja dikosongkan.");
  }

  async function terapkanKodeVoucher(kodeRaw: string) {
    const kode = kodeRaw.trim().toUpperCase();
    if (!kode) {
      toast.error(t("Masukkan kode voucher terlebih dahulu."));
      return;
    }
    if (subtotalTerpilih <= 0) {
      toast.error(t("Pilih minimal 1 produk untuk memakai voucher."));
      return;
    }

    setKodeVoucherInput(kode);

    try {
      const hasil = await validasiPromoMutation.mutateAsync({
        code: kode,
        subtotal: subtotalTerpilih,
        items: itemsPromoPayload,
      });
      lastValidatedSigRef.current = signaturePilihan;
      setVoucher({
        code: hasil.promo.code,
        name: hasil.promo.name,
        discountAmount: hasil.calculation.discountAmount,
      });
      setDaftarPromoTerbuka(false);
      toast.success(t(`Voucher ${hasil.promo.code} berhasil diterapkan!`));
    } catch {
      // Error toast sudah ditangani oleh hook useValidasiPromo
    }
  }

  async function handleGunakanVoucher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await terapkanKodeVoucher(kodeVoucherInput);
  }

  const daftarPromoDenganStatus = useMemo(() => {
    const semua = promoPublikQuery.data ?? [];
    const evaluasi = semua.map((promo: PromoPublic) => {
      const eligibleItems = promo.appliesToAllProducts
        ? itemTerpilih
        : itemTerpilih.filter((item) =>
            promo.applicableProducts.some((p) => p.id === item.productId),
          );

      const eligibleSubtotal = eligibleItems.reduce(
        (acc, item) => acc + Number(item.price) * item.quantity,
        0,
      );
      const minBelanja = Number(promo.minPurchase) || 0;

      let alasanTidakBerlaku: string | null = null;
      if (itemTerpilih.length === 0) {
        alasanTidakBerlaku = "Pilih produk di keranjang";
      } else if (!promo.appliesToAllProducts && eligibleItems.length === 0) {
        alasanTidakBerlaku = "Tidak berlaku untuk produk yang dipilih";
      } else if (eligibleSubtotal < minBelanja) {
        alasanTidakBerlaku = `Kurang ${formatRupiah(minBelanja - eligibleSubtotal)} lagi`;
      }

      return {
        promo,
        eligible: alasanTidakBerlaku === null,
        alasanTidakBerlaku,
      };
    });

    return evaluasi.sort((a, b) => Number(b.eligible) - Number(a.eligible));
  }, [promoPublikQuery.data, itemTerpilih]);

  function handleLanjutCheckout() {
    if (itemTerpilih.length === 0) {
      toast.error(t("Pilih minimal 1 produk untuk dilanjutkan ke checkout."));
      return;
    }
    setSelectedIdsStore(idTerpilih);
    router.push("/checkout");
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] pb-16">
      {/* Header Band Putih + Stepper */}
      <section className="border-b border-[#E5E7EB] bg-white py-5">
        <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#737373]"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-medium hover:text-[#171717]"
            >
              <Home className="size-3.5" />
              <span>
                <T>{"Beranda"}</T>
              </span>
            </Link>
            <ChevronRight className="size-3.5 text-[#A3A3A3]" />
            <span className="font-bold text-[#171717]">
              <T>{"Keranjang Belanja"}</T>
            </span>
          </nav>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717] sm:text-3xl">
                <T>{"Keranjang Belanja"}</T>
              </h1>
              <p className="mt-1 text-xs text-[#525252] sm:text-sm">
                <T>
                  {
                    "Periksa koleksi kamera & perlengkapan pilihan Anda sebelum melanjutkan ke proses checkout."
                  }
                </T>
              </p>
              {user && isHydrated && items.length > 0 && (
                <p className="mt-1 text-xs font-semibold text-[#171717]">
                  <T>{"Keranjang Anda berisi"}</T>
                  <T> </T>
                  <strong>
                    {items.length}
                    <T>{" produk ("}</T>
                    {totalQtySemua} item)
                  </strong>
                  .
                </p>
              )}
            </div>

            <StepperCheckout langkahAktif={1} />
          </div>
        </div>
      </section>

      {/* Isi Utama */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {isAuthLoading || !isHydrated ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="h-72 animate-pulse rounded-none border border-[#E5E7EB] bg-white" />
            <div className="h-72 animate-pulse rounded-none border border-[#E5E7EB] bg-white" />
          </div>
        ) : !user ? (
          <div className="mx-auto flex max-w-2xl flex-col items-center justify-center rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
              <LockKeyhole className="size-8" />
            </div>

            <h2 className="mt-5 text-xl font-black uppercase text-[#171717]">
              <T>{"Masuk untuk Melihat Keranjang"}</T>
            </h2>

            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#525252] sm:text-sm">
              <T>
                {
                  "Kamu perlu masuk ke akun ZUGOCAM terlebih dahulu untuk menambahkan produk ke keranjang dan melanjutkan proses checkout."
                }
              </T>
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/masuk?next=%2Fkeranjang"
                className="inline-flex h-11 items-center gap-2 rounded-none bg-[#FFD400] px-6 text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00]"
              >
                <span>
                  <T>{"Masuk ke Akun"}</T>
                </span>
                <ArrowRight className="size-4" />
              </Link>

              <Link
                href="/wishlist"
                className="inline-flex h-11 items-center gap-2 rounded-none border border-[#171717] bg-white px-5 text-xs font-bold uppercase text-[#171717] transition hover:bg-[#F9FAFB]"
              >
                <Heart className="size-4" />
                <span>
                  <T>{"Lihat Wishlist"}</T>
                </span>
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="mx-auto flex max-w-2xl flex-col items-center justify-center rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
              <IkonZugocam nama="keranjang" ukuran={64} />
            </div>

            <h2 className="mt-5 text-xl font-black uppercase text-[#171717]">
              <T>{"Keranjang Belanja Kosong"}</T>
            </h2>

            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#525252] sm:text-sm">
              <T>
                {
                  "Belum ada kamera, lensa, atau aksesoris di keranjang Anda. Yuk jelajahi katalog resmi ZUGOCAM!"
                }
              </T>
            </p>

            <Link
              href="/produk"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-none bg-[#FFD400] px-6 text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00]"
            >
              <span>
                <T>{"Jelajahi Katalog"}</T>
              </span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
            {/* Kiri: Daftar Item Keranjang */}
            <div className="space-y-4">
              <div className="rounded-none border border-[#E5E7EB] bg-white">
                {/* Bar Pilih Semua + Hapus Produk Terpilih */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#171717]">
                    <input
                      type="checkbox"
                      checked={semuaTerpilih}
                      onChange={togglePilihSemua}
                      className="size-4 cursor-pointer accent-[#171717]"
                    />
                    <span>
                      <T>{"Pilih Semua ("}</T>
                      {items.length})
                    </span>
                  </label>

                  <button
                    type="button"
                    disabled={idTerpilih.length === 0}
                    onClick={handleHapusTerpilih}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#525252] transition hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="size-3.5" />
                    <span>
                      <T>{"Hapus Produk Terpilih"}</T>
                    </span>
                  </button>
                </div>

                {/* Baris Item Produk */}
                <div className="divide-y divide-[#E5E7EB]">
                  {items.map((item) => {
                    const terpilih = idTerpilih.includes(item.productId);
                    const subtotalItem = Number(item.price) * item.quantity;
                    const hrefProduk = `/produk/${encodeURIComponent(item.slug)}`;

                    return (
                      <div
                        key={item.productId}
                        className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3.5 sm:flex-1">
                          <input
                            type="checkbox"
                            checked={terpilih}
                            aria-label={t(`Pilih ${item.name}`)}
                            onChange={() => togglePilihSatu(item.productId)}
                            className="mt-1 size-4 shrink-0 cursor-pointer accent-[#171717]"
                          />

                          <Link
                            href={hrefProduk}
                            className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-none border border-[#E5E7EB] bg-[#F9FAFB] p-1.5"
                          >
                            {item.imageUrl ? (
                              <Image
                                src={item.imageUrl}
                                alt={item.name}
                                fill
                                sizes="80px"
                                unoptimized
                                className="object-contain p-1.5"
                              />
                            ) : (
                              <Camera size={28} className="text-[#C6CAD2]" />
                            )}
                          </Link>

                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A7D00]">
                              {item.brand ?? "ZUGOCAM"}
                            </p>
                            <Link
                              href={hrefProduk}
                              className="line-clamp-2 text-sm font-black text-[#171717] hover:underline"
                            >
                              {item.name}
                            </Link>
                            <p className="text-[11px] text-[#737373]">
                              SKU: <span className="font-mono">{item.sku}</span>
                            </p>
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                              <span className="size-2 bg-emerald-500" />
                              <span>
                                <T>{"Tersedia (Stok: "}</T>
                                {item.stock})
                              </span>
                            </p>
                            <p className="text-xs font-bold text-[#171717]">
                              {formatRupiah(item.price)} / unit
                            </p>
                          </div>
                        </div>

                        {/* Stepper Kuantitas + Subtotal + Hapus */}
                        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 sm:flex sm:flex-wrap sm:justify-end sm:gap-3">
                          <div className="inline-flex h-11 items-center rounded-none border border-[#D4D4D4] bg-white">
                            <button
                              type="button"
                              aria-label={t(`Kurangi jumlah ${item.name}`)}
                              disabled={item.quantity <= 1}
                              onClick={() =>
                                ubahKuantitas(item.productId, item.quantity - 1)
                              }
                              className="flex h-full w-11 items-center justify-center border-r border-[#D4D4D4] text-[#525252] transition hover:bg-[#F9FAFB] disabled:opacity-40"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="w-10 text-center text-xs font-black text-[#171717]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={t(`Tambah jumlah ${item.name}`)}
                              disabled={item.quantity >= item.stock}
                              onClick={() =>
                                ubahKuantitas(item.productId, item.quantity + 1)
                              }
                              className="flex h-full w-11 items-center justify-center border-l border-[#D4D4D4] text-[#525252] transition hover:bg-[#F9FAFB] disabled:opacity-40"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>

                          <div className="min-w-[104px] text-right">
                            <p className="text-sm font-black text-[#171717]">
                              {formatRupiah(subtotalItem)}
                            </p>
                          </div>

                          <button
                            type="button"
                            aria-label={t(`Hapus ${item.name}`)}
                            onClick={() => {
                              hapusItem(item.productId);
                              toast(`${item.name} dihapus dari keranjang.`);
                            }}
                            className="flex size-8 items-center justify-center rounded-none border border-transparent text-[#737373] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tombol Bawah Kiri: Lanjutkan Belanja + Kosongkan Keranjang */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/produk"
                  className="inline-flex h-10 items-center gap-2 rounded-none border border-[#D4D4D4] bg-white px-4 text-xs font-bold text-[#171717] transition hover:border-[#171717]"
                >
                  <ArrowLeft className="size-3.5" />
                  <span>
                    <T>{"Lanjutkan Belanja"}</T>
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleKosongkan}
                  className="inline-flex h-10 items-center gap-2 rounded-none border border-[#D4D4D4] bg-white px-4 text-xs font-bold text-[#525252] transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="size-3.5" />
                  <span>
                    <T>{"Kosongkan Keranjang"}</T>
                  </span>
                </button>
              </div>
            </div>

            {/* Kanan: Voucher + Ringkasan Pesanan */}
            <aside className="space-y-4 lg:sticky lg:top-24">
              {/* Kartu Kode Voucher */}
              <div className="rounded-none border border-[#E5E7EB] bg-white p-4">
                <h2 className="text-xs font-black uppercase tracking-wide text-[#171717]">
                  <T>{"Masukkan Kode Voucher"}</T>
                </h2>

                <form
                  onSubmit={(event) => void handleGunakanVoucher(event)}
                  className="mt-3 flex gap-2"
                >
                  <input
                    type="text"
                    value={kodeVoucherInput}
                    onChange={(event) =>
                      setKodeVoucherInput(event.target.value.toUpperCase())
                    }
                    placeholder={t("Masukkan kode promo Anda...")}
                    className="h-9 min-w-0 flex-1 rounded-none border border-[#D4D4D4] px-3 text-xs font-semibold uppercase text-[#171717] placeholder:normal-case placeholder:text-[#9CA3AF] focus:border-[#171717] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={validasiPromoMutation.isPending}
                    className="h-9 shrink-0 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00] disabled:opacity-50"
                  >
                    <T>{validasiPromoMutation.isPending ? "..." : "Gunakan"}</T>
                  </button>
                </form>

                {voucher && (
                  <div className="mt-3 flex items-center justify-between gap-2 border border-[#FFD400] bg-[#FFFBEB] px-3 py-2 text-xs">
                    <span className="font-bold text-[#171717]">
                      {voucher.code} (-{formatRupiah(diskonVoucher)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setVoucher(null);
                        setKodeVoucherInput("");
                      }}
                      aria-label={t("Hapus voucher")}
                      className="text-[#525252] hover:text-red-600"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                )}

                {/* Accordion Pilih Voucher Tersedia */}
                <div className="mt-3 border-t border-[#E5E7EB] pt-3">
                  <button
                    type="button"
                    onClick={() => setDaftarPromoTerbuka((prev) => !prev)}
                    aria-expanded={daftarPromoTerbuka}
                    className="flex w-full items-center justify-between gap-2 border border-[#D4D4D4] bg-[#FAFAFA] px-3 py-2 text-xs font-bold text-[#171717] transition hover:border-[#171717]"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Tag className="size-3.5 text-[#171717]" />
                      <T>
                        {promoPublikQuery.isLoading
                          ? "Memuat voucher..."
                          : `Pilih Voucher Tersedia (${daftarPromoDenganStatus.length})`}
                      </T>
                    </span>
                    <ChevronDown
                      className={`size-4 transition-transform ${
                        daftarPromoTerbuka ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {daftarPromoTerbuka && (
                    <div className="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1">
                      {promoPublikQuery.isLoading ? (
                        <p className="py-3 text-center text-xs text-[#737373]">
                          <T>{"Memuat daftar voucher promo..."}</T>
                        </p>
                      ) : daftarPromoDenganStatus.length === 0 ? (
                        <p className="border border-dashed border-[#D4D4D4] bg-[#FAFAFA] px-3 py-4 text-center text-xs text-[#737373]">
                          <T>{"Belum ada voucher promo aktif saat ini."}</T>
                        </p>
                      ) : (
                        daftarPromoDenganStatus.map(
                          ({ promo, eligible, alasanTidakBerlaku }) => {
                            const sedangDipakai = voucher?.code === promo.code;
                            const labelPotongan =
                              promo.discountType === "PERCENTAGE"
                                ? `${Number(promo.discountValue)}%`
                                : formatRupiah(promo.discountValue);

                            return (
                              <div
                                key={promo.id}
                                className={`border p-2.5 text-xs transition ${
                                  sedangDipakai
                                    ? "border-[#171717] bg-[#FFFDF2]"
                                    : eligible
                                      ? "border-[#E5E7EB] bg-white hover:border-[#171717]"
                                      : "border-[#E5E7EB] bg-[#F9FAFB] opacity-75"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="border border-[#171717] bg-[#FFD400] px-1.5 py-0.5 font-mono text-[10px] font-black text-[#171717]">
                                        {promo.code}
                                      </span>
                                      <span className="font-black text-[#171717]">
                                        {labelPotongan}
                                      </span>
                                    </div>
                                    <p className="mt-1 truncate font-bold text-[#171717]">
                                      {promo.name}
                                    </p>
                                    <p className="mt-0.5 text-[10px] text-[#525252]">
                                      <T>
                                        {promo.appliesToAllProducts
                                          ? "Semua produk"
                                          : `Produk pilihan (${promo.applicableProducts.length})`}
                                      </T>
                                      {" • "}
                                      <T>
                                        {Number(promo.minPurchase) > 0
                                          ? `Min. ${formatRupiah(promo.minPurchase)}`
                                          : "Tanpa min."}
                                      </T>
                                    </p>
                                  </div>

                                  {sedangDipakai ? (
                                    <span className="shrink-0 bg-emerald-100 px-2 py-1 text-[10px] font-black uppercase text-emerald-800">
                                      <T>{"Dipakai"}</T>
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={
                                        !eligible ||
                                        validasiPromoMutation.isPending
                                      }
                                      onClick={() =>
                                        void terapkanKodeVoucher(promo.code)
                                      }
                                      className="h-7 shrink-0 bg-[#171717] px-2.5 text-[10px] font-black uppercase text-[#FFD400] transition hover:bg-[#303030] disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500"
                                    >
                                      <T>{"Pakai"}</T>
                                    </button>
                                  )}
                                </div>

                                {alasanTidakBerlaku && (
                                  <p className="mt-1.5 text-[10px] font-semibold text-red-600">
                                    <T>{alasanTidakBerlaku}</T>
                                  </p>
                                )}
                              </div>
                            );
                          },
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Kartu Ringkasan Pesanan */}
              <div className="rounded-none border border-[#E5E7EB] bg-white p-4">
                <h2 className="border-b border-[#E5E7EB] pb-3 text-xs font-black uppercase tracking-wide text-[#171717]">
                  <T>{"Ringkasan Pesanan"}</T>
                </h2>

                <div className="space-y-2.5 py-3 text-xs">
                  <div className="flex items-center justify-between text-[#525252]">
                    <span>
                      <T>{"Subtotal Produk ("}</T>
                      {totalQtyTerpilih} item)
                    </span>
                    <span className="font-bold text-[#171717]">
                      {formatRupiah(subtotalTerpilih)}
                    </span>
                  </div>

                  {voucher && diskonVoucher > 0 && (
                    <div className="flex items-center justify-between text-[#525252]">
                      <span>Voucher ({voucher.code})</span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#DC2626]">
                        -{formatRupiah(diskonVoucher)}
                        <button
                          type="button"
                          onClick={() => {
                            setVoucher(null);
                            setKodeVoucherInput("");
                          }}
                          aria-label={t("Hapus voucher")}
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    </div>
                  )}

                  <p className="pt-1 text-[11px] leading-relaxed text-[#737373]">
                    <T>
                      {
                        "Ongkos kirim dan biaya tambahan akan ditampilkan pada tahap pengiriman setelah alamat tujuan diisi."
                      }
                    </T>
                  </p>
                </div>

                {/* Strip Kuning Total Harga */}
                <div className="flex items-center justify-between bg-[#FFD400] px-3.5 py-2.5">
                  <span className="text-xs font-black uppercase tracking-wide text-[#171717]">
                    <T>{"Total Harga"}</T>
                  </span>
                  <span className="text-base font-black text-[#171717]">
                    {formatRupiah(totalPembayaran)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={itemTerpilih.length === 0}
                  onClick={handleLanjutCheckout}
                  className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ShoppingCart className="size-4" />
                  <span>
                    <T>{"Lanjut ke Checkout"}</T>
                  </span>
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
