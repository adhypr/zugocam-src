"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Home,
  Share2,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { KartuWishlist } from "@/components/wishlist/kartu-wishlist";
import { RekomendasiKoleksi } from "@/components/wishlist/rekomendasi-koleksi";
import {
  SidebarFilterWishlist,
  type OpsiFilterCount,
  type StateFilterWishlist,
} from "@/components/wishlist/sidebar-filter-wishlist";
import {
  TabBandingkan,
  TabTerakhirDilihat,
} from "@/components/wishlist/tab-bandingkan-dan-riwayat";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import { usePerbandinganStore } from "@/features/perbandingan/perbandingan.store";
import { useTerakhirDilihatStore } from "@/features/produk/terakhir-dilihat.store";
import { useWishlistStore } from "@/features/wishlist/wishlist.store";
import type { ItemWishlist } from "@/features/wishlist/wishlist.types";

type TabKoleksi = "favorit" | "bandingkan" | "riwayat";
type UrutanWishlist = "terbaru" | "termurah" | "termahal" | "nama-az";

const FILTER_AWAL: StateFilterWishlist = {
  kategori: "semua",
  brand: "semua",
  ketersediaan: "semua",
  minHarga: "",
  maxHarga: "",
};

const PER_HALAMAN = 8;

export default function HalamanWishlist() {
  const { t } = useBahasa();

  const { wishlistItems, wishlistHydrated, tambahKeKeranjang } =
    useAksiBelanja();

  const hapusItemWishlist = useWishlistStore((state) => state.hapusItem);

  const bandingkanItems = usePerbandinganStore((state) => state.items);
  const hapusBandingkan = usePerbandinganStore((state) => state.hapusProduk);
  const resetBandingkan = usePerbandinganStore((state) => state.kosongkan);

  const riwayatItemsRaw = useTerakhirDilihatStore((state) => state.items);
  const riwayatHydrated = useTerakhirDilihatStore((state) => state.isHydrated);
  const kosongkanRiwayat = useTerakhirDilihatStore((state) => state.kosongkan);

  useEffect(() => {
    if (!useTerakhirDilihatStore.getState().isHydrated) {
      void Promise.resolve(useTerakhirDilihatStore.persist.rehydrate()).finally(
        () => {
          useTerakhirDilihatStore.getState().setHydrated(true);
        },
      );
    }
  }, []);

  const riwayatItems = riwayatHydrated ? riwayatItemsRaw : [];

  const [tabAktif, setTabAktif] = useState<TabKoleksi>("favorit");
  const [filter, setFilter] = useState<StateFilterWishlist>(FILTER_AWAL);
  const [urutan, setUrutan] = useState<UrutanWishlist>("terbaru");
  const [halaman, setHalaman] = useState(1);
  const [idTerpilih, setIdTerpilih] = useState<string[]>([]);

  const { opsiKategori, opsiBrand, hitungKetersediaan } = useMemo(() => {
    const mapKategori = new Map<string, number>();
    const mapBrand = new Map<string, number>();
    let tersedia = 0;
    let terbatas = 0;
    let habis = 0;

    for (const item of wishlistItems) {
      const kat = item.categoryName?.trim() || "Lainnya";
      mapKategori.set(kat, (mapKategori.get(kat) ?? 0) + 1);

      if (item.brand?.trim()) {
        const br = item.brand.trim();
        mapBrand.set(br, (mapBrand.get(br) ?? 0) + 1);
      }

      if (item.stock > 5) tersedia += 1;
      else if (item.stock > 0) terbatas += 1;
      else habis += 1;
    }

    const kategoriList: OpsiFilterCount[] = Array.from(mapKategori.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

    const brandList: OpsiFilterCount[] = Array.from(mapBrand.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

    return {
      opsiKategori: kategoriList,
      opsiBrand: brandList,
      hitungKetersediaan: {
        semua: wishlistItems.length,
        tersedia,
        terbatas,
        habis,
      },
    };
  }, [wishlistItems]);

  const itemTerfilter = useMemo(() => {
    const minHargaAngka = filter.minHarga ? Number(filter.minHarga) : null;
    const maxHargaAngka = filter.maxHarga ? Number(filter.maxHarga) : null;

    const hasil = wishlistItems.filter((item) => {
      const kat = item.categoryName?.trim() || "Lainnya";
      if (filter.kategori !== "semua" && kat !== filter.kategori) {
        return false;
      }

      if (
        filter.brand !== "semua" &&
        (item.brand?.trim() ?? "") !== filter.brand
      ) {
        return false;
      }

      if (filter.ketersediaan === "tersedia" && item.stock <= 5) return false;
      if (
        filter.ketersediaan === "terbatas" &&
        (item.stock <= 0 || item.stock > 5)
      ) {
        return false;
      }
      if (filter.ketersediaan === "habis" && item.stock > 0) return false;

      const harga = Number(item.price);
      if (minHargaAngka !== null && harga < minHargaAngka) return false;
      if (maxHargaAngka !== null && harga > maxHargaAngka) return false;

      return true;
    });

    return [...hasil].sort((a, b) => {
      if (urutan === "termurah") return Number(a.price) - Number(b.price);
      if (urutan === "termahal") return Number(b.price) - Number(a.price);
      if (urutan === "nama-az") return a.name.localeCompare(b.name);
      return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
    });
  }, [wishlistItems, filter, urutan]);

  const totalHalaman = Math.max(
    1,
    Math.ceil(itemTerfilter.length / PER_HALAMAN),
  );
  const halamanValid = Math.min(halaman, totalHalaman);
  const indeksAwal = (halamanValid - 1) * PER_HALAMAN;
  const itemHalamanIni = itemTerfilter.slice(
    indeksAwal,
    indeksAwal + PER_HALAMAN,
  );

  const idTerpilihValid = useMemo(
    () =>
      idTerpilih.filter((id) => itemTerfilter.some((item) => item.id === id)),
    [idTerpilih, itemTerfilter],
  );

  const semuaDiHalamanTerpilih =
    itemHalamanIni.length > 0 &&
    itemHalamanIni.every((item) => idTerpilihValid.includes(item.id));

  function handleUbahFilter(next: StateFilterWishlist) {
    setFilter(next);
    setHalaman(1);
  }

  function handleResetFilter() {
    setFilter(FILTER_AWAL);
    setHalaman(1);
  }

  function togglePilihSatu(id: string) {
    setIdTerpilih((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function togglePilihSemuaDiHalaman() {
    const idDiHalaman = itemHalamanIni.map((item) => item.id);
    if (semuaDiHalamanTerpilih) {
      setIdTerpilih((prev) => prev.filter((id) => !idDiHalaman.includes(id)));
    } else {
      setIdTerpilih((prev) => Array.from(new Set([...prev, ...idDiHalaman])));
    }
  }

  function handleTambahTerpilihKeKeranjang() {
    const terpilih = itemTerfilter.filter((item) =>
      idTerpilihValid.includes(item.id),
    );
    if (terpilih.length === 0) return;

    for (const item of terpilih) {
      if (item.stock <= 0) continue;
      const berhasil = tambahKeKeranjang(item, 1);
      if (!berhasil) break;
    }
  }

  function handleHapusTerpilih() {
    if (idTerpilihValid.length === 0) return;
    const jumlah = idTerpilihValid.length;
    for (const id of idTerpilihValid) {
      hapusItemWishlist(id);
    }
    setIdTerpilih([]);
    toast(`${jumlah} produk dihapus dari wishlist.`);
  }

  function handleHapusSatu(item: ItemWishlist) {
    hapusItemWishlist(item.id);
    setIdTerpilih((prev) => prev.filter((id) => id !== item.id));
    toast(`${item.name} dihapus dari wishlist.`);
  }

  async function handleBagikanFavorit() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("Tautan Koleksi Favorit disalin!"));
    } catch {
      toast.info(t("Gagal menyalin tautan browser."));
    }
  }

  const rentangAwal = itemTerfilter.length === 0 ? 0 : indeksAwal + 1;
  const rentangAkhir = Math.min(
    indeksAwal + itemHalamanIni.length,
    itemTerfilter.length,
  );

  return (
    <div className="bg-[#F7F8FA] pb-14">
      {/* Header Band Putih (Sesuai Mockup Koleksi Saya) */}
      <div className="border-b border-[#E5E7EB] bg-white pt-5">
        <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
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
              <T>{"Koleksi Saya"}</T>
            </span>
          </nav>

          {/* Header Judul */}
          <div>
            <div className="flex items-center gap-3">
              <span className="h-8 w-1.5 bg-[#FFD400]" />
              <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717] sm:text-3xl">
                <T>{"Koleksi Saya"}</T>
              </h1>
            </div>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#525252] sm:text-sm">
              <T>
                {
                  "Simpan produk favorit, bandingkan pilihan kamera & lensa, dan temukan kembali produk yang pernah Anda lihat."
                }
              </T>
            </p>
          </div>

          {/* 3 Tab Navigasi Penuh */}
          <div className="grid grid-cols-1 border border-b-0 border-[#D4D4D4] sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setTabAktif("favorit")}
              className={`flex items-center justify-center gap-2 border-b border-[#D4D4D4] px-4 py-3 text-xs font-black uppercase tracking-wider transition sm:border-b-0 sm:border-r ${
                tabAktif === "favorit"
                  ? "bg-[#FFD400] text-[#171717]"
                  : "bg-white text-[#525252] hover:bg-[#F9FAFB] hover:text-[#171717]"
              }`}
            >
              <Heart className="size-4" />
              <span>
                <T>{"Favorit ("}</T>
                {wishlistHydrated ? wishlistItems.length : 0})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTabAktif("bandingkan")}
              className={`flex items-center justify-center gap-2 border-b border-[#D4D4D4] px-4 py-3 text-xs font-black uppercase tracking-wider transition sm:border-b-0 sm:border-r ${
                tabAktif === "bandingkan"
                  ? "bg-[#FFD400] text-[#171717]"
                  : "bg-white text-[#525252] hover:bg-[#F9FAFB] hover:text-[#171717]"
              }`}
            >
              <BarChart2 className="size-4" />
              <span>
                <T>{"Bandingkan ("}</T>
                {bandingkanItems.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTabAktif("riwayat")}
              className={`flex items-center justify-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider transition ${
                tabAktif === "riwayat"
                  ? "bg-[#FFD400] text-[#171717]"
                  : "bg-white text-[#525252] hover:bg-[#F9FAFB] hover:text-[#171717]"
              }`}
            >
              <Clock className="size-4" />
              <span>
                <T>{"Terakhir Dilihat ("}</T>
                {riwayatItems.length})
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Konten Utama */}
      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-6 sm:px-6 lg:px-8">
        {tabAktif === "favorit" && (
          <>
            {!wishlistHydrated ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
                  <div
                    key={index}
                    className="h-80 animate-pulse rounded-none border border-[#E5E7EB] bg-white"
                  />
                ))}
              </div>
            ) : wishlistItems.length === 0 ? (
              <div className="rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-16 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
                  <IkonZugocam nama="favorit" ukuran={64} />
                </div>
                <h2 className="mt-4 text-base font-black uppercase text-[#171717]">
                  <T>{"Wishlist Masih Kosong"}</T>
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#737373]">
                  <T>
                    {
                      "Tekan ikon hati pada kamera, lensa, atau aksesoris mana saja untuk menyimpannya di koleksi favorit meski belum login."
                    }
                  </T>
                </p>
                <Link
                  href="/produk"
                  className="mt-5 inline-flex items-center gap-2 rounded-none bg-[#FFD400] px-5 py-2.5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
                >
                  <span>
                    <T>{"Jelajahi Katalog"}</T>
                  </span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid items-start gap-6 lg:grid-cols-[240px_1fr]">
                {/* Kiri: Filter Favorit */}
                <SidebarFilterWishlist
                  filter={filter}
                  opsiKategori={opsiKategori}
                  opsiBrand={opsiBrand}
                  hitungKetersediaan={hitungKetersediaan}
                  onUbahFilter={handleUbahFilter}
                  onReset={handleResetFilter}
                />

                {/* Kanan: Produk Favorit Saya */}
                <div className="space-y-4">
                  {/* Bar Judul + Bagikan Favorit */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="h-5 w-1.5 bg-[#FFD400]" />
                        <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
                          <T>{"Produk Favorit Saya"}</T>
                        </h2>
                      </div>
                      <p className="mt-0.5 text-xs text-[#737373]">
                        {itemTerfilter.length}
                        <T>{" produk dalam koleksi favorit"}</T>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleBagikanFavorit}
                      className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-4 text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#171717] hover:text-white"
                    >
                      <Share2 className="size-3.5" />
                      <span>
                        <T>{"Bagikan Favorit"}</T>
                      </span>
                    </button>
                  </div>

                  {/* Toolbar Bulk Aksi + Urutkan */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#E5E7EB] bg-white p-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#171717]">
                        <input
                          type="checkbox"
                          checked={semuaDiHalamanTerpilih}
                          onChange={togglePilihSemuaDiHalaman}
                          className="size-3.5 accent-[#171717]"
                        />
                        <span>
                          <T>{"Pilih Semua"}</T>
                        </span>
                      </label>

                      <button
                        type="button"
                        disabled={idTerpilihValid.length === 0}
                        onClick={handleTambahTerpilihKeKeranjang}
                        className="inline-flex h-8 items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-[#F9FAFB] px-3 text-[11px] font-bold text-[#171717] transition hover:border-[#171717] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ShoppingCart className="size-3.5" />
                        <span>
                          <T>{"Tambah ke Keranjang ("}</T>
                          {idTerpilihValid.length})
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={idTerpilihValid.length === 0}
                        onClick={handleHapusTerpilih}
                        className="inline-flex h-8 items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-[#F9FAFB] px-3 text-[11px] font-bold text-[#525252] transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Trash2 className="size-3.5" />
                        <span>
                          <T>{"Hapus Terpilih ("}</T>
                          {idTerpilihValid.length})
                        </span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <label
                        htmlFor="urutkan-wishlist"
                        className="font-semibold text-[#525252]"
                      >
                        <T>{"Urutkan:"}</T>
                      </label>
                      <select
                        id="urutkan-wishlist"
                        value={urutan}
                        onChange={(event) => {
                          setUrutan(event.target.value as UrutanWishlist);
                          setHalaman(1);
                        }}
                        className="h-8 rounded-none border border-[#D4D4D4] bg-white px-2.5 text-xs font-bold text-[#171717] focus:border-[#171717] focus:outline-none"
                      >
                        <option value="terbaru">
                          <T>{"Terbaru Ditambahkan"}</T>
                        </option>
                        <option value="termurah">
                          <T>{"Harga: Termurah"}</T>
                        </option>
                        <option value="termahal">
                          <T>{"Harga: Termahal"}</T>
                        </option>
                        <option value="nama-az">
                          <T>{"Nama: A - Z"}</T>
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Grid Produk Favorit */}
                  {itemTerfilter.length === 0 ? (
                    <div className="rounded-none border border-dashed border-[#D4D4D4] bg-white p-10 text-center">
                      <p className="text-sm font-black uppercase text-[#171717]">
                        <T>
                          {"Tidak ada produk favorit yang cocok dengan filter"}
                        </T>
                      </p>
                      <button
                        type="button"
                        onClick={handleResetFilter}
                        className="mt-3 rounded-none bg-[#FFD400] px-4 py-2 text-xs font-black uppercase text-[#171717] hover:bg-[#E5BE00]"
                      >
                        <T>{"Reset Filter"}</T>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {itemHalamanIni.map((item) => (
                          <KartuWishlist
                            key={item.id}
                            item={item}
                            terpilih={idTerpilihValid.includes(item.id)}
                            onTogglePilih={togglePilihSatu}
                            onTambahKeranjang={(produkItem) =>
                              tambahKeKeranjang(produkItem, 1)
                            }
                            onHapusWishlist={handleHapusSatu}
                          />
                        ))}
                      </div>

                      {/* Footer Pagination */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-3">
                        <p className="text-xs text-[#525252]">
                          <T>{"Menampilkan"}</T>
                          <T> </T>
                          <strong className="text-[#171717]">
                            {rentangAwal} – {rentangAkhir}
                          </strong>
                          <T> </T>
                          <T>{"dari"}</T>
                          <T> </T>
                          <strong className="text-[#171717]">
                            {itemTerfilter.length}
                          </strong>
                          <T> </T>
                          <T>{"produk"}</T>
                        </p>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={halamanValid <= 1}
                            onClick={() =>
                              setHalaman((prev) => Math.max(1, prev - 1))
                            }
                            aria-label={t("Halaman sebelumnya")}
                            className="flex size-8 items-center justify-center rounded-none border border-[#D4D4D4] bg-white text-[#525252] transition hover:border-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ChevronLeft className="size-4" />
                          </button>

                          {Array.from(
                            { length: totalHalaman },
                            (_, idx) => idx + 1,
                          ).map((nomor) => (
                            <button
                              key={nomor}
                              type="button"
                              onClick={() => setHalaman(nomor)}
                              className={`flex size-8 items-center justify-center rounded-none border text-xs font-black transition ${
                                nomor === halamanValid
                                  ? "border-[#FFD400] bg-[#FFD400] text-[#171717]"
                                  : "border-[#D4D4D4] bg-white text-[#525252] hover:border-[#171717]"
                              }`}
                            >
                              {nomor}
                            </button>
                          ))}

                          <button
                            type="button"
                            disabled={halamanValid >= totalHalaman}
                            onClick={() =>
                              setHalaman((prev) =>
                                Math.min(totalHalaman, prev + 1),
                              )
                            }
                            aria-label={t("Halaman berikutnya")}
                            className="flex size-8 items-center justify-center rounded-none border border-[#D4D4D4] bg-white text-[#525252] transition hover:border-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ChevronRight className="size-4" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {tabAktif === "bandingkan" && (
          <TabBandingkan
            items={bandingkanItems}
            onHapusItem={hapusBandingkan}
            onReset={() => {
              resetBandingkan();
              toast("Daftar perbandingan direset.");
            }}
            onTambahKeranjang={(produk) => tambahKeKeranjang(produk, 1)}
          />
        )}

        {tabAktif === "riwayat" && (
          <TabTerakhirDilihat
            items={riwayatItems}
            onKosongkan={() => {
              kosongkanRiwayat();
              toast("Riwayat produk dilihat dibersihkan.");
            }}
          />
        )}

        {/* Rekomendasi Untuk Koleksi Anda */}
        <RekomendasiKoleksi
          wishlistIds={wishlistItems.map((item) => item.id)}
        />
      </div>
    </div>
  );
}
