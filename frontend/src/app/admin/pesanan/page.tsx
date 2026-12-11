"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  Search,
  ShoppingBag,
  ShoppingCart,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { KartuStatistik } from "@/components/admin/kartu-statistik";
import {
  FormulirStatusPesanan,
  type DataResiPengiriman,
} from "@/components/admin/pesanan/formulir-status-pesanan";
import {
  TabelPesanan,
  type PesananAdmin,
  type StatusPesananAdmin,
} from "@/components/admin/pesanan/tabel-pesanan";
import {
  useBuatPengirimanAdmin,
  usePerbaruiTrackingAdmin,
  useStatusPengiriman,
} from "@/features/pengiriman/pengiriman.hooks";
import { apiClient } from "@/lib/api-client";

interface ResponsPesananAdmin {
  success: boolean;
  message: string;
  data:
    | PesananAdmin[]
    | {
        orders: PesananAdmin[];
      };
}

function ambilArrayPesanan(response: ResponsPesananAdmin): PesananAdmin[] {
  return Array.isArray(response.data) ? response.data : response.data.orders;
}

const pesananAdminKey = ["admin", "pesanan"] as const;

function KontenAdminPesanan() {
  const searchParams = useSearchParams();
  const queryUrl = searchParams.get("search") ?? "";
  const queryClient = useQueryClient();

  const [search, setSearch] = useState(queryUrl);
  const [statusFilter, setStatusFilter] = useState<string>("semua");
  const [selectedOrder, setSelectedOrder] = useState<PesananAdmin | null>(null);
  const [resiMap, setResiMap] = useState<Record<string, DataResiPengiriman>>(
    {},
  );

  useEffect(() => {
    if (queryUrl) {
      setSearch(queryUrl);
    }
  }, [queryUrl]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: pesananAdminKey,
    queryFn: () =>
      apiClient.get<ResponsPesananAdmin>("/admin/orders?page=1&limit=100"),
    staleTime: 30_000,
    retry: 1,
  });

  const orders = useMemo(() => (data ? ambilArrayPesanan(data) : []), [data]);

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      if (statusFilter !== "semua" && order.status !== statusFilter) {
        return false;
      }

      if (!keyword) return true;

      return [
        order.orderNumber,
        order.customerName,
        order.customerEmail,
        order.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword);
    });
  }, [orders, search, statusFilter]);

  const statusPengirimanQuery = useStatusPengiriman(true);
  const bookingBiteshipMutation = useBuatPengirimanAdmin();
  const refreshTrackingAdminMutation = usePerbaruiTrackingAdmin();

  const statusMutation = useMutation({
    mutationFn: async (input: {
      orderNumber: string;
      status: StatusPesananAdmin;
      courier?: string;
      trackingNumber?: string;
    }) => {
      return apiClient.patch(
        `/admin/orders/${encodeURIComponent(input.orderNumber)}/status`,
        {
          status: input.status,
          ...(input.trackingNumber
            ? {
                ...(input.courier ? { courier: input.courier } : {}),
                trackingNumber: input.trackingNumber,
              }
            : {}),
        },
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: pesananAdminKey });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setSelectedOrder(null);
      toast.success("Status pesanan berhasil diperbarui.");
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Status pesanan gagal diperbarui.",
      );
    },
  });

  const totalSelesai = orders.filter(
    (order) => order.status === "COMPLETED" || order.status === "DELIVERED",
  ).length;

  const totalDikirim = orders.filter(
    (order) => order.status === "SHIPPED",
  ).length;

  const totalDiproses = orders.filter(
    (order) =>
      order.status === "PENDING" ||
      order.status === "PENDING_PAYMENT" ||
      order.status === "PAID" ||
      order.status === "PROCESSING" ||
      order.status === "READY_TO_SHIP",
  ).length;

  const totalDibatalkan = orders.filter(
    (order) => order.status === "CANCELLED" || order.status === "EXPIRED",
  ).length;

  return (
    <div className="space-y-6">
      <section>
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-1.5 bg-[#FFD400]" />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            Manajemen Pesanan
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          Kelola seluruh pesanan pelanggan, status pembayaran, pengiriman, dan
          penyelesaian transaksi.
        </p>
      </section>

      {/* 5 Ringkasan KPI Pesanan */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <KartuStatistik
          title="Total Pesanan"
          value={orders.length.toLocaleString("id-ID")}
          description="Seluruh transaksi masuk"
          icon={ShoppingCart}
          illustration="pesanan"
        />
        <KartuStatistik
          title="Selesai"
          value={totalSelesai.toLocaleString("id-ID")}
          description="Sudah diterima & tuntas"
          icon={CheckCircle2}
          illustration="pesananDiterima"
        />
        <KartuStatistik
          title="Dikirim"
          value={totalDikirim.toLocaleString("id-ID")}
          description="Dalam perjalanan kurir"
          icon={Truck}
          illustration="pelacakan"
        />
        <KartuStatistik
          title="Diproses / Menunggu"
          value={totalDiproses.toLocaleString("id-ID")}
          description="Menunggu bayar atau packing"
          icon={Clock}
          illustration="pembayaranMenunggu"
        />
        <KartuStatistik
          title="Dibatalkan"
          value={totalDibatalkan.toLocaleString("id-ID")}
          description="Dibatalkan / kedaluwarsa"
          icon={XCircle}
          illustration="pembayaranGagal"
        />
      </section>

      {/* Filter Bar */}
      <section className="grid gap-3 rounded-none border border-[#171717] bg-white p-4 shadow-[4px_4px_0px_0px_#171717] sm:grid-cols-[1.6fr_1fr]">
        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 size-4 text-[#737373]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari no. pesanan, nama pelanggan, atau email..."
            className="h-10 w-full rounded-none border border-[#171717] bg-[#F9FAFB] pl-9 pr-3 text-xs font-medium text-[#171717] placeholder:text-[#9CA3AF] focus:bg-white focus:outline-none"
          />
        </label>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter status pesanan"
          className="h-10 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none"
        >
          <option value="semua">Status: Semua Status</option>
          <option value="PENDING">Menunggu (PENDING)</option>
          <option value="PROCESSING">Diproses (PROCESSING)</option>
          <option value="SHIPPED">Dikirim (SHIPPED)</option>
          <option value="COMPLETED">Selesai (COMPLETED)</option>
          <option value="CANCELLED">Dibatalkan (CANCELLED)</option>
        </select>
      </section>

      {isError ? (
        <div className="rounded-none border border-[#171717] bg-white p-8 text-center shadow-[4px_4px_0px_0px_#171717]">
          <ShoppingBag className="mx-auto size-8 text-red-500" />
          <h2 className="mt-3 text-sm font-black uppercase text-[#171717]">
            Data Pesanan Belum Dapat Dimuat
          </h2>
          <p className="mt-1 text-xs text-[#525252]">
            Periksa endpoint admin pesanan dan autentikasi administrator.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex h-9 items-center border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717]"
          >
            Coba Lagi
          </button>
        </div>
      ) : (
        <TabelPesanan
          items={filteredOrders}
          resiMap={resiMap}
          isLoading={isLoading}
          onRefresh={() => void refetch()}
          onChangeStatus={setSelectedOrder}
        />
      )}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-[1px]"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="my-auto w-full max-w-md"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Tutup formulir"
                className="flex size-8 items-center justify-center rounded-none border border-[#171717] bg-white text-[#171717] hover:bg-[#FFD400]"
              >
                <X className="size-4" />
              </button>
            </div>

            <FormulirStatusPesanan
              orderNumber={selectedOrder.orderNumber}
              currentStatus={selectedOrder.status}
              resiTersimpan={
                selectedOrder.shipments?.[0]?.waybillId
                  ? {
                      courier:
                        selectedOrder.shipments[0].courierName ??
                        selectedOrder.shipments[0].courierCompany,
                      trackingNumber: selectedOrder.shipments[0].waybillId,
                    }
                  : resiMap[selectedOrder.orderNumber]
              }
              defaultShippingCourier={
                selectedOrder.shipments?.[0]?.courierCompany ??
                selectedOrder.shipping?.courierCode ??
                null
              }
              defaultShippingCourierName={
                selectedOrder.shipments?.[0]?.courierName ??
                selectedOrder.shipping?.courierName ??
                null
              }
              defaultShippingService={
                selectedOrder.shipments?.[0]?.courierType ??
                selectedOrder.shipping?.serviceCode ??
                null
              }
              defaultShippingServiceName={
                selectedOrder.shipments?.[0]?.courierServiceName ??
                selectedOrder.shipping?.serviceName ??
                null
              }
              biteshipReady={Boolean(statusPengirimanQuery.data?.ready)}
              shipmentIdBiteship={selectedOrder.shipments?.[0]?.id ?? null}
              hasBiteshipTracking={Boolean(
                selectedOrder.shipments?.[0]?.trackingId ||
                selectedOrder.shipments?.[0]?.waybillId,
              )}
              isSubmitting={statusMutation.isPending}
              isBookingBiteship={bookingBiteshipMutation.isPending}
              isRefreshingTracking={refreshTrackingAdminMutation.isPending}
              onCancel={() => setSelectedOrder(null)}
              onSubmit={async (status, resi) => {
                if (resi) {
                  setResiMap((prev) => ({
                    ...prev,
                    [selectedOrder.orderNumber]: resi,
                  }));
                }

                await statusMutation.mutateAsync({
                  orderNumber: selectedOrder.orderNumber,
                  status,
                  ...(resi
                    ? {
                        courier: resi.courier,
                        trackingNumber: resi.trackingNumber,
                      }
                    : {}),
                });
              }}
              onBookBiteship={async (courierCompany, courierType) => {
                await bookingBiteshipMutation.mutateAsync({
                  orderNumber: selectedOrder.orderNumber,
                  courierCompany,
                  courierType,
                });
                setSelectedOrder(null);
              }}
              onRefreshTracking={async (shippingId) => {
                await refreshTrackingAdminMutation.mutateAsync(shippingId);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function HalamanAdminPesanan() {
  return (
    <Suspense
      fallback={
        <div className="rounded-none border border-[#171717] bg-white p-10 text-center text-xs font-bold uppercase text-[#525252]">
          Memuat manajemen pesanan...
        </div>
      }
    >
      <KontenAdminPesanan />
    </Suspense>
  );
}
