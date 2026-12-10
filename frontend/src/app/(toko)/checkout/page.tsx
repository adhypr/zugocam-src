"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Home,
  LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";

import { StepperCheckout } from "@/components/checkout/stepper-checkout";
import { TahapKonfirmasi } from "@/components/checkout/tahap-konfirmasi";
import {
  TahapPengiriman,
  type InfoPelangganCheckout,
} from "@/components/checkout/tahap-pengiriman";
import { usePenggunaAktif } from "@/features/autentikasi/autentikasi.hooks";
import {
  DAFTAR_KURIR_ZUGOCAM,
  type KurirPengiriman,
  useCheckoutDraftStore,
} from "@/features/checkout/checkout-draft.store";
import { useKeranjangStore } from "@/features/keranjang/keranjang.store";
import {
  useStatusPengiriman,
  useTarifPengiriman,
} from "@/features/pengiriman/pengiriman.hooks";
import { usePengaturanPublik } from "@/features/pengaturan/pengaturan.hooks";
import type {
  AreaPengiriman,
  CekTarifPengirimanPayload,
  OpsiTarifPengiriman,
} from "@/features/pengiriman/pengiriman.types";
import {
  useBuatAlamatPengguna,
  useDaftarAlamatPengguna,
  useProfilPengguna,
} from "@/features/pengguna/pengguna.hooks";
import type { AlamatPengguna } from "@/features/pengguna/pengguna.types";
import { useBuatPesanan } from "@/features/pesanan/pesanan.hooks";
import type {
  AlamatPesanan,
  MetodePembayaran,
} from "@/features/pesanan/pesanan.types";

type FaseCheckout = "pengiriman" | "konfirmasi";

const ALAMAT_AWAL: AlamatPesanan = {
  recipientName: "",
  phone: "",
  province: "",
  city: "",
  district: "",
  postalCode: "",
  streetAddress: "",
};

function salinAlamatKePesanan(item: AlamatPengguna): AlamatPesanan {
  return {
    recipientName: item.recipientName,
    phone: item.phone,
    province: item.province,
    city: item.city,
    district: item.district?.trim() || item.city,
    postalCode: item.postalCode,
    streetAddress: item.addressLine,
  };
}

const KURIR_BITESHIP_DIDUKUNG = [
  "jne",
  "jnt",
  "sicepat",
  "anteraja",
  "pos",
  "tiki",
];

function petakanTarifBiteship(
  tarif: readonly OpsiTarifPengiriman[],
): KurirPengiriman[] {
  return [...tarif]
    .sort((a, b) => a.totalBiaya - b.totalBiaya)
    .map((opsi) => ({
      id: `${opsi.kodeKurir}:${opsi.kodeLayanan}`,
      courierCode: opsi.kodeKurir.toLowerCase(),
      serviceCode: opsi.kodeLayanan,
      nama: `${opsi.namaKurir} — ${opsi.namaLayanan}`,
      namaLayanan: opsi.namaLayanan,
      estimasi: opsi.estimasi?.trim() || "Estimasi tiba 1 - 4 hari kerja",
      ongkir: Math.max(0, Math.round(opsi.totalBiaya)),
      kodeSingkat: opsi.namaKurir.toUpperCase(),
      sumber: "biteship" as const,
    }));
}

export default function HalamanCheckout() {
  const { t } = useBahasa();

  const router = useRouter();
  const { data: user, isLoading: isAuthLoading } = usePenggunaAktif();
  const profilQuery = useProfilPengguna();
  const alamatQuery = useDaftarAlamatPengguna();
  const buatAlamatMutation = useBuatAlamatPengguna();

  const allItems = useKeranjangStore((state) => state.items);
  const isHydrated = useKeranjangStore((state) => state.isHydrated);
  const hapusItemKeranjang = useKeranjangStore((state) => state.hapusItem);

  const selectedIdsStore = useCheckoutDraftStore(
    (state) => state.selectedProductIds,
  );
  const voucher = useCheckoutDraftStore((state) => state.voucher);
  const kurirId = useCheckoutDraftStore((state) => state.kurirId);
  const kurirTerpilih = useCheckoutDraftStore((state) => state.kurirTerpilih);
  const setKurirTerpilih = useCheckoutDraftStore(
    (state) => state.setKurirTerpilih,
  );
  const bankVa = useCheckoutDraftStore((state) => state.bankVa);
  const setBankVa = useCheckoutDraftStore((state) => state.setBankVa);
  const resetDraft = useCheckoutDraftStore((state) => state.resetDraft);

  const buatPesananMutation = useBuatPesanan();
  const statusPengirimanQuery = useStatusPengiriman(Boolean(user));
  const pengaturanPublikQuery = usePengaturanPublik();
  const midtransEnabled = Boolean(pengaturanPublikQuery.data?.midtransEnabled);
  const midtransIsProduction = Boolean(
    pengaturanPublikQuery.data?.midtransIsProduction,
  );

  const [fase, setFase] = useState<FaseCheckout>("pengiriman");
  const [pelanggan, setPelanggan] = useState<InfoPelangganCheckout>({
    name: "",
    email: "",
    phone: "",
  });
  const [modeAlamat, setModeAlamat] = useState<"tersimpan" | "baru">("baru");
  const [alamatTersimpanId, setAlamatTersimpanId] = useState<string | null>(
    null,
  );
  const [alamat, setAlamat] = useState<AlamatPesanan>(ALAMAT_AWAL);
  const [gunakanInfoPelanggan, setGunakanInfoPelanggan] = useState(false);
  const [simpanAlamatBaru, setSimpanAlamatBaru] = useState(false);
  const [metodePembayaran, setMetodePembayaran] =
    useState<MetodePembayaran>("TRANSFER_MANUAL");
  const [catatan, setCatatan] = useState("");
  const [kelurahanAlamatBaru, setKelurahanAlamatBaru] = useState("");
  const [destinationAreaId, setDestinationAreaId] = useState<string | null>(
    null,
  );
  const [setujuSyarat, setSetujuSyarat] = useState(true);
  const [errorForm, setErrorForm] = useState("");

  const sudahPrefillProfil = useRef(false);
  const sudahPrefillAlamat = useRef(false);
  const sudahDefaultMidtrans = useRef(false);
  const sedangSelesai = useRef(false);

  useEffect(() => {
    if (sudahDefaultMidtrans.current || !midtransEnabled) return;
    sudahDefaultMidtrans.current = true;
    setMetodePembayaran((prev) =>
      prev === "TRANSFER_MANUAL" || prev === "QRIS_MANUAL" ? "MIDTRANS" : prev,
    );
  }, [midtransEnabled]);

  useEffect(() => {
    if (!useKeranjangStore.getState().isHydrated) {
      void Promise.resolve(useKeranjangStore.persist.rehydrate()).finally(
        () => {
          useKeranjangStore.getState().setHydrated(true);
        },
      );
    }
  }, []);

  // Prefill informasi pelanggan dari profil login
  useEffect(() => {
    if (sudahPrefillProfil.current) return;
    const profil = profilQuery.data?.data ?? user;
    if (!profil) return;

    const phoneProfil =
      "phone" in profil && typeof profil.phone === "string" ? profil.phone : "";

    setPelanggan({
      name: profil.name ?? "",
      email: profil.email ?? "",
      phone: phoneProfil,
    });
    sudahPrefillProfil.current = true;
  }, [profilQuery.data, user]);

  // Prefill alamat tersimpan jika ada
  const daftarAlamat = useMemo(
    () => alamatQuery.data?.data ?? [],
    [alamatQuery.data?.data],
  );

  useEffect(() => {
    if (sudahPrefillAlamat.current || daftarAlamat.length === 0) return;
    const alamatUtama =
      daftarAlamat.find((item) => item.isDefault) ?? daftarAlamat[0];
    if (!alamatUtama) return;

    setModeAlamat("tersimpan");
    setAlamatTersimpanId(alamatUtama.id);
    setAlamat(salinAlamatKePesanan(alamatUtama));
    sudahPrefillAlamat.current = true;
  }, [daftarAlamat]);

  const itemsCheckout = useMemo(() => {
    if (selectedIdsStore === null || selectedIdsStore.length === 0) {
      return allItems;
    }
    const cocok = allItems.filter((item) =>
      selectedIdsStore.includes(item.productId),
    );
    return cocok.length > 0 ? cocok : allItems;
  }, [allItems, selectedIdsStore]);

  useEffect(() => {
    if (
      !sedangSelesai.current &&
      !isAuthLoading &&
      user &&
      isHydrated &&
      itemsCheckout.length === 0
    ) {
      router.replace("/keranjang");
    }
  }, [isAuthLoading, user, isHydrated, itemsCheckout.length, router]);

  const totalQty = useMemo(
    () => itemsCheckout.reduce((acc, item) => acc + item.quantity, 0),
    [itemsCheckout],
  );

  const subtotal = useMemo(
    () =>
      itemsCheckout.reduce(
        (acc, item) => acc + Number(item.price) * item.quantity,
        0,
      ),
    [itemsCheckout],
  );

  const biteshipReady = Boolean(statusPengirimanQuery.data?.ready);
  const kodePosBersih = alamat.postalCode.trim();
  const kodePosValid = /^\d{5}$/.test(kodePosBersih);

  const payloadTarifBiteship = useMemo<CekTarifPengirimanPayload | null>(() => {
    if (!biteshipReady || itemsCheckout.length === 0) return null;

    const itemsPayload = itemsCheckout.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    if (modeAlamat === "tersimpan" && alamatTersimpanId) {
      return {
        addressId: alamatTersimpanId,
        couriers: KURIR_BITESHIP_DIDUKUNG,
        items: itemsPayload,
      };
    }

    if (destinationAreaId) {
      return {
        areaId: destinationAreaId,
        couriers: KURIR_BITESHIP_DIDUKUNG,
        items: itemsPayload,
      };
    }

    if (kodePosValid) {
      return {
        postalCode: kodePosBersih,
        couriers: KURIR_BITESHIP_DIDUKUNG,
        items: itemsPayload,
      };
    }

    return null;
  }, [
    biteshipReady,
    itemsCheckout,
    modeAlamat,
    alamatTersimpanId,
    destinationAreaId,
    kodePosValid,
    kodePosBersih,
  ]);

  const kunciTarifBiteship = useMemo(
    () =>
      payloadTarifBiteship ? JSON.stringify(payloadTarifBiteship) : "disabled",
    [payloadTarifBiteship],
  );

  const tarifBiteshipQuery = useTarifPengiriman(
    kunciTarifBiteship,
    payloadTarifBiteship,
    Boolean(user && payloadTarifBiteship),
  );

  const daftarKurirBiteship = useMemo(
    () =>
      tarifBiteshipQuery.data && tarifBiteshipQuery.data.length > 0
        ? petakanTarifBiteship(tarifBiteshipQuery.data)
        : [],
    [tarifBiteshipQuery.data],
  );

  const daftarKurirTersedia = useMemo<readonly KurirPengiriman[]>(
    () =>
      daftarKurirBiteship.length > 0
        ? daftarKurirBiteship
        : DAFTAR_KURIR_ZUGOCAM,
    [daftarKurirBiteship],
  );

  const kurirAktif = useMemo<KurirPengiriman>(() => {
    return (
      daftarKurirTersedia.find((item) => item.id === kurirId) ??
      (kurirTerpilih &&
      daftarKurirTersedia.some((item) => item.id === kurirTerpilih.id)
        ? kurirTerpilih
        : undefined) ??
      daftarKurirTersedia[0] ??
      DAFTAR_KURIR_ZUGOCAM[0]!
    );
  }, [daftarKurirTersedia, kurirId, kurirTerpilih]);

  useEffect(() => {
    if (
      kurirAktif &&
      (!kurirTerpilih ||
        kurirTerpilih.id !== kurirAktif.id ||
        kurirTerpilih.ongkir !== kurirAktif.ongkir)
    ) {
      setKurirTerpilih(kurirAktif);
    }
  }, [kurirAktif, kurirTerpilih, setKurirTerpilih]);

  function handlePilihAreaBiteship(area: AreaPengiriman) {
    setDestinationAreaId(area.id);
    if (area.kelurahan) {
      setKelurahanAlamatBaru(area.kelurahan);
    }
    setAlamat((prev) => ({
      ...prev,
      province: area.provinsi ?? prev.province,
      city: area.kota ?? prev.city,
      district: area.kecamatan ?? area.nama,
      postalCode: area.kodePos ? String(area.kodePos) : prev.postalCode,
    }));
  }

  function handleUbahPelanggan(next: InfoPelangganCheckout) {
    setPelanggan(next);
    if (gunakanInfoPelanggan && modeAlamat === "baru") {
      setAlamat((prev) => ({
        ...prev,
        recipientName: next.name,
        phone: next.phone,
      }));
    }
  }

  function handleToggleGunakanInfoPelanggan(checked: boolean) {
    setGunakanInfoPelanggan(checked);
    if (checked) {
      setAlamat((prev) => ({
        ...prev,
        recipientName: pelanggan.name,
        phone: pelanggan.phone,
      }));
    }
  }

  function validasiDataPengiriman(): string | null {
    const regexTelepon = /^[0-9+().\s-]+$/;

    if (pelanggan.name.trim().length < 2) {
      return "Nama lengkap pelanggan minimal 2 karakter.";
    }
    if (
      pelanggan.email.trim().length === 0 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pelanggan.email.trim())
    ) {
      return "Format email pelanggan tidak valid.";
    }
    if (
      pelanggan.phone.trim().length < 8 ||
      !regexTelepon.test(pelanggan.phone.trim())
    ) {
      return "Nomor telepon pelanggan minimal 8 digit dan hanya boleh berisi angka.";
    }

    if (alamat.recipientName.trim().length < 2) {
      return "Nama penerima pada alamat pengiriman minimal 2 karakter.";
    }
    if (
      alamat.phone.trim().length < 8 ||
      !regexTelepon.test(alamat.phone.trim())
    ) {
      return "Nomor HP penerima minimal 8 digit dan hanya boleh berisi angka.";
    }
    if (alamat.province.trim().length < 2) {
      return "Provinsi pada alamat pengiriman wajib diisi (minimal 2 karakter).";
    }
    if (alamat.city.trim().length < 2) {
      return "Kota / Kabupaten pada alamat pengiriman wajib diisi (minimal 2 karakter).";
    }
    if (alamat.district.trim().length < 2) {
      return "Kecamatan pada alamat pengiriman wajib diisi (minimal 2 karakter).";
    }
    if (alamat.postalCode.trim().length < 3) {
      return "Kode pos wajib diisi (minimal 3 karakter).";
    }
    if (alamat.streetAddress.trim().length < 8) {
      return "Alamat lengkap (nama jalan / nomor rumah) minimal 8 karakter.";
    }

    if (itemsCheckout.length === 0) {
      return "Keranjang belanja kosong.";
    }

    return null;
  }

  function handleLanjutKonfirmasi() {
    const error = validasiDataPengiriman();
    if (error) {
      setErrorForm(error);
      toast.error(t(error));
      return;
    }
    setErrorForm("");
    setFase("konfirmasi");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleBuatPesanan() {
    if (!setujuSyarat) {
      toast.error(t("Setujui Syarat & Ketentuan terlebih dahulu."));
      return;
    }

    const error = validasiDataPengiriman();
    if (error) {
      setErrorForm(error);
      toast.error(t(error));
      setFase("pengiriman");
      return;
    }

    setErrorForm("");

    try {
      // Simpan alamat baru secara opsional jika dicentang
      if (modeAlamat === "baru" && simpanAlamatBaru) {
        try {
          await buatAlamatMutation.mutateAsync({
            label: "Alamat Checkout",
            recipientName: alamat.recipientName.trim(),
            phone: alamat.phone.trim(),
            province: alamat.province.trim(),
            city: alamat.city.trim(),
            district: alamat.district.trim(),
            village: kelurahanAlamatBaru.trim() || null,
            postalCode: alamat.postalCode.trim(),
            addressLine: alamat.streetAddress.trim(),
            isDefault: daftarAlamat.length === 0,
          });
        } catch {
          // Jangan hentikan pembuatan order bila simpan alamat opsional gagal
        }
      }

      const potonganCatatan: string[] = [
        `Kurir: ${kurirAktif.nama}`,
        ...(metodePembayaran === "TRANSFER_MANUAL"
          ? [`Bank VA: ${bankVa}`]
          : []),
        ...(voucher ? [`Voucher: ${voucher.code}`] : []),
        ...(catatan.trim() ? [`Catatan: ${catatan.trim()}`] : []),
      ];

      const response = await buatPesananMutation.mutateAsync({
        items: itemsCheckout.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        customerName: pelanggan.name.trim(),
        customerEmail: pelanggan.email.trim(),
        customerPhone: pelanggan.phone.trim(),
        shippingAddress: {
          recipientName: alamat.recipientName.trim(),
          phone: alamat.phone.trim(),
          province: alamat.province.trim(),
          city: alamat.city.trim(),
          district: alamat.district.trim(),
          postalCode: alamat.postalCode.trim(),
          streetAddress: alamat.streetAddress.trim(),
        },
        paymentMethod: metodePembayaran,
        shipping: {
          courierCode: kurirAktif.courierCode,
          serviceCode: kurirAktif.serviceCode,
          courierName: kurirAktif.kodeSingkat,
          serviceName: kurirAktif.namaLayanan,
          estimate: kurirAktif.estimasi,
          ...(modeAlamat === "baru" && destinationAreaId
            ? { destinationAreaId }
            : {}),
        },
        ...(voucher ? { promoCode: voucher.code } : {}),
        customerNote: potonganCatatan.join(" | "),
      });

      sedangSelesai.current = true;
      for (const item of itemsCheckout) {
        hapusItemKeranjang(item.productId);
      }
      resetDraft();

      toast.success(t("Pesanan berhasil dibuat! Lanjutkan pembayaran."));

      const orderNumber = response.data.orderNumber;
      const qs =
        metodePembayaran === "TRANSFER_MANUAL"
          ? `?bank=${encodeURIComponent(bankVa)}`
          : "";
      router.replace(`/pembayaran/${encodeURIComponent(orderNumber)}${qs}`);
    } catch (error) {
      const pesan =
        error instanceof Error
          ? error.message
          : "Pesanan belum berhasil dibuat.";
      setErrorForm(pesan);
      toast.error(t(pesan));
    }
  }

  if (!isHydrated || isAuthLoading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F7F8FA] px-4">
        <p className="text-xs font-semibold text-[#525252]">
          <T>{"Menyiapkan halaman checkout..."}</T>
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F7F8FA] px-4 py-12">
        <div className="w-full max-w-md rounded-none border border-[#E5E7EB] bg-white p-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
            <LockKeyhole className="size-7" />
          </div>
          <h1 className="mt-5 text-lg font-black uppercase text-[#171717]">
            <T>{"Masuk Diperlukan untuk Checkout"}</T>
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#525252]">
            <T>
              {
                "Silakan masuk ke akun ZUGOCAM terlebih dahulu sebelum melanjutkan proses pengiriman dan pembayaran."
              }
            </T>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/masuk?next=%2Fcheckout"
              className="inline-flex h-10 items-center rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
            >
              <T>{"Masuk ke Akun"}</T>
            </Link>
            <Link
              href="/keranjang"
              className="inline-flex h-10 items-center rounded-none border border-[#171717] bg-white px-5 text-xs font-bold uppercase text-[#171717]"
            >
              <T>{"Kembali ke Keranjang"}</T>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (itemsCheckout.length === 0) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F7F8FA] px-4">
        <p className="text-xs font-semibold text-[#525252]">
          <T>{"Mengalihkan ke keranjang..."}</T>
        </p>
      </main>
    );
  }

  const langkahSaatIni = fase === "pengiriman" ? 2 : 3;

  return (
    <main className="min-h-screen bg-[#F7F8FA] pb-16">
      {/* Header Band Putih + Stepper */}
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
              <Link
                href="/keranjang"
                className="font-medium hover:text-[#171717]"
              >
                <T>{"Keranjang"}</T>
              </Link>
              <ChevronRight className="size-3.5 text-[#A3A3A3]" />
              <span className="font-bold text-[#171717]">
                <T>{fase === "pengiriman" ? "Checkout" : "Review Pesanan"}</T>
              </span>
            </nav>

            {fase === "pengiriman" ? (
              <Link
                href="/keranjang"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#525252] transition hover:text-[#171717]"
              >
                <ArrowLeft className="size-3.5" />
                <span>
                  <T>{"Kembali ke Keranjang"}</T>
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setFase("pengiriman");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#525252] transition hover:text-[#171717]"
              >
                <ArrowLeft className="size-3.5" />
                <span>
                  <T>{"Kembali ke Pengiriman"}</T>
                </span>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717] sm:text-3xl">
                <T>{fase === "pengiriman" ? "Checkout" : "Review Pesanan"}</T>
              </h1>
              <p className="mt-1 text-xs text-[#525252] sm:text-sm">
                <T>
                  {fase === "pengiriman"
                    ? "Lengkapi informasi pengiriman, pilih metode pengiriman dan pembayaran."
                    : "Periksa kembali seluruh detail pesanan Anda sebelum membuat pesanan."}
                </T>
              </p>
            </div>

            <StepperCheckout
              langkahAktif={langkahSaatIni}
              onKlikLangkah={(nomor) => {
                if (nomor === 1) {
                  router.push("/keranjang");
                } else if (nomor === 2 && fase === "konfirmasi") {
                  setFase("pengiriman");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-5 px-4 pt-6 sm:px-6 lg:px-8">
        {errorForm && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-none border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>
              <T>{errorForm}</T>
            </span>
          </div>
        )}

        {fase === "pengiriman" ? (
          <TahapPengiriman
            pelanggan={pelanggan}
            onUbahPelanggan={handleUbahPelanggan}
            daftarAlamat={daftarAlamat}
            modeAlamat={modeAlamat}
            onUbahModeAlamat={(mode) => {
              setModeAlamat(mode);
              setDestinationAreaId(null);
              if (mode === "baru") {
                setGunakanInfoPelanggan(false);
                setKelurahanAlamatBaru("");
                setAlamat({
                  ...ALAMAT_AWAL,
                  recipientName: "",
                  phone: "",
                });
              } else if (daftarAlamat.length > 0) {
                const pilihan =
                  daftarAlamat.find((item) => item.id === alamatTersimpanId) ??
                  daftarAlamat[0]!;
                setAlamatTersimpanId(pilihan.id);
                setAlamat(salinAlamatKePesanan(pilihan));
              }
            }}
            alamatTersimpanId={alamatTersimpanId}
            onPilihAlamatTersimpan={(item) => {
              setDestinationAreaId(null);
              setAlamatTersimpanId(item.id);
              setAlamat(salinAlamatKePesanan(item));
            }}
            alamat={alamat}
            onUbahAlamat={(next) => {
              if (next.postalCode !== alamat.postalCode) {
                setDestinationAreaId(null);
              }
              setAlamat(next);
            }}
            kelurahan={kelurahanAlamatBaru}
            onUbahKelurahan={setKelurahanAlamatBaru}
            gunakanInfoPelanggan={gunakanInfoPelanggan}
            onToggleGunakanInfoPelanggan={handleToggleGunakanInfoPelanggan}
            simpanAlamatBaru={simpanAlamatBaru}
            onToggleSimpanAlamatBaru={setSimpanAlamatBaru}
            catatan={catatan}
            onUbahCatatan={setCatatan}
            daftarKurir={daftarKurirTersedia}
            kurirAktif={kurirAktif}
            onPilihKurir={setKurirTerpilih}
            biteshipReady={biteshipReady}
            sedangHitungOngkir={tarifBiteshipQuery.isFetching}
            errorOngkir={
              tarifBiteshipQuery.isError
                ? tarifBiteshipQuery.error instanceof Error
                  ? tarifBiteshipQuery.error.message
                  : "Gagal mengambil tarif Biteship."
                : biteshipReady &&
                    modeAlamat === "baru" &&
                    !kodePosValid &&
                    !destinationAreaId
                  ? "Isi kode pos 5 digit atau pilih area tujuan untuk menghitung ongkir real-time Biteship."
                  : null
            }
            onMuatUlangOngkir={() => {
              void tarifBiteshipQuery.refetch();
            }}
            destinationAreaId={destinationAreaId}
            onPilihAreaBiteship={handlePilihAreaBiteship}
            metodePembayaran={metodePembayaran}
            onPilihMetodePembayaran={setMetodePembayaran}
            midtransEnabled={midtransEnabled}
            midtransIsProduction={midtransIsProduction}
            bankVa={bankVa}
            onPilihBankVa={setBankVa}
            totalQty={totalQty}
            subtotal={subtotal}
            voucher={voucher}
            onLanjutKonfirmasi={handleLanjutKonfirmasi}
          />
        ) : (
          <TahapKonfirmasi
            pelanggan={pelanggan}
            alamat={alamat}
            kurirAktif={kurirAktif}
            metodePembayaran={metodePembayaran}
            bankVa={bankVa}
            catatan={catatan}
            items={itemsCheckout}
            totalQty={totalQty}
            subtotal={subtotal}
            voucher={voucher}
            setujuSyarat={setujuSyarat}
            onToggleSetujuSyarat={setSetujuSyarat}
            sedangMembuat={buatPesananMutation.isPending}
            onKembaliUbah={() => {
              setFase("pengiriman");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBuatPesanan={() => void handleBuatPesanan()}
          />
        )}
      </div>
    </main>
  );
}
