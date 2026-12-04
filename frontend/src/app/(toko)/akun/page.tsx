"use client";

import {
  useEffect,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import Link from "next/link";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  ArrowLeft,
  Check,
  Edit3,
  Home,
  LoaderCircle,
  MapPin,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { apiClient } from "@/lib/api-client";

// Informasi profil pengguna.
interface ProfilPengguna {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
}

// Informasi alamat pengguna.
interface AlamatPengguna {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string | null;
  village: string | null;
  postalCode: string;
  addressLine: string;
  deliveryNote: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

// Bentuk data formulir profil.
interface FormProfil {
  name: string;
  phone: string;
}

// Bentuk data formulir alamat.
interface FormAlamat {
  label: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  village: string;
  postalCode: string;
  addressLine: string;
  deliveryNote: string;
  isDefault: boolean;
}

// Bentuk respons API.
interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

// Query keys.
const profilKey = ["pengguna", "profil"] as const;

const alamatKey = ["pengguna", "alamat"] as const;

// Nilai awal profil.
const PROFIL_AWAL: FormProfil = {
  name: "",
  phone: "",
};

// Nilai awal alamat.
const ALAMAT_AWAL: FormAlamat = {
  label: "Rumah",
  recipientName: "",
  phone: "",
  province: "",
  city: "",
  district: "",
  village: "",
  postalCode: "",
  addressLine: "",
  deliveryNote: "",
  isDefault: false,
};

// Mengambil isi data dari respons API.
function ambilData<T>(response: unknown): T {
  if (
    typeof response === "object" &&
    response !== null &&
    "data" in response
  ) {
    return (response as ApiEnvelope<T>).data;
  }

  return response as T;
}

// Mengambil daftar alamat dari respons API.
function ambilDaftarAlamat(
  response: unknown,
): AlamatPengguna[] {
  const data = ambilData<
    AlamatPengguna[] | { addresses: AlamatPengguna[] }
  >(response);

  return Array.isArray(data)
    ? data
    : data.addresses;
}

// Format tanggal.
function formatTanggal(
  tanggal: string,
): string {
  const value = new Date(tanggal);

  if (Number.isNaN(value.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
  }).format(value);
}

// Pesan error yang aman ditampilkan.
function pesanError(
  error: unknown,
  fallback: string,
): string {
  return error instanceof Error
    ? error.message
    : fallback;
}

// Membuat payload alamat tanpa field opsional kosong.
function buatPayloadAlamat(
  form: FormAlamat,
) {
  return {
    label: form.label.trim(),
    recipientName: form.recipientName.trim(),
    phone: form.phone.trim(),
    province: form.province.trim(),
    city: form.city.trim(),
    postalCode: form.postalCode.trim(),
    addressLine: form.addressLine.trim(),
    isDefault: form.isDefault,

    ...(form.district.trim()
      ? { district: form.district.trim() }
      : {}),

    ...(form.village.trim()
      ? { village: form.village.trim() }
      : {}),

    ...(form.deliveryNote.trim()
      ? { deliveryNote: form.deliveryNote.trim() }
      : {}),
  };
}

// Komponen informasi profil.
function BagianProfil({
  profil,
  onEdit,
}: {
  profil: ProfilPengguna;
  onEdit: () => void;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-yellow-100 text-yellow-800">
            <UserRound className="size-5" />
          </div>

          <div>
            <h2 className="text-sm font-extrabold text-neutral-950">
              Informasi profil
            </h2>

            <p className="mt-1 text-[11px] text-neutral-400">
              Informasi akun pelanggan
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 px-3 text-xs font-bold text-neutral-700 transition hover:border-yellow-400 hover:bg-yellow-50"
        >
          <Edit3 className="size-3.5" />
          Ubah profil
        </button>
      </div>

      <div className="grid gap-5 p-5 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
            Nama lengkap
          </p>

          <p className="mt-2 text-sm font-bold text-neutral-900">
            {profil.name}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
            Email
          </p>

          <p className="mt-2 break-all text-sm font-semibold text-neutral-700">
            {profil.email}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
            Nomor telepon
          </p>

          <p className="mt-2 text-sm font-semibold text-neutral-700">
            {profil.phone || "Belum ditambahkan"}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
            Bergabung sejak
          </p>

          <p className="mt-2 text-sm font-semibold text-neutral-700">
            {formatTanggal(profil.createdAt)}
          </p>
        </div>
      </div>
    </section>
  );
}

// Komponen formulir profil.
function FormProfilPengguna({
  initialData,
  isSubmitting,
  onSubmit,
  onCancel,
}: {
  initialData: FormProfil;
  isSubmitting: boolean;
  onSubmit: (data: FormProfil) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] =
    useState<FormProfil>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function simpan(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    void onSubmit({
      name: form.name.trim(),
      phone: form.phone.trim(),
    });
  }

  return (
    <form
      onSubmit={simpan}
      className="rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <div className="mb-5 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-yellow-100 text-yellow-800">
          <Edit3 className="size-4" />
        </div>

        <div>
          <h2 className="text-sm font-extrabold text-neutral-950">
            Ubah informasi profil
          </h2>

          <p className="mt-1 text-[11px] text-neutral-400">
            Perbarui identitas akunmu.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Nama lengkap
          </span>

          <input
            value={form.name}
            onChange={(event) => {
              setForm((current) => ({
                ...current,
                name: event.target.value,
              }));
            }}
            required
            maxLength={120}
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Nomor telepon
          </span>

          <input
            type="tel"
            value={form.phone}
            onChange={(event) => {
              setForm((current) => ({
                ...current,
                phone: event.target.value,
              }));
            }}
            maxLength={30}
            disabled={isSubmitting}
            placeholder="08xxxxxxxxxx"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
          />
        </label>
      </div>

      <div className="mt-5 flex justify-end gap-2 border-t border-neutral-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-bold text-neutral-600 hover:bg-neutral-100"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950 hover:bg-yellow-300 disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="size-4" />
              Simpan perubahan
            </>
          )}
        </button>
      </div>
    </form>
  );
}

// Komponen kartu alamat.
function KartuAlamat({
  alamat,
  onEdit,
  onDelete,
  onSetDefault,
  isUpdating,
}: {
  alamat: AlamatPengguna;
  onEdit: () => void;
  onDelete: () => void;
  onSetDefault: () => void;
  isUpdating: boolean;
}) {
  return (
    <article className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
            <Home className="size-4" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-extrabold text-neutral-950">
                {alamat.label}
              </h3>

              {alamat.isDefault && (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-[9px] font-bold text-green-800">
                  <Check className="size-3" />
                  Utama
                </span>
              )}
            </div>

            <p className="mt-2 text-xs font-bold text-neutral-800">
              {alamat.recipientName}
            </p>

            <p className="mt-1 text-xs text-neutral-500">
              {alamat.phone}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 border-t border-neutral-100 pt-4">
        <p className="text-xs leading-6 text-neutral-600">
          {alamat.addressLine}
        </p>

        <p className="text-xs leading-6 text-neutral-600">
          {[
            alamat.village,
            alamat.district,
            alamat.city,
            alamat.province,
            alamat.postalCode,
          ]
            .filter(Boolean)
            .join(", ")}
        </p>

        {alamat.deliveryNote && (
          <p className="mt-2 text-[11px] leading-5 text-neutral-400">
            Catatan: {alamat.deliveryNote}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-4">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 px-3 text-[11px] font-bold text-neutral-700 hover:bg-neutral-100"
        >
          <Edit3 className="size-3.5" />
          Ubah
        </button>

        {!alamat.isDefault && (
          <button
            type="button"
            onClick={onSetDefault}
            disabled={isUpdating}
            className="h-9 rounded-lg bg-yellow-100 px-3 text-[11px] font-bold text-yellow-900 hover:bg-yellow-200 disabled:opacity-50"
          >
            Jadikan utama
          </button>
        )}

        <button
          type="button"
          onClick={onDelete}
          disabled={isUpdating}
          aria-label={`Hapus alamat ${alamat.label}`}
          className="ml-auto flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </article>
  );
}

// Komponen formulir alamat.
function FormAlamatPengguna({
  initialData,
  isSubmitting,
  onSubmit,
  onCancel,
}: {
  initialData: FormAlamat;
  isSubmitting: boolean;
  onSubmit: (data: FormAlamat) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] =
    useState<FormAlamat>(initialData);

  useEffect(() => {
    setForm(initialData);
  }, [initialData]);

  function ubahField<K extends keyof FormAlamat>(
    field: K,
    value: FormAlamat[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function simpan(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    void onSubmit(form);
  }

  const fieldClass =
    "h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400 disabled:bg-neutral-100";

  return (
    <form
      onSubmit={simpan}
      className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <div>
        <h2 className="text-base font-extrabold text-neutral-950">
          Formulir alamat
        </h2>

        <p className="mt-1 text-xs text-neutral-500">
          Lengkapi informasi penerima dan alamat pengiriman.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Label alamat
          </span>

          <select
            value={form.label}
            onChange={(event) => {
              ubahField("label", event.target.value);
            }}
            disabled={isSubmitting}
            className={fieldClass}
          >
            <option value="Rumah">Rumah</option>
            <option value="Kantor">Kantor</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Nama penerima
          </span>

          <input
            value={form.recipientName}
            onChange={(event) => {
              ubahField("recipientName", event.target.value);
            }}
            required
            maxLength={120}
            disabled={isSubmitting}
            className={fieldClass}
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Nomor telepon
          </span>

          <input
            type="tel"
            value={form.phone}
            onChange={(event) => {
              ubahField("phone", event.target.value);
            }}
            required
            maxLength={30}
            disabled={isSubmitting}
            placeholder="08xxxxxxxxxx"
            className={fieldClass}
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Provinsi
          </span>

          <input
            value={form.province}
            onChange={(event) => {
              ubahField("province", event.target.value);
            }}
            required
            maxLength={100}
            disabled={isSubmitting}
            className={fieldClass}
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Kota / Kabupaten
          </span>

          <input
            value={form.city}
            onChange={(event) => {
              ubahField("city", event.target.value);
            }}
            required
            maxLength={100}
            disabled={isSubmitting}
            className={fieldClass}
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Kecamatan
          </span>

          <input
            value={form.district}
            onChange={(event) => {
              ubahField("district", event.target.value);
            }}
            maxLength={100}
            disabled={isSubmitting}
            className={fieldClass}
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Kelurahan / Desa
          </span>

          <input
            value={form.village}
            onChange={(event) => {
              ubahField("village", event.target.value);
            }}
            maxLength={100}
            disabled={isSubmitting}
            className={fieldClass}
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Kode pos
          </span>

          <input
            value={form.postalCode}
            onChange={(event) => {
              ubahField("postalCode", event.target.value);
            }}
            required
            maxLength={10}
            disabled={isSubmitting}
            className={fieldClass}
          />
        </label>

        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            Alamat lengkap
          </span>

          <textarea
            value={form.addressLine}
            onChange={(event) => {
              ubahField("addressLine", event.target.value);
            }}
            required
            maxLength={1000}
            rows={3}
            disabled={isSubmitting}
            placeholder="Nama jalan, nomor rumah, RT/RW, dan detail alamat..."
            className="w-full resize-y rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-yellow-400 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            Catatan pengiriman
          </span>

          <textarea
            value={form.deliveryNote}
            onChange={(event) => {
              ubahField("deliveryNote", event.target.value);
            }}
            maxLength={500}
            rows={2}
            disabled={isSubmitting}
            placeholder="Contoh: Rumah pagar hitam..."
            className="w-full resize-y rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-yellow-400 disabled:bg-neutral-100"
          />
        </label>
      </div>

      <label className="flex items-center gap-3 rounded-xl bg-yellow-50 p-3">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(event) => {
            ubahField("isDefault", event.target.checked);
          }}
          disabled={isSubmitting}
          className="size-4 accent-yellow-500"
        />

        <span className="text-xs font-semibold text-neutral-800">
          Jadikan alamat utama
        </span>
      </label>

      <div className="flex justify-end gap-2 border-t border-neutral-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-bold text-neutral-600 hover:bg-neutral-100"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950 hover:bg-yellow-300 disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="size-4" />
              Simpan alamat
            </>
          )}
        </button>
      </div>
    </form>
  );
}

// Halaman akun pelanggan.
export default function HalamanAkun() {
  const queryClient = useQueryClient();

  const [editProfil, setEditProfil] =
    useState(false);

  const [formAlamatTerbuka, setFormAlamatTerbuka] =
    useState(false);

  const [alamatEdit, setAlamatEdit] =
    useState<AlamatPengguna | null>(null);

  const [formProfil, setFormProfil] =
    useState<FormProfil>(PROFIL_AWAL);

  const [formAlamat, setFormAlamat] =
    useState<FormAlamat>(ALAMAT_AWAL);

  // Mengambil profil pengguna.
  const profilQuery = useQuery({
    queryKey: profilKey,

    queryFn: async () => {
      const response =
        await apiClient.get<unknown>("/users/me");

      return ambilData<ProfilPengguna>(response);
    },

    staleTime: 60_000,
    retry: 1,
  });

  // Mengambil daftar alamat pengguna.
  const alamatQuery = useQuery({
    queryKey: alamatKey,

    queryFn: async () => {
      const response =
        await apiClient.get<unknown>(
          "/users/me/addresses",
        );

      return ambilDaftarAlamat(response);
    },

    staleTime: 60_000,
    retry: 1,
  });

  const profil = profilQuery.data;

  const daftarAlamat = alamatQuery.data ?? [];

  // Mengisi form profil ketika data selesai dimuat.
  useEffect(() => {
    if (!profil) {
      return;
    }

    setFormProfil({
      name: profil.name,
      phone: profil.phone ?? "",
    });
  }, [profil]);

  // Menyimpan profil.
  const profilMutation = useMutation({
    mutationFn: (payload: FormProfil) =>
      apiClient.patch(
        "/users/me",
        {
          name: payload.name,
          ...(payload.phone.trim()
            ? { phone: payload.phone.trim() }
            : { phone: null }),
        },
      ),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: profilKey,
      });

      setEditProfil(false);

      toast.success(
        "Informasi profil berhasil diperbarui.",
      );
    },

    onError: (error) => {
      toast.error(
        pesanError(
          error,
          "Profil gagal diperbarui.",
        ),
      );
    },
  });

  // Menambahkan atau memperbarui alamat.
  const simpanAlamatMutation = useMutation({
    mutationFn: async (payload: FormAlamat) => {
      const body = buatPayloadAlamat(payload);

      if (alamatEdit) {
        return apiClient.patch(
          `/users/me/addresses/${encodeURIComponent(alamatEdit.id)}`,
          body,
        );
      }

      return apiClient.post(
        "/users/me/addresses",
        body,
      );
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: alamatKey,
      });

      setFormAlamatTerbuka(false);
      setAlamatEdit(null);
      setFormAlamat(ALAMAT_AWAL);

      toast.success(
        "Alamat berhasil disimpan.",
      );
    },

    onError: (error) => {
      toast.error(
        pesanError(
          error,
          "Alamat gagal disimpan.",
        ),
      );
    },
  });

  // Menghapus alamat.
  const hapusAlamatMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient.delete(
        `/users/me/addresses/${encodeURIComponent(id)}`,
      ),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: alamatKey,
      });

      toast.success("Alamat berhasil dihapus.");
    },

    onError: (error) => {
      toast.error(
        pesanError(
          error,
          "Alamat gagal dihapus.",
        ),
      );
    },
  });

  // Mengubah alamat utama.
  const alamatUtamaMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient.patch(
        `/users/me/addresses/${encodeURIComponent(id)}`,
        {
          isDefault: true,
        },
      ),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: alamatKey,
      });

      toast.success(
        "Alamat utama berhasil diperbarui.",
      );
    },

    onError: (error) => {
      toast.error(
        pesanError(
          error,
          "Alamat utama gagal diperbarui.",
        ),
      );
    },
  });

  // Membuka formulir alamat baru.
  function bukaAlamatBaru() {
    setAlamatEdit(null);

    setFormAlamat({
      ...ALAMAT_AWAL,
      isDefault: daftarAlamat.length === 0,
    });

    setFormAlamatTerbuka(true);
  }

  // Membuka formulir edit alamat.
  function bukaEditAlamat(
    alamat: AlamatPengguna,
  ) {
    setAlamatEdit(alamat);

    setFormAlamat({
      label: alamat.label,
      recipientName: alamat.recipientName,
      phone: alamat.phone,
      province: alamat.province,
      city: alamat.city,
      district: alamat.district ?? "",
      village: alamat.village ?? "",
      postalCode: alamat.postalCode,
      addressLine: alamat.addressLine,
      deliveryNote: alamat.deliveryNote ?? "",
      isDefault: alamat.isDefault,
    });

    setFormAlamatTerbuka(true);
  }

  // Menutup formulir alamat.
  function tutupFormAlamat() {
    setFormAlamatTerbuka(false);
    setAlamatEdit(null);
    setFormAlamat(ALAMAT_AWAL);
  }

  // Konfirmasi penghapusan.
  async function konfirmasiHapusAlamat(
    alamat: AlamatPengguna,
  ) {
    const confirmed = window.confirm(
      `Hapus alamat "${alamat.label}"?`,
    );

    if (!confirmed) {
      return;
    }

    await hapusAlamatMutation.mutateAsync(
      alamat.id,
    );
  }

  // Menampilkan error profil.
  if (profilQuery.isError) {
    return (
      <main className="min-h-screen bg-neutral-50 px-4 py-20">
        <div className="mx-auto max-w-lg rounded-2xl border border-neutral-200 bg-white p-8 text-center">
          <ShieldCheck className="mx-auto size-9 text-red-400" />

          <h1 className="mt-4 text-lg font-extrabold text-neutral-950">
            Akun tidak dapat dimuat
          </h1>

          <p className="mt-2 text-xs leading-6 text-neutral-500">
            Silakan login kembali atau periksa koneksi
            ke layanan akun.
          </p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                void profilQuery.refetch();
              }}
              className="h-10 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950"
            >
              Coba lagi
            </button>

            <Link
              href="/login?next=%2Fakun"
              className="inline-flex h-10 items-center rounded-xl border border-neutral-200 px-5 text-xs font-bold text-neutral-700"
            >
              Login
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (profilQuery.isLoading || !profil) {
    return (
      <main className="min-h-screen bg-neutral-50 px-4 py-20">
        <div className="mx-auto max-w-5xl space-y-4">
          <div className="h-9 w-48 animate-pulse rounded-lg bg-neutral-200" />

          <div className="h-52 animate-pulse rounded-2xl bg-neutral-200" />

          <div className="h-40 animate-pulse rounded-2xl bg-neutral-200" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-50">
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft className="size-4" />
            Kembali ke toko
          </Link>

          <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                CUSTOMER ACCOUNT
              </p>

              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-950">
                Akun saya
              </h1>

              <p className="mt-2 text-sm text-neutral-500">
                Halo, {profil.name}. Kelola informasi akun
                dan alamat pengirimanmu.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-[10px] font-bold text-green-800">
              <ShieldCheck className="size-3.5" />
              Akun pelanggan
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <BagianProfil
          profil={profil}
          onEdit={() => {
            setEditProfil(true);
          }}
        />

        {editProfil && (
          <FormProfilPengguna
            initialData={formProfil}
            isSubmitting={profilMutation.isPending}
            onCancel={() => {
              setEditProfil(false);
            }}
            onSubmit={async (payload) => {
              await profilMutation.mutateAsync(payload);
            }}
          />
        )}

        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-yellow-100 text-yellow-800">
                <MapPin className="size-5" />
              </div>

              <div>
                <h2 className="text-sm font-extrabold text-neutral-950">
                  Alamat pengiriman
                </h2>

                <p className="mt-1 text-[11px] text-neutral-400">
                  {daftarAlamat.length} alamat tersimpan
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={bukaAlamatBaru}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-yellow-400 px-4 text-xs font-bold text-neutral-950 transition hover:bg-yellow-300"
            >
              <Plus className="size-4" />
              Tambah alamat
            </button>
          </div>

          <div className="p-5">
            {alamatQuery.isLoading ? (
              <div className="space-y-3">
                <div className="h-32 animate-pulse rounded-xl bg-neutral-100" />
                <div className="h-32 animate-pulse rounded-xl bg-neutral-100" />
              </div>
            ) : alamatQuery.isError ? (
              <div className="rounded-xl border border-red-200 p-6 text-center">
                <p className="text-xs font-bold text-neutral-800">
                  Alamat gagal dimuat
                </p>

                <button
                  type="button"
                  onClick={() => {
                    void alamatQuery.refetch();
                  }}
                  className="mt-3 text-xs font-bold text-red-700"
                >
                  Coba lagi
                </button>
              </div>
            ) : daftarAlamat.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 px-5 py-12 text-center">
                <MapPin className="mx-auto size-9 text-neutral-300" />

                <h3 className="mt-4 text-sm font-extrabold text-neutral-900">
                  Belum ada alamat tersimpan
                </h3>

                <p className="mt-2 text-xs text-neutral-500">
                  Tambahkan alamat agar proses checkout
                  lebih mudah.
                </p>

                <button
                  type="button"
                  onClick={bukaAlamatBaru}
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-yellow-400 px-4 text-xs font-bold text-neutral-950"
                >
                  <Plus className="size-4" />
                  Tambah alamat pertama
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {daftarAlamat.map((alamat) => (
                  <KartuAlamat
                    key={alamat.id}
                    alamat={alamat}
                    isUpdating={
                      hapusAlamatMutation.isPending ||
                      alamatUtamaMutation.isPending
                    }
                    onEdit={() => {
                      bukaEditAlamat(alamat);
                    }}
                    onDelete={() => {
                      void konfirmasiHapusAlamat(alamat);
                    }}
                    onSetDefault={() => {
                      alamatUtamaMutation.mutate(alamat.id);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/pesanan"
            className="group rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-yellow-400"
          >
            <p className="text-sm font-extrabold text-neutral-950">
              Riwayat pesanan
            </p>

            <p className="mt-2 text-xs leading-6 text-neutral-500">
              Lihat transaksi dan status pesananmu.
            </p>

            <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-yellow-800">
              Lihat pesanan
              <ArrowLeft className="size-3.5 rotate-180 transition group-hover:translate-x-1" />
            </span>
          </Link>

          <Link
            href="/wishlist"
            className="group rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-yellow-400"
          >
            <p className="text-sm font-extrabold text-neutral-950">
              Wishlist
            </p>

            <p className="mt-2 text-xs leading-6 text-neutral-500">
              Lihat produk yang kamu simpan.
            </p>

            <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-yellow-800">
              Lihat wishlist
              <ArrowLeft className="size-3.5 rotate-180 transition group-hover:translate-x-1" />
            </span>
          </Link>
        </section>
      </section>

      {formAlamatTerbuka && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-neutral-950/50 p-4">
          <div className="my-auto w-full max-w-2xl">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={tutupFormAlamat}
                aria-label="Tutup formulir alamat"
                className="flex size-9 items-center justify-center rounded-xl bg-white text-neutral-600 hover:bg-neutral-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <FormAlamatPengguna
              initialData={formAlamat}
              isSubmitting={simpanAlamatMutation.isPending}
              onCancel={tutupFormAlamat}
              onSubmit={async (payload) => {
                await simpanAlamatMutation.mutateAsync(
                  payload,
                );
              }}
            />
          </div>
        </div>
      )}
    </main>
  );
}
