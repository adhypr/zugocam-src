"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";

import { useRegistrasi } from "@/features/autentikasi/autentikasi.hooks";
import { resolveSafeNextUrl } from "@/features/keranjang/keranjang.utils";
import { terapkanPendingCartItem } from "@/features/keranjang/use-aksi-belanja";

const skemaDaftar = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama minimal 2 karakter.")
      .max(100, "Nama maksimal 100 karakter."),

    email: z
      .string()
      .trim()
      .max(191, "Email terlalu panjang.")
      .pipe(
        z.email({
          error: "Masukkan email yang valid.",
        }),
      ),

    phone: z
      .string()
      .trim()
      .max(30, "Nomor telepon terlalu panjang.")
      .refine(
        (value) => value.length === 0 || value.length >= 8,
        "Nomor telepon minimal 8 karakter.",
      ),

    password: z
      .string()
      .min(8, "Password minimal 8 karakter.")
      .max(128, "Password maksimal 128 karakter."),

    konfirmasiPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((values) => values.password === values.konfirmasiPassword, {
    message: "Konfirmasi password tidak sama.",
    path: ["konfirmasiPassword"],
  });

type DaftarFormValues = z.infer<typeof skemaDaftar>;

export function FormulirDaftar() {
  const { t } = useBahasa();

  const router = useRouter();
  const searchParams = useSearchParams();

  const registrasi = useRegistrasi();

  const nextParam = searchParams.get("next");
  const safeNextUrl = resolveSafeNextUrl(nextParam, "/");

  const [passwordTerlihat, setPasswordTerlihat] = useState(false);

  const {
    register: daftarkanField,
    handleSubmit,
    formState: { errors },
  } = useForm<DaftarFormValues>({
    resolver: zodResolver(skemaDaftar),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      konfirmasiPassword: "",
    },
  });

  async function handleDaftar(values: DaftarFormValues) {
    try {
      const phone = values.phone.trim();

      const respons = await registrasi.mutateAsync({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        ...(phone ? { phone } : {}),
      });

      toast.success(t(respons.message ?? "Registrasi ZUGOCAM berhasil!"));

      terapkanPendingCartItem();

      router.replace(safeNextUrl);
      router.refresh();
    } catch (error) {
      toast.error(
        t(
          error instanceof ApiError
            ? error.message
            : "Registrasi gagal. Silakan coba kembali.",
        ),
      );
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <span className="mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-[#FFD400] text-[#171717]">
          <UserRound size={27} />
        </span>

        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#B18E00]">
          Join ZUGOCAM
        </p>

        <h1 className="mt-3 text-4xl font-black tracking-tight text-[#171717]">
          <T>{"Buat Akun"}</T>
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#737987]">
          <T>
            {
              "Daftar dan mulai temukan perlengkapan fotografi favoritmu bersama ZUGOCAM."
            }
          </T>
        </p>
      </div>

      <form
        onSubmit={handleSubmit(handleDaftar)}
        noValidate
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-bold text-[#171717]"
          >
            <T>{"Nama Lengkap"}</T>
          </label>

          <div
            className={`flex min-h-12 items-center gap-3 rounded-xl border bg-white px-4 ${
              errors.name
                ? "border-red-500"
                : "border-[#E5E7EB] focus-within:border-[#D6AC00]"
            }`}
          >
            <UserRound size={18} className="text-[#858B96]" />

            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder={t("Nama lengkap")}
              aria-invalid={Boolean(errors.name)}
              {...daftarkanField("name")}
              className="h-11 w-full bg-transparent text-sm outline-none"
            />
          </div>

          {errors.name && (
            <p className="mt-1 text-xs text-red-600">
              <T>{errors.name.message}</T>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-bold text-[#171717]"
          >
            <T>{"Alamat Email"}</T>
          </label>

          <div
            className={`flex min-h-12 items-center gap-3 rounded-xl border bg-white px-4 ${
              errors.email
                ? "border-red-500"
                : "border-[#E5E7EB] focus-within:border-[#D6AC00]"
            }`}
          >
            <Mail size={18} className="text-[#858B96]" />

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t("nama@email.com")}
              aria-invalid={Boolean(errors.email)}
              {...daftarkanField("email")}
              className="h-11 w-full bg-transparent text-sm outline-none"
            />
          </div>

          {errors.email && (
            <p className="mt-1 text-xs text-red-600">
              <T>{errors.email.message}</T>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-2 block text-sm font-bold text-[#171717]"
          >
            <T>{"Nomor Telepon"}</T>
            <T> </T>
            <span className="ml-1 font-normal text-[#858B96]">
              <T>{"(Opsional)"}</T>
            </span>
          </label>

          <div
            className={`flex min-h-12 items-center gap-3 rounded-xl border bg-white px-4 ${
              errors.phone
                ? "border-red-500"
                : "border-[#E5E7EB] focus-within:border-[#D6AC00]"
            }`}
          >
            <Phone size={18} className="text-[#858B96]" />

            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="08xxxxxxxxxx"
              aria-invalid={Boolean(errors.phone)}
              {...daftarkanField("phone")}
              className="h-11 w-full bg-transparent text-sm outline-none"
            />
          </div>

          {errors.phone && (
            <p className="mt-1 text-xs text-red-600">
              <T>{errors.phone.message}</T>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-bold text-[#171717]"
          >
            Password
          </label>

          <div
            className={`flex min-h-12 items-center gap-3 rounded-xl border bg-white px-4 ${
              errors.password
                ? "border-red-500"
                : "border-[#E5E7EB] focus-within:border-[#D6AC00]"
            }`}
          >
            <LockKeyhole size={18} className="text-[#858B96]" />

            <input
              id="password"
              type={passwordTerlihat ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("Minimal 8 karakter")}
              aria-invalid={Boolean(errors.password)}
              {...daftarkanField("password")}
              className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"
            />

            <button
              type="button"
              onClick={() => setPasswordTerlihat((value) => !value)}
              aria-label={t(
                passwordTerlihat
                  ? "Sembunyikan password"
                  : "Tampilkan password",
              )}
              className="text-[#858B96]"
            >
              {passwordTerlihat ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.password && (
            <p className="mt-1 text-xs text-red-600">
              <T>{errors.password.message}</T>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="konfirmasiPassword"
            className="mb-2 block text-sm font-bold text-[#171717]"
          >
            <T>{"Konfirmasi Password"}</T>
          </label>

          <div
            className={`flex min-h-12 items-center gap-3 rounded-xl border bg-white px-4 ${
              errors.konfirmasiPassword
                ? "border-red-500"
                : "border-[#E5E7EB] focus-within:border-[#D6AC00]"
            }`}
          >
            <LockKeyhole size={18} className="text-[#858B96]" />

            <input
              id="konfirmasiPassword"
              type={passwordTerlihat ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("Ulangi password")}
              aria-invalid={Boolean(errors.konfirmasiPassword)}
              {...daftarkanField("konfirmasiPassword")}
              className="h-11 w-full bg-transparent text-sm outline-none"
            />
          </div>

          {errors.konfirmasiPassword && (
            <p className="mt-1 text-xs text-red-600">
              <T>{errors.konfirmasiPassword.message}</T>
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={registrasi.isPending}
          className="mt-3 w-full rounded-xl"
        >
          {registrasi.isPending ? (
            "Sedang membuat akun..."
          ) : (
            <>
              <T>{"Buat Akun ZUGOCAM"}</T>
              <ArrowRight size={19} />
            </>
          )}
        </Button>
      </form>

      <div className="my-7 border-t border-[#E5E7EB]" />

      <p className="text-center text-sm text-[#737987]">
        <T>{"Sudah memiliki akun?"}</T>
        <T> </T>
        <Link
          href={
            nextParam
              ? `/masuk?next=${encodeURIComponent(safeNextUrl)}`
              : "/masuk"
          }
          className="font-bold text-[#171717] underline decoration-[#FFD400] decoration-2 underline-offset-4 hover:text-[#A48600]"
        >
          <T>{"Masuk Sekarang"}</T>
        </Link>
      </p>

      <p className="mt-6 text-center text-xs leading-6 text-[#858B96]">
        <T>
          {
            "Dengan mendaftar, kamu menyetujui ketentuan penggunaan dan kebijakan privasi ZUGOCAM."
          }
        </T>
      </p>
    </div>
  );
}
