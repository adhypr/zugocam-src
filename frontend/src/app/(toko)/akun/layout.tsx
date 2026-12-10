"use client";
import { getIntlLocale } from "@/i18n/language.store";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, type ReactNode } from "react";
import { ArrowRight, ChevronRight, Home, LockKeyhole } from "lucide-react";
import { toast } from "sonner";

import { AkunDataContext } from "@/components/akun/akun-context";
import {
  getLabelHalamanAkun,
  SidebarAkun,
} from "@/components/akun/sidebar-akun";
import type { AktivitasAkunItem } from "@/components/akun/tab-dashboard-akun";
import { useLogout } from "@/features/autentikasi/autentikasi.hooks";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import {
  useReturSaya,
  useUlasanSaya,
} from "@/features/pengguna/akun-aktivitas.hooks";
import {
  useDaftarAlamatPengguna,
  useProfilPengguna,
} from "@/features/pengguna/pengguna.hooks";
import { useDaftarPesanan } from "@/features/pesanan/pesanan.hooks";
import { usePromoPublik } from "@/features/promo/promo.hooks";
import { ApiError } from "@/lib/api-client";

function formatWaktuAktivitas(iso: string): string {
  const tgl = new Date(iso);
  if (Number.isNaN(tgl.getTime())) return "-";
  return (
    new Intl.DateTimeFormat(getIntlLocale(), {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(tgl) + " WIB"
  );
}

export default function LayoutAkunSaya({
  children,
}: {
  readonly children: ReactNode;
}) {
  const { t, bahasa } = useBahasa();

  const pathname = usePathname();
  const router = useRouter();

  const profilQuery = useProfilPengguna();
  const profil = profilQuery.data?.data ?? null;
  const sudahLogin = Boolean(profil);

  const alamatQuery = useDaftarAlamatPengguna();
  const pesananQuery = useDaftarPesanan(1, 20);
  const ulasanQuery = useUlasanSaya(sudahLogin);
  const returQuery = useReturSaya(sudahLogin);
  const promoQuery = usePromoPublik();
  const { wishlistItems } = useAksiBelanja();
  const logoutMutation = useLogout();

  const daftarAlamat = useMemo(
    () => (Array.isArray(alamatQuery.data?.data) ? alamatQuery.data.data : []),
    [alamatQuery.data?.data],
  );
  const pesananList = useMemo(
    () =>
      Array.isArray(pesananQuery.data?.data) ? pesananQuery.data.data : [],
    [pesananQuery.data?.data],
  );
  const totalPesanan =
    pesananQuery.data?.meta?.totalItems ?? pesananList.length;
  const ulasanList = useMemo(
    () => (Array.isArray(ulasanQuery.data?.data) ? ulasanQuery.data.data : []),
    [ulasanQuery.data?.data],
  );
  const returList = useMemo(() => {
    const raw = returQuery.data?.data;
    if (Array.isArray(raw)) return raw;
    return Array.isArray(raw?.requests) ? raw.requests : [];
  }, [returQuery.data?.data]);
  const promoAktif = useMemo(
    () => promoQuery.data?.[0] ?? null,
    [promoQuery.data],
  );

  const daftarAktivitas = useMemo<AktivitasAkunItem[]>(() => {
    const gabungan: Array<AktivitasAkunItem & { ts: number }> = [];

    for (const order of pesananList.slice(0, 6)) {
      const status = order.status as string;
      const isPending = status === "PENDING" || status === "PENDING_PAYMENT";
      const teks =
        status === "SHIPPED"
          ? `Pesanan #${order.orderNumber} telah dikirim ke alamat tujuan.`
          : status === "COMPLETED" || status === "DELIVERED"
            ? `Pesanan #${order.orderNumber} telah selesai.`
            : status === "CANCELLED" || status === "EXPIRED"
              ? `Pesanan #${order.orderNumber} dibatalkan.`
              : isPending
                ? `Pesanan #${order.orderNumber} menunggu pembayaran.`
                : `Pesanan #${order.orderNumber} sedang diproses.`;

      gabungan.push({
        id: `order-${order.id}`,
        jenis: status === "SHIPPED" ? "pengiriman" : "pesanan",
        teks,
        waktu: formatWaktuAktivitas(order.updatedAt ?? order.createdAt),
        href: isPending
          ? `/pembayaran/${encodeURIComponent(order.orderNumber)}?dari=pesanan`
          : `/pesanan/${encodeURIComponent(order.orderNumber)}`,
        ts: new Date(order.updatedAt ?? order.createdAt).getTime() || 0,
      });
    }

    for (const ulasan of ulasanList.slice(0, 4)) {
      gabungan.push({
        id: `review-${ulasan.id}`,
        jenis: "ulasan",
        teks: `Ulasan Anda untuk produk ${ulasan.product.name} telah dipublikasikan.`,
        waktu: formatWaktuAktivitas(ulasan.createdAt),
        href: `/produk/${encodeURIComponent(ulasan.product.slug)}`,
        ts: new Date(ulasan.createdAt).getTime() || 0,
      });
    }

    if (promoAktif) {
      gabungan.push({
        id: `promo-${promoAktif.id}`,
        jenis: "promo",
        teks: `Promo ${promoAktif.name} (${promoAktif.code}) masih berlangsung. Cek penawaran terbaru sekarang!`,
        waktu: formatWaktuAktivitas(promoAktif.startsAt),
        href: "/promo",
        ts: new Date(promoAktif.startsAt).getTime() || 0,
      });
    }

    if (gabungan.length === 0 && profil) {
      gabungan.push({
        id: "welcome-account",
        jenis: "promo",
        teks: "Selamat datang di ZUGOCAM! Akun Anda aktif dan siap digunakan untuk berbelanja.",
        waktu: formatWaktuAktivitas(profil.createdAt),
        href: "/produk",
        ts: new Date(profil.createdAt).getTime() || Date.now(),
      });
    }

    return gabungan
      .sort((a, b) => b.ts - a.ts)
      .map(({ ts: _ts, ...item }) => item);
  }, [pesananList, ulasanList, promoAktif, profil, bahasa]);

  async function handleLogout() {
    try {
      await logoutMutation.mutateAsync();
      toast.success(t("Berhasil keluar dari akun ZUGOCAM."));
      router.push("/");
    } catch {
      toast.error(t("Gagal keluar dari akun."));
    }
  }

  if (profilQuery.isLoading) {
    return (
      <main className="min-h-screen bg-[#F7F8FA] py-8">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-8">
          <div className="h-96 animate-pulse rounded-none border border-[#E5E7EB] bg-white" />
          <div className="space-y-4">
            <div className="h-32 animate-pulse rounded-none border border-[#E5E7EB] bg-white" />
            <div className="h-64 animate-pulse rounded-none border border-[#E5E7EB] bg-white" />
          </div>
        </div>
      </main>
    );
  }

  const sesiTidakValid =
    profilQuery.error instanceof ApiError && profilQuery.error.status === 401;

  if ((profilQuery.isError || !profil) && !sesiTidakValid) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F7F8FA] px-4 py-12">
        <div
          role="alert"
          className="w-full max-w-md border border-[#D4D4D4] bg-white p-8 text-center"
        >
          <h1 className="text-lg font-black text-[#171717]">
            <T>{"Gagal memuat profil akun."}</T>
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#525252]">
            <T>{"Periksa koneksi ke server ZUGOCAM lalu coba kembali."}</T>
          </p>
          <button
            type="button"
            disabled={profilQuery.isFetching}
            onClick={() => void profilQuery.refetch()}
            className="mt-6 h-10 bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] disabled:opacity-50"
          >
            <T>{"Coba Lagi"}</T>
          </button>
        </div>
      </main>
    );
  }

  if (sesiTidakValid || !profil) {
    const nextPath = encodeURIComponent(pathname || "/akun");
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F7F8FA] px-4 py-12">
        <div className="w-full max-w-md rounded-none border border-[#D4D4D4] bg-white p-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
            <LockKeyhole className="size-7" />
          </div>
          <h1 className="mt-5 text-lg font-black uppercase text-[#171717]">
            <T>{"Masuk untuk Mengakses Akun Saya"}</T>
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#525252]">
            <T>
              {
                "Silakan masuk ke akun ZUGOCAM Anda untuk mengelola profil, alamat pengiriman, dan memantau status pesanan."
              }
            </T>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/masuk?next=${nextPath}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] hover:bg-[#E5BE00]"
            >
              <span>
                <T>{"Masuk ke Akun"}</T>
              </span>
              <ArrowRight className="size-3.5" />
            </Link>
            <Link
              href="/daftar"
              className="inline-flex h-10 items-center rounded-none border border-[#171717] bg-white px-5 text-xs font-bold uppercase text-[#171717]"
            >
              <T>{"Daftar Baru"}</T>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const labelAktif = getLabelHalamanAkun(pathname);

  return (
    <AkunDataContext.Provider
      value={{
        profil,
        daftarAlamat,
        pesananList,
        totalPesanan,
        ulasanList,
        returList,
        daftarAktivitas,
        jumlahFavorit: wishlistItems.length,
        sedangLogout: logoutMutation.isPending,
        onLogout: () => void handleLogout(),
      }}
    >
      <main className="min-h-screen bg-[#F7F8FA] pb-16">
        {/* Breadcrumb Bar */}
        <div className="border-b border-[#E5E7EB] bg-white py-3.5">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
              <Link href="/akun" className="font-medium hover:text-[#171717]">
                <T>{"Akun Saya"}</T>
              </Link>
              <ChevronRight className="size-3.5 text-[#A3A3A3]" />
              <span className="font-bold text-[#171717]">{labelAktif}</span>
            </nav>
          </div>
        </div>

        {/* Layout 2 Kolom: Sidebar Kiri + Halaman Konten */}
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
            <div className="lg:sticky lg:top-24">
              <SidebarAkun
                nama={profil.name}
                email={profil.email}
                isAdmin={profil.role === "ADMIN"}
                jumlahNotifikasi={daftarAktivitas.length}
                sedangLogout={logoutMutation.isPending}
                onLogout={() => void handleLogout()}
              />
            </div>

            <div className="min-w-0">{children}</div>
          </div>
        </div>
      </main>
    </AkunDataContext.Provider>
  );
}
