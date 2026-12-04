"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { KeyRound, Loader2, LogOut, Save, Shield, User } from "lucide-react";
import { toast } from "sonner";

import { useLogout } from "@/features/autentikasi/autentikasi.hooks";
import { useUbahPasswordAdmin } from "@/features/pengaturan/pengaturan.hooks";
import {
  useProfilPengguna,
  useUbahProfilPengguna,
} from "@/features/pengguna/pengguna.hooks";
import { ApiError } from "@/lib/api-client";

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-sm text-[#171717] placeholder:text-gray-400 focus:border-[#FFD400] focus:outline-none";

const labelClass = "block text-xs font-bold text-[#171717]";

export function TabAkunAdmin() {
  const router = useRouter();
  const profilQuery = useProfilPengguna();
  const ubahProfilMutation = useUbahProfilPengguna();
  const ubahPasswordMutation = useUbahPasswordAdmin();
  const logoutMutation = useLogout();

  const profil = profilQuery.data?.data;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (profil) {
      setName(profil.name);
      setPhone(profil.phone ?? "");
    }
  }, [profil]);

  async function tanganiSimpanProfil(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await ubahProfilMutation.mutateAsync({
        name: name.trim(),
        phone: phone.trim() ? phone.trim() : null,
      });
      toast.success("Profil admin berhasil diperbarui.");
    } catch (error) {
      const pesan =
        error instanceof ApiError
          ? error.message
          : "Gagal memperbarui profil admin.";
      toast.error(pesan);
    }
  }

  async function tanganiUbahPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (newPassword.length < 8) {
      toast.error("Password baru minimal 8 karakter.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password baru tidak cocok.");
      return;
    }

    try {
      await ubahPasswordMutation.mutateAsync({
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      // Toast error ditangani oleh mutation hook.
    }
  }

  async function tanganiLogout() {
    try {
      await logoutMutation.mutateAsync();
      toast.success("Berhasil keluar dari sesi admin.");
      router.replace("/masuk");
    } catch {
      toast.error("Gagal keluar dari sesi. Silakan coba lagi.");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Kartu Profil Admin */}
      <form
        onSubmit={(event) => void tanganiSimpanProfil(event)}
        className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs md:p-6"
      >
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                <User className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-black text-[#171717]">
                  Profil Administrator
                </h2>
                <p className="text-xs text-gray-500">
                  Perbarui nama dan nomor telepon akun admin aktif.
                </p>
              </div>
            </div>

            {profil && (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                <Shield className="h-3 w-3" />
                {profil.role}
              </span>
            )}
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-email" className={labelClass}>
                Email Akun
              </label>
              <input
                id="admin-email"
                type="email"
                disabled
                value={profil?.email ?? ""}
                className="mt-1.5 h-11 w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm text-gray-500"
              />
            </div>

            <div>
              <label htmlFor="admin-name" className={labelClass}>
                Nama Lengkap *
              </label>
              <input
                id="admin-name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-phone" className={labelClass}>
                Nomor Telepon
              </label>
              <input
                id="admin-phone"
                type="text"
                maxLength={32}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+62 812-3456-7890"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <button
            type="button"
            disabled={logoutMutation.isPending}
            onClick={() => void tanganiLogout()}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            Keluar Sesi
          </button>

          <button
            type="submit"
            disabled={ubahProfilMutation.isPending || profilQuery.isLoading}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#FFD400] px-4 text-xs font-bold text-[#171717] transition-colors hover:bg-[#f0c700] disabled:opacity-60"
          >
            {ubahProfilMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Simpan Profil
          </button>
        </div>
      </form>

      {/* Kartu Ganti Password */}
      <form
        onSubmit={(event) => void tanganiUbahPassword(event)}
        className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs md:p-6"
      >
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-black text-[#171717]">
                Keamanan &amp; Password
              </h2>
              <p className="text-xs text-gray-500">
                Gunakan password kuat minimal 8 karakter untuk menjaga akses
                admin.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-current-password" className={labelClass}>
                Password Saat Ini *
              </label>
              <input
                id="admin-current-password"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Masukkan password saat ini"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-new-password" className={labelClass}>
                Password Baru *
              </label>
              <input
                id="admin-new-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Minimal 8 karakter"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-confirm-password" className={labelClass}>
                Konfirmasi Password Baru *
              </label>
              <input
                id="admin-confirm-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Ulangi password baru"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-gray-100 pt-4">
          <button
            type="submit"
            disabled={ubahPasswordMutation.isPending}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#171717] px-4 text-xs font-bold text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
          >
            {ubahPasswordMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            Perbarui Password
          </button>
        </div>
      </form>
    </div>
  );
}
