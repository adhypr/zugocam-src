"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { statusPesananLabel } from "@/features/purnajual/purnajual.constants";
import Link from "next/link";
import { ambilDaftarPesanan } from "@/features/pesanan/pesanan.api";

// Riwayat pembelian tetap terlihat meskipun unit garansi belum diregistrasi.
export function ProdukPembelianGaransi() {
  const [page, setPage] = useState(1);
  const orders = useQuery({
    queryKey: ["purnajual", "pembelian", page],
    queryFn: () => ambilDaftarPesanan(page),
    retry: false,
  });
  return (
    <section className="space-y-3 border border-[#171717] bg-white p-5">
      <h2 className="font-black">Produk dari Pesanan Saya</h2>
      <p className="text-sm text-[#737373]">
        Cek produk dan status pesanan di sini. Untuk mengajukan klaim, pilih
        unit garansi aktif pada form. Jika unit belum tersedia, hubungi admin
        untuk memeriksa nomor seri dan masa garansi.
      </p>
      {orders.isPending && <p role="status">Memuat produk pembelian...</p>}
      {orders.isError && (
        <p role="alert" className="text-sm text-red-700">
          {orders.error.message}{" "}
          <button
            type="button"
            className="underline"
            onClick={() => void orders.refetch()}
          >
            Coba lagi
          </button>
        </p>
      )}
      {orders.data && (
        <>
          {orders.data.data.length === 0 && (
            <p className="text-sm">Belum ada pesanan.</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {orders.data.data.flatMap((order) =>
              order.items.map((item) => (
                <article key={item.id} className="space-y-2 border p-4 text-sm">
                  <h3 className="font-bold">{item.productName}</h3>
                  <p>
                    {order.orderNumber} · {item.quantity} unit
                  </p>
                  <p className="text-xs">
                    Status pesanan:{" "}
                    {statusPesananLabel[order.status] ?? order.status}
                  </p>
                  <Link
                    className="inline-block text-xs font-bold underline"
                    href={`/pesanan/${encodeURIComponent(order.orderNumber)}`}
                  >
                    Lihat Pesanan
                  </Link>
                </article>
              )),
            )}
          </div>
          {orders.data.meta.totalPages > 1 && (
            <nav
              aria-label="Halaman produk pembelian"
              className="flex justify-between text-xs"
            >
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((v) => v - 1)}
              >
                Sebelumnya
              </button>
              <span>
                {page} / {orders.data.meta.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= orders.data.meta.totalPages}
                onClick={() => setPage((v) => v + 1)}
              >
                Berikutnya
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
