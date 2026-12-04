"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { apiClient } from "@/lib/api-client";

import {
  TabelPesanan,
  type PesananAdmin,
  type StatusPesananAdmin,
} from "@/components/admin/pesanan/tabel-pesanan";

import {
  FormulirStatusPesanan,
} from "@/components/admin/pesanan/formulir-status-pesanan";

// Respons API daftar pesanan admin.
interface ResponsPesananAdmin {
  success: boolean;
  message: string;
  data:
    | PesananAdmin[]
    | {
        orders: PesananAdmin[];
      };
}

// Mengambil data array dari respons backend.
function ambilArrayPesanan(
  response: ResponsPesananAdmin,
): PesananAdmin[] {
  return Array.isArray(response.data)
    ? response.data
    : response.data.orders;
}

// Query key.
const pesananAdminKey = [
  "admin",
  "pesanan",
] as const;

// Halaman daftar pesanan admin.
export default function HalamanAdminPesanan() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");

  const [selectedOrder, setSelectedOrder] =
    useState<PesananAdmin | null>(null);

  const { data, isLoading, isError, refetch } =
    useQuery({
      queryKey: pesananAdminKey,

      queryFn: () =>
        apiClient.get<ResponsPesananAdmin>(
          "/admin/orders?page=1&limit=50",
        ),

      staleTime: 30_000,
      retry: 1,
    });

  const orders = data
    ? ambilArrayPesanan(data)
    : [];

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return orders;
    }

    return orders.filter((order) =>
      [
        order.orderNumber,
        order.customerName,
        order.customerEmail,
        order.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [orders, search]);

  const statusMutation = useMutation({
    mutationFn: async (input: {
      orderNumber: string;
      status: StatusPesananAdmin;
    }) => {
      return apiClient.patch(
        `/admin/orders/${encodeURIComponent(input.orderNumber)}/status`,
        {
          status: input.status,
        },
      );
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: pesananAdminKey,
      });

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

  const totalMenunggu = orders.filter(
    (order) => order.status === "PENDING_PAYMENT",
  ).length;

  const totalDiproses = orders.filter(
    (order) =>
      order.status === "PROCESSING" ||
      order.status === "READY_TO_SHIP",
  ).length;

  const totalSelesai = orders.filter(
    (order) => order.status === "DELIVERED",
  ).length;

  return (
    <div className="space-y-6">
      <section>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
          Transaksi
        </p>

        <h1 className="mt-1 text-2xl font-extrabold text-neutral-950">
          Manajemen pesanan
        </h1>

        <p className="mt-2 text-sm text-neutral-500">
          Pantau transaksi dan pembaruan status pesanan pelanggan.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold text-neutral-500">
            Total pesanan
          </p>

          <p className="mt-2 text-2xl font-extrabold tabular-nums text-neutral-950">
            {orders.length}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold text-neutral-500">
            Menunggu pembayaran
          </p>

          <p className="mt-2 text-2xl font-extrabold tabular-nums text-amber-700">
            {totalMenunggu}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold text-neutral-500">
            Sedang diproses
          </p>

          <p className="mt-2 text-2xl font-extrabold tabular-nums text-blue-700">
            {totalDiproses}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold text-neutral-500">
            Selesai
          </p>

          <p className="mt-2 text-2xl font-extrabold tabular-nums text-green-700">
            {totalSelesai}
          </p>
        </div>
      </section>

      <label className="relative block max-w-lg">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />

        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
          }}
          placeholder="Cari nomor pesanan atau pelanggan..."
          className="h-11 w-full rounded-xl border border-neutral-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-yellow-400"
        />
      </label>

      {isError ? (
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
          <ShoppingBag className="mx-auto size-8 text-red-400" />

          <h2 className="mt-3 text-sm font-extrabold text-neutral-900">
            Data pesanan belum dapat dimuat
          </h2>

          <p className="mt-2 text-xs leading-5 text-neutral-500">
            Periksa endpoint admin pesanan dan autentikasi
            administrator.
          </p>

          <button
            type="button"
            onClick={() => {
              void refetch();
            }}
            className="mt-4 text-xs font-bold text-red-700"
          >
            Coba lagi
          </button>
        </div>
      ) : (
        <TabelPesanan
          items={filteredOrders}
          isLoading={isLoading}
          onRefresh={() => {
            void refetch();
          }}
          onChangeStatus={setSelectedOrder}
        />
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-neutral-950/50 p-4">
          <div className="my-auto w-full max-w-md">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSelectedOrder(null);
                }}
                aria-label="Tutup formulir"
                className="flex size-9 items-center justify-center rounded-xl bg-white text-neutral-600 hover:bg-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <FormulirStatusPesanan
              orderNumber={selectedOrder.orderNumber}
              currentStatus={selectedOrder.status}
              isSubmitting={statusMutation.isPending}
              onCancel={() => {
                setSelectedOrder(null);
              }}
              onSubmit={async (status) => {
                await statusMutation.mutateAsync({
                  orderNumber: selectedOrder.orderNumber,
                  status,
                });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
