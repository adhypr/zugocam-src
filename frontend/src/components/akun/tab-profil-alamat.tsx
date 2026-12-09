"use client";
import { getIntlLocale } from "@/i18n/language.store";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState, type FormEvent } from "react";
import { Check, Edit3, MapPin, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import {
  useBuatAlamatPengguna,
  useHapusAlamatPengguna,
  useUbahAlamatPengguna,
  useUbahProfilPengguna,
} from "@/features/pengguna/pengguna.hooks";
import type {
  AlamatPengguna,
  ProfilPengguna,
} from "@/features/pengguna/pengguna.types";

function formatTanggalPanjang(iso: string): string {
  const tgl = new Date(iso);
  if (Number.isNaN(tgl.getTime())) return "-";
  return new Intl.DateTimeFormat(getIntlLocale(), { dateStyle: "long" }).format(
    tgl,
  );
}

interface TabProfilSayaProps {
  readonly profil: ProfilPengguna;
}

export function TabProfilSaya({ profil }: TabProfilSayaProps) {
  const { t } = useBahasa();

  const ubahProfilMutation = useUbahProfilPengguna();
  const [sedangEdit, setSedangEdit] = useState(false);
  const [nama, setNama] = useState(profil.name);
  const [telepon, setTelepon] = useState(profil.phone ?? "");

  async function handleSimpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (nama.trim().length < 2) {
      toast.error(t("Nama lengkap minimal 2 karakter."));
      return;
    }

    try {
      await ubahProfilMutation.mutateAsync({
        name: nama.trim(),
        phone: telepon.trim() || null,
      });
      setSedangEdit(false);
      toast.success(t("Informasi profil berhasil diperbarui."));
    } catch (error) {
      toast.error(
        t(error instanceof Error ? error.message : "Gagal memperbarui profil."),
      );
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-1.5 bg-[#FFD400]" />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            <T>{"Profil Saya"}</T>
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          <T>
            {
              "Kelola data diri dan nomor kontak yang digunakan saat berbelanja di ZUGOCAM."
            }
          </T>
        </p>
      </div>

      <div className="rounded-none border border-[#D4D4D4] bg-white p-5">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3.5">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#171717]">
            <T>{"Informasi Pelanggan"}</T>
          </h2>
          {!sedangEdit && (
            <button
              type="button"
              onClick={() => {
                setNama(profil.name);
                setTelepon(profil.phone ?? "");
                setSedangEdit(true);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] transition hover:bg-[#171717] hover:text-white"
            >
              <Edit3 className="size-3.5" />
              <span>
                <T>{"Ubah Profil"}</T>
              </span>
            </button>
          )}
        </div>

        {sedangEdit ? (
          <form
            onSubmit={(event) => void handleSimpan(event)}
            className="mt-4 space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profil-nama"
                  className="mb-1 block text-[11px] font-bold text-[#525252]"
                >
                  <T>{"Nama Lengkap "}</T>
                  <span className="text-red-500">*</span>
                </label>
                <input
                  id="profil-nama"
                  type="text"
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                  className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profil-telepon"
                  className="mb-1 block text-[11px] font-bold text-[#525252]"
                >
                  <T>{"Nomor Telepon"}</T>
                </label>
                <input
                  id="profil-telepon"
                  type="tel"
                  value={telepon}
                  onChange={(event) => setTelepon(event.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="submit"
                disabled={ubahProfilMutation.isPending}
                className="inline-flex h-10 items-center gap-1.5 rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00] disabled:opacity-50"
              >
                <Save className="size-3.5" />
                <span>
                  <T>
                    {ubahProfilMutation.isPending
                      ? "Menyimpan..."
                      : "Simpan Perubahan"}
                  </T>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSedangEdit(false)}
                className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-white px-4 text-xs font-bold uppercase text-[#525252] hover:border-[#171717] hover:text-[#171717]"
              >
                <X className="size-3.5" />
                <span>
                  <T>{"Batal"}</T>
                </span>
              </button>
            </div>
          </form>
        ) : (
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="border border-[#E5E7EB] bg-[#FAFAFA] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-[#737373]">
                <T>{"Nama Lengkap"}</T>
              </dt>
              <dd className="mt-1 text-sm font-black text-[#171717]">
                {profil.name}
              </dd>
            </div>

            <div className="border border-[#E5E7EB] bg-[#FAFAFA] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-[#737373]">
                <T>{"Email Akun"}</T>
              </dt>
              <dd className="mt-1 text-sm font-black text-[#171717]">
                {profil.email}
              </dd>
            </div>

            <div className="border border-[#E5E7EB] bg-[#FAFAFA] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-[#737373]">
                <T>{"Nomor Telepon"}</T>
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#171717]">
                <T>{profil.phone?.trim() || "Belum ditambahkan"}</T>
              </dd>
            </div>

            <div className="border border-[#E5E7EB] bg-[#FAFAFA] p-3.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-[#737373]">
                <T>{"Bergabung Sejak"}</T>
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#171717]">
                {formatTanggalPanjang(profil.createdAt)}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}

interface FormAlamatState {
  label: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  addressLine: string;
  deliveryNote: string;
  isDefault: boolean;
}

const FORM_ALAMAT_KOSONG: FormAlamatState = {
  label: "Rumah",
  recipientName: "",
  phone: "",
  province: "",
  city: "",
  district: "",
  postalCode: "",
  addressLine: "",
  deliveryNote: "",
  isDefault: false,
};

interface TabAlamatSayaProps {
  readonly daftarAlamat: AlamatPengguna[];
}

export function TabAlamatSaya({ daftarAlamat }: TabAlamatSayaProps) {
  const { t } = useBahasa();

  const buatMutation = useBuatAlamatPengguna();
  const ubahMutation = useUbahAlamatPengguna();
  const hapusMutation = useHapusAlamatPengguna();

  const [bukaForm, setBukaForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormAlamatState>(FORM_ALAMAT_KOSONG);

  function mulaiTambah() {
    setEditId(null);
    setForm({
      ...FORM_ALAMAT_KOSONG,
      isDefault: daftarAlamat.length === 0,
    });
    setBukaForm(true);
  }

  function mulaiEdit(item: AlamatPengguna) {
    setEditId(item.id);
    setForm({
      label: item.label,
      recipientName: item.recipientName,
      phone: item.phone,
      province: item.province,
      city: item.city,
      district: item.district ?? "",
      postalCode: item.postalCode,
      addressLine: item.addressLine,
      deliveryNote: item.deliveryNote ?? "",
      isDefault: item.isDefault,
    });
    setBukaForm(true);
  }

  async function handleSubmitAlamat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      form.label.trim().length < 2 ||
      form.recipientName.trim().length < 2 ||
      form.phone.trim().length < 8 ||
      form.province.trim().length < 2 ||
      form.city.trim().length < 2 ||
      form.postalCode.trim().length < 3 ||
      form.addressLine.trim().length < 5
    ) {
      toast.error(
        t("Lengkapi seluruh field alamat wajib (nomor HP min. 8 digit)."),
      );
      return;
    }

    const payload = {
      label: form.label.trim(),
      recipientName: form.recipientName.trim(),
      phone: form.phone.trim(),
      province: form.province.trim(),
      city: form.city.trim(),
      district: form.district.trim() || null,
      postalCode: form.postalCode.trim(),
      addressLine: form.addressLine.trim(),
      deliveryNote: form.deliveryNote.trim() || null,
      isDefault: form.isDefault,
    };

    try {
      if (editId) {
        await ubahMutation.mutateAsync({ addressId: editId, payload });
        toast.success(t("Alamat berhasil diperbarui."));
      } else {
        await buatMutation.mutateAsync(payload);
        toast.success(t("Alamat baru berhasil disimpan."));
      }
      setBukaForm(false);
      setEditId(null);
    } catch (error) {
      toast.error(
        t(error instanceof Error ? error.message : "Gagal menyimpan alamat."),
      );
    }
  }

  async function handleJadikanUtama(addressId: string) {
    try {
      await ubahMutation.mutateAsync({
        addressId,
        payload: { isDefault: true },
      });
      toast.success(t("Alamat utama diperbarui."));
    } catch (error) {
      toast.error(
        t(
          error instanceof Error
            ? error.message
            : "Gagal mengubah alamat utama.",
        ),
      );
    }
  }

  async function handleHapus(addressId: string) {
    try {
      await hapusMutation.mutateAsync(addressId);
      toast("Alamat dihapus.");
    } catch (error) {
      toast.error(
        t(error instanceof Error ? error.message : "Gagal menghapus alamat."),
      );
    }
  }

  const sedangProses =
    buatMutation.isPending || ubahMutation.isPending || hapusMutation.isPending;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-1.5 bg-[#FFD400]" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
              <T>{"Alamat Saya"}</T>
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#525252] sm:text-sm">
            <T>
              {"Simpan alamat pengiriman agar proses checkout lebih cepat."}
            </T>
          </p>
        </div>

        {!bukaForm && (
          <button
            type="button"
            onClick={mulaiTambah}
            className="inline-flex h-10 items-center gap-1.5 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
          >
            <Plus className="size-4" />
            <span>
              <T>{"Tambah Alamat"}</T>
            </span>
          </button>
        )}
      </div>

      {bukaForm && (
        <form
          onSubmit={(event) => void handleSubmitAlamat(event)}
          className="space-y-4 rounded-none border border-[#171717] bg-white p-5"
        >
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-[#171717]">
              <T>{editId ? "Ubah Alamat Pengiriman" : "Tambah Alamat Baru"}</T>
            </h2>
            <button
              type="button"
              onClick={() => setBukaForm(false)}
              className="text-[#525252] hover:text-[#171717]"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                <T>{"Label Alamat *"}</T>
              </label>
              <input
                type="text"
                value={form.label}
                onChange={(event) =>
                  setForm({ ...form, label: event.target.value })
                }
                placeholder={t("Rumah / Studio / Kantor")}
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                <T>{"Nama Penerima *"}</T>
              </label>
              <input
                type="text"
                value={form.recipientName}
                onChange={(event) =>
                  setForm({ ...form, recipientName: event.target.value })
                }
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                <T>{"Nomor HP *"}</T>
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(event) =>
                  setForm({ ...form, phone: event.target.value })
                }
                placeholder="0812xxxxxxxx"
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs focus:border-[#171717] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                <T>{"Provinsi *"}</T>
              </label>
              <input
                type="text"
                value={form.province}
                onChange={(event) =>
                  setForm({ ...form, province: event.target.value })
                }
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                <T>{"Kota / Kabupaten *"}</T>
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(event) =>
                  setForm({ ...form, city: event.target.value })
                }
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                <T>{"Kecamatan"}</T>
              </label>
              <input
                type="text"
                value={form.district}
                onChange={(event) =>
                  setForm({ ...form, district: event.target.value })
                }
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#525252]">
                <T>{"Kode Pos *"}</T>
              </label>
              <input
                type="text"
                value={form.postalCode}
                onChange={(event) =>
                  setForm({ ...form, postalCode: event.target.value })
                }
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs focus:border-[#171717] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[#525252]">
              <T>{"Alamat Lengkap *"}</T>
            </label>
            <textarea
              rows={2}
              value={form.addressLine}
              onChange={(event) =>
                setForm({ ...form, addressLine: event.target.value })
              }
              placeholder={t("Nama jalan, nomor rumah, RT/RW, patokan...")}
              className="w-full rounded-none border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#171717] focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#171717]">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(event) =>
                setForm({ ...form, isDefault: event.target.checked })
              }
              className="size-4 accent-[#171717]"
            />
            <span>
              <T>{"Jadikan sebagai alamat utama"}</T>
            </span>
          </label>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="submit"
              disabled={sedangProses}
              className="inline-flex h-10 items-center gap-1.5 rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] hover:bg-[#E5BE00] disabled:opacity-50"
            >
              <Save className="size-3.5" />
              <span>
                <T>{sedangProses ? "Menyimpan..." : "Simpan Alamat"}</T>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setBukaForm(false)}
              className="inline-flex h-10 items-center rounded-none border border-[#D4D4D4] bg-white px-4 text-xs font-bold uppercase text-[#525252]"
            >
              <T>{"Batal"}</T>
            </button>
          </div>
        </form>
      )}

      {daftarAlamat.length === 0 && !bukaForm ? (
        <div className="rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-12 text-center">
          <MapPin className="mx-auto size-10 text-[#9CA3AF]" />
          <p className="mt-3 text-sm font-black uppercase text-[#171717]">
            <T>{"Belum Ada Alamat Tersimpan"}</T>
          </p>
          <p className="mt-1 text-xs text-[#737373]">
            <T>
              {
                "Tambahkan alamat pengiriman pertama agar proses checkout lebih cepat."
              }
            </T>
          </p>
          <button
            type="button"
            onClick={mulaiTambah}
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] hover:bg-[#E5BE00]"
          >
            <Plus className="size-4" />
            <span>
              <T>{"Tambah Alamat Pertama"}</T>
            </span>
          </button>
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {daftarAlamat.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col justify-between rounded-none border p-4 ${
                item.isDefault
                  ? "border-[#171717] bg-[#FFFDF2]"
                  : "border-[#D4D4D4] bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase text-[#171717]">
                      <T>{item.label}</T>
                    </span>
                    {item.isDefault && (
                      <span className="bg-[#FFD400] px-2 py-0.5 text-[10px] font-black uppercase text-[#171717]">
                        <T>{"Utama"}</T>
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-2 text-xs font-bold text-[#171717]">
                  {item.recipientName} &nbsp;|&nbsp; {item.phone}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                  {item.addressLine}
                  <T>{item.district ? `, Kec. ${item.district}` : ""}</T>,{" "}
                  {item.city},<T> </T>
                  {item.province} {item.postalCode}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-3">
                <button
                  type="button"
                  onClick={() => mulaiEdit(item)}
                  className="inline-flex h-8 items-center gap-1 rounded-none border border-[#D4D4D4] bg-white px-2.5 text-[11px] font-bold text-[#171717] hover:border-[#171717]"
                >
                  <Edit3 className="size-3" />
                  <span>
                    <T>{"Ubah"}</T>
                  </span>
                </button>

                {!item.isDefault && (
                  <button
                    type="button"
                    disabled={sedangProses}
                    onClick={() => void handleJadikanUtama(item.id)}
                    className="inline-flex h-8 items-center gap-1 rounded-none border border-[#D4D4D4] bg-white px-2.5 text-[11px] font-bold text-[#171717] hover:border-[#171717]"
                  >
                    <Check className="size-3" />
                    <span>
                      <T>{"Jadikan Utama"}</T>
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={sedangProses}
                  onClick={() => void handleHapus(item.id)}
                  className="ml-auto inline-flex h-8 items-center gap-1 rounded-none border border-transparent px-2 text-[11px] font-bold text-[#737373] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="size-3" />
                  <span>
                    <T>{"Hapus"}</T>
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
