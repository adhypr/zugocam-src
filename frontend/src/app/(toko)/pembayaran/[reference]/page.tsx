"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  Building2,
  Camera,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Home,
  Package,
  QrCode,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { StepperCheckout } from "@/components/checkout/stepper-checkout";
import { TampilanHasilPembayaran } from "@/components/pembayaran/tampilan-hasil-pembayaran";
import { TombolBayar } from "@/components/pembayaran/tombol-bayar";
import { useSinkronkanPembayaran } from "@/features/pembayaran/pembayaran.hooks";
import { useInstruksiQris } from "@/features/pembayaran/qris.hooks";
import {
  useBatalkanPesanan,
  useDetailPesanan,
} from "@/features/pesanan/pesanan.hooks";
import { formatRupiah } from "@/lib/format-rupiah";

const KODE_BANK_VA: Record<string, { kode: string; nama: string }> = {
  BCA: { kode: "88456", nama: "Bank BCA" },
  MANDIRI: { kode: "89012", nama: "Bank Mandiri" },
  BNI: { kode: "88045", nama: "Bank BNI" },
  BRI: { kode: "88123", nama: "Bank BRI" },
};

function ekstrakBankDariCatatan(
  catatan: string | null | undefined,
  bankQuery: string | null,
): string {
  if (bankQuery && KODE_BANK_VA[bankQuery.toUpperCase()]) {
    return bankQuery.toUpperCase();
  }
  if (catatan) {
    const cocok = /Bank VA:\s*(BCA|MANDIRI|BNI|BRI)/i.exec(catatan);
    if (cocok?.[1]) return cocok[1].toUpperCase();
  }
  return "BCA";
}

function buatNomorVa(bank: string, orderNumber: string): string {
  const info = KODE_BANK_VA[bank] ?? KODE_BANK_VA.BCA!;
  const digit = orderNumber.replace(/\D/g, "").slice(-10).padStart(10, "0");
  return `${info.kode}${digit}`;
}

function formatHitungMundur(sisaDetik: number): string {
  const aman = Math.max(0, sisaDetik);
  const jam = Math.floor(aman / 3600);
  const menit = Math.floor((aman % 3600) / 60);
  const detik = aman % 60;
  return [jam, menit, detik]
    .map((angka) => String(angka).padStart(2, "0"))
    .join(":");
}

function KontenHalamanPembayaran() {
  const { t } = useBahasa();

  const params = useParams<{ reference: string }>();
  const searchParams = useSearchParams();
  const reference =
    typeof params.reference === "string" ? params.reference : "";
  const bankQuery = searchParams.get("bank");
  const dariPesanan = searchParams.get("dari") === "pesanan";
  const transactionStatusParam = searchParams.get("transaction_status");

  const orderQuery = useDetailPesanan(reference);
  const order = orderQuery.data?.data;

  const statusOrder = (order?.status as string | undefined) ?? "";
  const isMidtrans =
    order?.paymentMethod === "MIDTRANS" ||
    order?.payment?.provider === "MIDTRANS";
  const isCod = order?.paymentMethod === "COD";
  const isQris = !isMidtrans && order?.paymentMethod === "QRIS_MANUAL";

  const statusBerhasilList = new Set([
    "PAID",
    "PROCESSING",
    "READY_TO_SHIP",
    "SHIPPED",
    "DELIVERED",
    "COMPLETED",
  ]);
  const statusGagalList = new Set(["CANCELLED", "EXPIRED", "REFUNDED"]);

  const qrisQuery = useInstruksiQris(
    order?.orderNumber ?? "",
    Boolean(order && isQris && !statusGagalList.has(statusOrder)),
  );
  const qrisData = qrisQuery.data?.data;

  const batalkanMutation = useBatalkanPesanan();
  const syncPembayaranMutation = useSinkronkanPembayaran();
  const [konfirmasiBatal, setKonfirmasiBatal] = useState(false);
  const [sisaDetik, setSisaDetik] = useState<number | null>(null);
  const [sudahAutoSync, setSudahAutoSync] = useState(false);

  const isGagal = statusGagalList.has(statusOrder);
  const isBerhasil =
    !isGagal &&
    (statusBerhasilList.has(statusOrder) ||
      order?.paymentStatus === "PAID" ||
      order?.payment?.status === "PAID" ||
      qrisData?.isPaid === true ||
      Boolean(order && isCod));

  useEffect(() => {
    if (
      sudahAutoSync ||
      !order ||
      !isMidtrans ||
      isBerhasil ||
      isGagal ||
      !transactionStatusParam
    ) {
      return;
    }

    setSudahAutoSync(true);
    void syncPembayaranMutation
      .mutateAsync({ orderId: order.id })
      .then(() => orderQuery.refetch())
      .catch(() => null);
  }, [
    isBerhasil,
    isGagal,
    isMidtrans,
    order,
    orderQuery,
    sudahAutoSync,
    syncPembayaranMutation,
    transactionStatusParam,
  ]);

  const batasWaktuIso =
    qrisData?.expiresAt ??
    order?.expiresAt ??
    (order?.createdAt
      ? new Date(
          new Date(order.createdAt).getTime() + 24 * 60 * 60 * 1000,
        ).toISOString()
      : null);

  useEffect(() => {
    if (!batasWaktuIso || isBerhasil || isGagal) return;

    function perbaruiTimer() {
      const target = new Date(batasWaktuIso!).getTime();
      const selisih = Math.max(0, Math.floor((target - Date.now()) / 1000));
      setSisaDetik(selisih);
    }

    perbaruiTimer();
    const interval = window.setInterval(perbaruiTimer, 1000);
    return () => window.clearInterval(interval);
  }, [batasWaktuIso, isBerhasil, isGagal]);

  async function salinTeks(teks: string, label: string) {
    try {
      await navigator.clipboard.writeText(teks);
      toast.success(t(`${label} berhasil disalin!`));
    } catch {
      toast.error(t(`Gagal menyalin ${label}.`));
    }
  }

  async function handleCekStatus() {
    let alasanSync: string | null = null;
    if (order && isMidtrans) {
      try {
        const syncRes = await syncPembayaranMutation.mutateAsync({
          orderId: order.id,
        });
        alasanSync = syncRes.reason;
      } catch {
        alasanSync = null;
      }
    }
    const hasil = await orderQuery.refetch();
    if (isQris) {
      await qrisQuery.refetch();
    }
    const statusBaru = (hasil.data?.data?.status as string | undefined) ?? "";
    if (statusBerhasilList.has(statusBaru)) {
      toast.success(t("Pembayaran Anda telah terkonfirmasi!"));
    } else if (statusGagalList.has(statusBaru)) {
      toast.error(t("Pesanan sudah dibatalkan atau kedaluwarsa."));
    } else if (alasanSync === "CORE_API_NOT_ENABLED") {
      toast.info(
        t(
          "Menunggu webhook notifikasi Midtrans (atau aktifkan izin Core API Read pada Midtrans Server Key untuk cek status instan).",
        ),
      );
    } else {
      toast.info(
        t(
          "Pembayaran masih menunggu verifikasi. Selesaikan transfer lalu cek kembali.",
        ),
      );
    }
  }

  async function handleBatalkanPesanan() {
    if (!order) return;
    try {
      await batalkanMutation.mutateAsync(order.orderNumber);
      setKonfirmasiBatal(false);
      await orderQuery.refetch();
      toast("Pesanan telah dibatalkan.");
    } catch (error) {
      toast.error(
        t(
          error instanceof Error ? error.message : "Gagal membatalkan pesanan.",
        ),
      );
    }
  }

  if (orderQuery.isLoading) {
    return (
      <main className="min-h-screen bg-[#F7F8FA] py-10">
        <div className="mx-auto max-w-5xl space-y-4 px-4 sm:px-6 lg:px-8">
          <div className="h-24 animate-pulse rounded-none border border-[#E5E7EB] bg-white" />
          <div className="h-80 animate-pulse rounded-none border border-[#E5E7EB] bg-white" />
        </div>
      </main>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <main className="min-h-screen bg-[#F7F8FA] py-16">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="rounded-none border border-[#E5E7EB] bg-white p-8">
            <Package className="mx-auto size-12 text-[#9CA3AF]" />
            <h1 className="mt-4 text-lg font-black uppercase text-[#171717]">
              <T>{"Pesanan Tidak Ditemukan"}</T>
            </h1>
            <p className="mt-2 text-xs text-[#525252]">
              <T>
                {
                  "Pastikan nomor pesanan benar dan Anda masuk menggunakan akun yang membuat pesanan tersebut."
                }
              </T>
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => void orderQuery.refetch()}
                className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-4 text-xs font-bold uppercase text-[#171717]"
              >
                <RefreshCw className="size-3.5" />
                <span>
                  <T>{"Muat Ulang"}</T>
                </span>
              </button>
              <Link
                href="/pesanan"
                className="inline-flex h-10 items-center rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717]"
              >
                <T>{"Daftar Pesanan"}</T>
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const bankTerpilih = ekstrakBankDariCatatan(order.customerNote, bankQuery);
  const infoBank = KODE_BANK_VA[bankTerpilih] ?? KODE_BANK_VA.BCA!;
  const nomorVa = buatNomorVa(bankTerpilih, order.orderNumber);
  const labelMetode = isMidtrans
    ? "Midtrans Online Payment"
    : isQris
      ? "QRIS & E-Wallet"
      : isCod
        ? "Bayar di Tempat (COD)"
        : `Virtual Account (${bankTerpilih})`;
  const referensiPembayaran = isMidtrans
    ? `SNAP-${order.orderNumber.slice(-8)}`
    : isQris
      ? `QRIS-${order.orderNumber.slice(-8)}`
      : isCod
        ? `COD-${order.orderNumber.slice(-8)}`
        : `VA-${bankTerpilih}-${nomorVa.slice(-8)}`;

  return (
    <main className="min-h-screen bg-[#F7F8FA] pb-16">
      {/* Header Band Putih */}
      <section className="border-b border-[#E5E7EB] bg-white py-5">
        <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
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
              {dariPesanan ? (
                <>
                  <Link
                    href="/akun"
                    className="font-medium hover:text-[#171717]"
                  >
                    <T>{"Akun Saya"}</T>
                  </Link>
                  <ChevronRight className="size-3.5 text-[#A3A3A3]" />
                  <Link
                    href="/akun/pesanan-saya"
                    className="font-medium hover:text-[#171717]"
                  >
                    <T>{"Pesanan Saya"}</T>
                  </Link>
                </>
              ) : (
                <Link
                  href="/akun/pesanan-saya"
                  className="font-medium hover:text-[#171717]"
                >
                  <T>{"Pesanan Saya"}</T>
                </Link>
              )}
              <ChevronRight className="size-3.5 text-[#A3A3A3]" />
              <span className="font-bold text-[#171717]">
                <T>
                  {isBerhasil || isGagal ? "Hasil Pembayaran" : "Pembayaran"}
                </T>
              </span>
            </nav>

            <Link
              href="/akun/pesanan-saya"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#525252] transition hover:text-[#171717]"
            >
              <ArrowLeft className="size-3.5" />
              <span>
                <T>{"Kembali ke Pesanan Saya"}</T>
              </span>
            </Link>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717] sm:text-3xl">
                <T>
                  {isBerhasil || isGagal
                    ? "Hasil Pembayaran"
                    : "Selesaikan Pembayaran"}
                </T>
              </h1>
              <p className="mt-1 text-xs text-[#525252] sm:text-sm">
                <T>
                  {isBerhasil || isGagal
                    ? `Ringkasan transaksi untuk pesanan ${order.orderNumber}.`
                    : `Selesaikan pembayaran sebelum batas waktu berakhir agar pesanan ${order.orderNumber} segera diproses.`}
                </T>
              </p>
            </div>

            {!dariPesanan && (
              <StepperCheckout langkahAktif={isBerhasil || isGagal ? 5 : 4} />
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {isBerhasil ? (
          <TampilanHasilPembayaran
            order={order}
            jenis="berhasil"
            labelMetode={labelMetode}
            referensiPembayaran={referensiPembayaran}
          />
        ) : isGagal ? (
          <TampilanHasilPembayaran
            order={order}
            jenis="gagal"
            labelMetode={labelMetode}
            referensiPembayaran={referensiPembayaran}
          />
        ) : (
          /* STAGE 4: MENUNGGU PEMBAYARAN (QRIS / VIRTUAL ACCOUNT) */
          <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Kiri: Instruksi QRIS atau Virtual Account */}
            <section className="space-y-4">
              {/* Bar Batas Waktu */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#171717] bg-[#171717] px-5 py-3.5 text-white">
                <div className="flex items-center gap-2.5">
                  <Clock className="size-4 text-[#FFD400]" />
                  <span className="text-xs font-bold uppercase tracking-wide">
                    <T>{"Batas Waktu Pembayaran"}</T>
                  </span>
                </div>
                <span className="bg-[#FFD400] px-3 py-1 font-mono text-sm font-black text-[#171717]">
                  {sisaDetik !== null
                    ? formatHitungMundur(sisaDetik)
                    : "--:--:--"}
                </span>
              </div>

              {/* Kartu Metode Pembayaran */}
              <div className="rounded-none border border-[#E5E7EB] bg-white p-6">
                {isMidtrans ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center bg-[#FFD400] text-[#171717]">
                          <CreditCard className="size-5" />
                        </span>
                        <div>
                          <h2 className="text-sm font-black uppercase text-[#171717]">
                            <T>{"Pembayaran Online Midtrans"}</T>
                          </h2>
                          <p className="text-xs text-[#737373]">
                            <T>
                              {
                                "Virtual Account, QRIS, GoPay, OVO, DANA, atau Kartu Kredit/Debit"
                              }
                            </T>
                          </p>
                        </div>
                      </div>
                      <span className="bg-[#FFFBEB] px-2.5 py-1 text-[10px] font-black uppercase text-[#9A7D00]">
                        <T>{"Menunggu Bayar"}</T>
                      </span>
                    </div>

                    <div className="space-y-4 border border-[#E5E7EB] bg-[#F9FAFB] p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold uppercase text-[#737373]">
                            <T>{"Total Pembayaran"}</T>
                          </p>
                          <p className="mt-1 text-2xl font-black text-[#171717]">
                            {formatRupiah(order.grandTotal)}
                          </p>
                        </div>
                        <span className="border border-[#171717] bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#171717]">
                          {order.orderNumber}
                        </span>
                      </div>

                      <TombolBayar
                        orderId={order.id}
                        label="Bayar Sekarang via Midtrans"
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-6 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-50"
                      />
                    </div>

                    <div className="space-y-2 border-t border-[#E5E7EB] pt-4 text-xs text-[#404040]">
                      <h3 className="font-black uppercase text-[#171717]">
                        <T>{"Cara Pembayaran Midtrans Snap"}</T>
                      </h3>
                      <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed">
                        <li>
                          <T>
                            {
                              "Klik tombol Bayar Sekarang via Midtrans di atas untuk membuka halaman pembayaran resmi Midtrans."
                            }
                          </T>
                        </li>
                        <li>
                          <T>
                            {
                              "Pilih kanal pembayaran yang Anda inginkan (BCA/Mandiri/BNI/BRI VA, QRIS, GoPay, OVO, DANA, atau Kartu)."
                            }
                          </T>
                        </li>
                        <li>
                          <T>
                            {
                              "Setelah pembayaran berhasil di Midtrans, Anda akan diarahkan kembali ke halaman ini dan status pesanan diperbarui otomatis melalui webhook."
                            }
                          </T>
                        </li>
                      </ol>
                    </div>
                  </div>
                ) : isQris ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center bg-[#FFD400] text-[#171717]">
                          <QrCode className="size-5" />
                        </span>
                        <div>
                          <h2 className="text-sm font-black uppercase text-[#171717]">
                            <T>{"Pembayaran QRIS ZUGOCAM"}</T>
                          </h2>
                          <p className="text-xs text-[#737373]">
                            Merchant:<T> </T>
                            <strong>
                              {qrisData?.qris?.merchantName ?? "ZUGOCAM"}
                            </strong>
                            {qrisData?.qris?.providerName
                              ? ` • ${qrisData.qris.providerName}`
                              : ""}
                          </p>
                        </div>
                      </div>
                      <span className="bg-[#FFFBEB] px-2.5 py-1 text-[10px] font-black uppercase text-[#9A7D00]">
                        <T>{"Menunggu Bayar"}</T>
                      </span>
                    </div>

                    {/* Area Gambar QRIS */}
                    <div className="flex flex-col items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB] p-6 text-center">
                      {qrisQuery.isLoading ? (
                        <div className="size-60 animate-pulse bg-[#E5E7EB]" />
                      ) : qrisData?.qris?.imageUrl ? (
                        <div className="relative size-64 border-2 border-[#171717] bg-white p-2">
                          <Image
                            src={qrisData.qris.imageUrl}
                            alt={t("Kode QRIS Resmi ZUGOCAM")}
                            fill
                            sizes="256px"
                            unoptimized
                            className="object-contain p-2"
                          />
                        </div>
                      ) : (
                        <div className="flex max-w-xs flex-col items-center gap-3 py-6">
                          <QrCode className="size-20 text-[#171717]" />
                          <p className="text-xs font-black uppercase text-[#171717]">
                            <T>{"Kode QRIS Merchant Belum Diunggah"}</T>
                          </p>
                          <p className="text-xs leading-relaxed text-[#737373]">
                            <T>
                              {
                                "Admin ZUGOCAM belum mengunggah gambar QRIS resmi di panel admin. Anda tetap dapat menghubungi CS atau menggunakan metode transfer bank."
                              }
                            </T>
                          </p>
                        </div>
                      )}

                      <div className="mt-4 w-full max-w-xs border-t border-[#E5E7EB] pt-3">
                        <p className="text-[11px] font-semibold uppercase text-[#737373]">
                          <T>{"Nominal Pembayaran Tepat"}</T>
                        </p>
                        <div className="mt-1 flex items-center justify-center gap-2">
                          <span className="text-xl font-black text-[#171717]">
                            {formatRupiah(order.grandTotal)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void salinTeks(
                                String(Math.round(Number(order.grandTotal))),
                                "Nominal pembayaran",
                              )
                            }
                            className="inline-flex items-center gap-1 border border-[#D4D4D4] bg-white px-2 py-1 text-[10px] font-bold uppercase text-[#171717] hover:border-[#171717]"
                          >
                            <Copy className="size-3" />
                            <span>
                              <T>{"Salin"}</T>
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Cara Bayar QRIS */}
                    <div className="space-y-2 border-t border-[#E5E7EB] pt-4 text-xs text-[#404040]">
                      <h3 className="font-black uppercase text-[#171717]">
                        <T>{"Instruksi Pembayaran QRIS"}</T>
                      </h3>
                      <p className="leading-relaxed">
                        <T>
                          {qrisData?.qris?.instructions ??
                            "Buka aplikasi m-Banking atau e-Wallet (OVO, GoPay, DANA, ShopeePay), pilih menu Scan QRIS, masukkan nominal tepat sesuai tagihan di atas, lalu konfirmasi pembayaran."}
                        </T>
                      </p>
                    </div>
                  </div>
                ) : (
                  /* VIRTUAL ACCOUNT / TRANSFER BANK */
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center bg-[#FFD400] text-[#171717]">
                          <Building2 className="size-5" />
                        </span>
                        <div>
                          <h2 className="text-sm font-black uppercase text-[#171717]">
                            Virtual Account <T>{infoBank.nama}</T>
                          </h2>
                          <p className="text-xs text-[#737373]">
                            <T>{"Atas Nama: "}</T>
                            <strong>ZUGOCAM OFFICIAL STORE</strong>
                          </p>
                        </div>
                      </div>
                      <span className="bg-[#FFFBEB] px-2.5 py-1 text-[10px] font-black uppercase text-[#9A7D00]">
                        <T>{"Menunggu Bayar"}</T>
                      </span>
                    </div>

                    {/* Nomor VA + Nominal */}
                    <div className="space-y-4 border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold uppercase text-[#737373]">
                            <T>{"Nomor Virtual Account ("}</T>
                            {bankTerpilih})
                          </p>
                          <p className="mt-1 font-mono text-xl font-black tracking-wider text-[#171717]">
                            {nomorVa}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void salinTeks(nomorVa, "Nomor Virtual Account")
                          }
                          className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-3.5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#171717] hover:text-white"
                        >
                          <Copy className="size-3.5" />
                          <span>
                            <T>{"Salin Nomor VA"}</T>
                          </span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase text-[#737373]">
                            <T>{"Total Pembayaran"}</T>
                          </p>
                          <p className="mt-1 text-xl font-black text-[#171717]">
                            {formatRupiah(order.grandTotal)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void salinTeks(
                              String(Math.round(Number(order.grandTotal))),
                              "Nominal pembayaran",
                            )
                          }
                          className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-white px-3.5 text-xs font-bold uppercase text-[#171717] transition hover:border-[#171717]"
                        >
                          <Copy className="size-3.5" />
                          <span>
                            <T>{"Salin Nominal"}</T>
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Langkah Transfer */}
                    <div className="space-y-2 text-xs text-[#404040]">
                      <h3 className="font-black uppercase text-[#171717]">
                        <T>{"Cara Pembayaran via Mobile Banking / ATM "}</T>
                        {bankTerpilih}
                      </h3>
                      <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed">
                        <li>
                          <T>
                            {
                              "Masuk ke aplikasi Mobile Banking / Internet Banking"
                            }
                          </T>
                          <T> </T>
                          <strong>
                            <T>{infoBank.nama}</T>
                          </strong>
                          .
                        </li>
                        <li>
                          <T>{"Pilih menu "}</T>
                          <strong>Transfer</strong>
                          <T>{" lalu pilih"}</T>
                          <T> </T>
                          <strong>Virtual Account</strong>.
                        </li>
                        <li>
                          <T>{"Masukkan nomor Virtual Account"}</T>
                          <T> </T>
                          <strong className="font-mono">{nomorVa}</strong>
                          <T>{" dan pastikan nominal tepat"}</T>
                          <T> </T>
                          <strong>{formatRupiah(order.grandTotal)}</strong>.
                        </li>
                        <li>
                          <T>{"Selesaikan pembayaran, lalu tekan tombol"}</T>
                          <T> </T>
                          <strong>
                            <T>{"Cek Status Pembayaran"}</T>
                          </strong>
                          <T>{" di sebelah kanan."}</T>
                        </li>
                      </ol>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Kanan: Ringkasan Tagihan + Aksi */}
            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-none border border-[#E5E7EB] bg-white p-5">
                <h2 className="border-b border-[#E5E7EB] pb-3 text-xs font-black uppercase tracking-wider text-[#171717]">
                  <T>{"Detail Tagihan"}</T>
                </h2>

                <dl className="space-y-2 py-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#737373]">
                      <T>{"Nomor Pesanan"}</T>
                    </dt>
                    <dd className="font-mono font-bold text-[#171717]">
                      {order.orderNumber}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#737373]">
                      <T>{"Metode"}</T>
                    </dt>
                    <dd className="font-bold text-[#171717]">{labelMetode}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#737373]">
                      <T>{"Jumlah Produk"}</T>
                    </dt>
                    <dd className="font-bold text-[#171717]">
                      {order.items.length}
                      <T>{" produk"}</T>
                    </dd>
                  </div>
                </dl>

                <div className="divide-y divide-[#E5E7EB] border-t border-[#E5E7EB] py-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="relative flex size-10 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB]">
                          {item.productImageUrl ? (
                            <Image
                              src={item.productImageUrl}
                              alt={item.productName}
                              fill
                              sizes="40px"
                              unoptimized
                              className="object-contain p-0.5"
                            />
                          ) : (
                            <Camera size={14} className="text-[#C6CAD2]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#171717]">
                            {item.productName}
                          </p>
                          <p className="text-[11px] text-[#737373]">
                            × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-bold text-[#171717]">
                        {formatRupiah(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-2 flex items-center justify-between bg-[#FFD400] px-3.5 py-2.5">
                  <span className="text-xs font-black uppercase text-[#171717]">
                    <T>{"Total Tagihan"}</T>
                  </span>
                  <span className="text-base font-black text-[#171717]">
                    {formatRupiah(order.grandTotal)}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  <button
                    type="button"
                    disabled={
                      orderQuery.isFetching ||
                      qrisQuery.isFetching ||
                      syncPembayaranMutation.isPending
                    }
                    onClick={() => void handleCekStatus()}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#E5BE00] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`size-4 ${
                        orderQuery.isFetching ||
                        syncPembayaranMutation.isPending
                          ? "animate-spin"
                          : ""
                      }`}
                    />
                    <span>
                      <T>{"Cek Status Pembayaran"}</T>
                    </span>
                  </button>

                  <Link
                    href={`/pesanan/${encodeURIComponent(order.orderNumber)}`}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-4 text-xs font-bold uppercase text-[#171717] transition hover:bg-[#F9FAFB]"
                  >
                    <FileText className="size-4" />
                    <span>
                      <T>{"Lihat Detail Pesanan"}</T>
                    </span>
                  </Link>

                  <Link
                    href="/akun/pesanan-saya"
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-none border border-[#D4D4D4] bg-white px-4 text-xs font-bold uppercase text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
                  >
                    <ArrowLeft className="size-4" />
                    <span>
                      <T>{"Kembali ke Pesanan Saya"}</T>
                    </span>
                  </Link>

                  {!konfirmasiBatal ? (
                    <button
                      type="button"
                      onClick={() => setKonfirmasiBatal(true)}
                      className="flex h-9 w-full items-center justify-center gap-1.5 rounded-none border border-[#E5E7EB] bg-white px-4 text-[11px] font-bold uppercase text-[#737373] transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                    >
                      <XCircle className="size-3.5" />
                      <span>
                        <T>{"Batalkan Pesanan"}</T>
                      </span>
                    </button>
                  ) : (
                    <div className="space-y-2 border border-red-200 bg-red-50 p-3 text-xs">
                      <p className="font-bold text-red-700">
                        <T>{"Yakin ingin membatalkan pesanan ini?"}</T>
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={batalkanMutation.isPending}
                          onClick={() => void handleBatalkanPesanan()}
                          className="flex-1 rounded-none bg-red-600 py-2 text-[11px] font-black uppercase text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          <T>
                            {batalkanMutation.isPending
                              ? "Membatalkan..."
                              : "Ya, Batalkan"}
                          </T>
                        </button>
                        <button
                          type="button"
                          onClick={() => setKonfirmasiBatal(false)}
                          className="flex-1 rounded-none border border-[#D4D4D4] bg-white py-2 text-[11px] font-bold uppercase text-[#171717]"
                        >
                          <T>{"Batal"}</T>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[#E5E7EB] pt-3 text-[11px] text-[#737373]">
                  <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
                  <span>
                    <T>
                      {
                        "Transaksi dilindungi sistem verifikasi pesanan resmi ZUGOCAM."
                      }
                    </T>
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default function HalamanPembayaran() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[60vh] items-center justify-center bg-[#F7F8FA] px-4">
          <p className="text-xs font-semibold text-[#525252]">
            <T>{"Memuat halaman pembayaran..."}</T>
          </p>
        </main>
      }
    >
      <KontenHalamanPembayaran />
    </Suspense>
  );
}
