"use client";

import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { FolderTree, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { apiClient } from "@/lib/api-client";

import {
  FormulirKategori,
  type KategoriFormInput,
} from "@/components/admin/kategori/formulir-kategori";

import {
  TabelKategori,
  type KategoriAdmin,
} from "@/components/admin/kategori/tabel-kategori";

interface ResponsKategoriAdmin {
  success: boolean;
  message: string;
  data: {
    categories: KategoriAdmin[];
  };
}

const kategoriAdminKey = ["admin", "kategori"] as const;

export default function AdminKategoriPage() {
  const queryClient = useQueryClient();

  const [formTerbuka, setFormTerbuka] = useState(false);
  const [kategoriTerpilih, setKategoriTerpilih] =
    useState<KategoriAdmin | null>(null);

  const kategoriQuery = useQuery({
    queryKey: kategoriAdminKey,
    queryFn: () =>
      apiClient.get<ResponsKategoriAdmin>("/admin/categories?page=1&limit=100"),
    staleTime: 30_000,
    retry: 1,
  });

  const simpanMutation = useMutation({
    mutationFn: async (input: { id?: string; payload: KategoriFormInput }) => {
      const body = {
        name: input.payload.name,
        slug: input.payload.slug,
        description: input.payload.description || null,
        imageUrl: input.payload.imageUrl || null,
        isActive: input.payload.isActive,
      };

      if (input.id) {
        return apiClient.patch(
          `/admin/categories/${encodeURIComponent(input.id)}`,
          body,
        );
      }

      return apiClient.post("/admin/categories", body);
    },

    onSuccess: async (_result, variables) => {
      await queryClient.invalidateQueries({
        queryKey: kategoriAdminKey,
      });

      toast.success(
        variables.id
          ? "Kategori berhasil diperbarui."
          : "Kategori berhasil ditambahkan.",
      );

      setKategoriTerpilih(null);
      setFormTerbuka(false);
    },

    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Gagal menyimpan kategori.",
      );
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: (kategori: KategoriAdmin) =>
      apiClient.patch(`/admin/categories/${encodeURIComponent(kategori.id)}`, {
        isActive: !kategori.isActive,
      }),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: kategoriAdminKey,
      });

      toast.success("Status kategori berhasil diperbarui.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal mengubah status kategori.",
      );
    },
  });

  const hapusMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient.delete(`/admin/categories/${encodeURIComponent(id)}`),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: kategoriAdminKey,
      });

      toast.success("Kategori berhasil dinonaktifkan.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal menonaktifkan kategori.",
      );
    },
  });

  const items = kategoriQuery.data?.data.categories ?? [];

  function bukaFormBaru() {
    setKategoriTerpilih(null);
    setFormTerbuka(true);
  }

  function bukaFormEdit(kategori: KategoriAdmin) {
    setKategoriTerpilih(kategori);
    setFormTerbuka(true);
  }

  function tutupForm() {
    setKategoriTerpilih(null);
    setFormTerbuka(false);
  }

  async function handleSubmit(payload: KategoriFormInput) {
    await simpanMutation.mutateAsync(
      kategoriTerpilih ? { id: kategoriTerpilih.id, payload } : { payload },
    );
  }

  function handleDelete(kategori: KategoriAdmin) {
    const disetujui = window.confirm(
      `Nonaktifkan kategori "${kategori.name}"?`,
    );

    if (!disetujui) {
      return;
    }

    hapusMutation.mutate(kategori.id);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-1.5 bg-[#FFD400]" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
              Kategori Produk
            </h1>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#525252] sm:text-sm">
            <FolderTree className="size-3.5 text-[#171717]" />
            <span>
              Kelola struktur kategori katalog kamera, lensa, dan aksesori
              ZUGOCAM.
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={bukaFormBaru}
          className="inline-flex h-10 items-center gap-2 rounded-none border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] shadow-[3px_3px_0px_0px_#171717] transition hover:bg-[#E5BE00]"
        >
          <Plus className="size-4 stroke-[2.5]" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      {formTerbuka && (
        <div className="relative">
          <button
            type="button"
            onClick={tutupForm}
            aria-label="Tutup formulir"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
          >
            <X className="size-4" />
          </button>

          <FormulirKategori
            {...(kategoriTerpilih
              ? {
                  initialData: {
                    name: kategoriTerpilih.name,
                    slug: kategoriTerpilih.slug,
                    description: kategoriTerpilih.description ?? "",
                    imageUrl: kategoriTerpilih.imageUrl ?? "",
                    isActive: kategoriTerpilih.isActive,
                  },
                }
              : {})}
            isSubmitting={simpanMutation.isPending}
            onSubmit={handleSubmit}
            onCancel={tutupForm}
          />
        </div>
      )}

      {kategoriQuery.isError ? (
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
          <p className="text-sm font-bold text-red-600">
            Gagal memuat daftar kategori.
          </p>

          <button
            type="button"
            onClick={() => void kategoriQuery.refetch()}
            className="mt-3 text-xs font-bold text-neutral-900 underline"
          >
            Coba lagi
          </button>
        </div>
      ) : (
        <TabelKategori
          items={items}
          isLoading={kategoriQuery.isLoading}
          onEdit={bukaFormEdit}
          onToggleStatus={(kategori) => {
            toggleStatusMutation.mutate(kategori);
          }}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
