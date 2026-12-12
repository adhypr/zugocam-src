"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from "lucide-react";

import { toast } from "sonner";

import { BantuanAutentikasi } from "./bantuan-autentikasi";
import { KekuatanPassword } from "./kekuatan-password";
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

    persetujuan: z
      .boolean()
      .refine(
        (value) => value,
        "Setujui syarat dan kebijakan untuk melanjutkan.",
      ),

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
  const [konfirmasiTerlihat, setKonfirmasiTerlihat] = useState(false);

  const {
    register: daftarkanField,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<DaftarFormValues>({
    resolver: zodResolver(skemaDaftar),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      konfirmasiPassword: "",
      persetujuan: false,
    },
  });

  const password = useWatch({ control, name: "password" });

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
    <div className="w-full max-w-[600px] font-sans">
      <div className="mb-4">
        <h1 className="text-2xl font-bold uppercase leading-tight tracking-tight xl:text-[2rem]">
          <T>BUAT AKUN ZUGOCAM</T>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#626262] lg:text-base">
          <T>
            Daftarkan diri Anda dan nikmati pengalaman berbelanja kamera serta
            perlengkapan fotografi dengan lebih mudah.
          </T>
        </p>
      </div>

      <form
        onSubmit={handleSubmit(handleDaftar)}
        noValidate
        className="space-y-3"
      >
        <div>
          <label
            htmlFor="name"
            className="mb-1 block text-sm font-semibold text-[#171717]"
          >
            <T>{"Nama Lengkap"}</T>
          </label>

          <div
            className={`flex min-h-11 items-center sm:min-h-10 gap-3 rounded-none border bg-white px-4 ${
              errors.name
                ? "border-red-500"
                : "border-[#737373] focus-within:border-[#171717] focus-within:ring-2 focus-within:ring-[#FFD400]"
            }`}
          >
            <UserRound size={18} className="text-[#626262]" />

            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder={t("Nama lengkap")}
              aria-invalid={Boolean(errors.name)}
              {...daftarkanField("name")}
              className="h-10 sm:h-9 w-full bg-transparent text-sm outline-none"
            />
          </div>

          {errors.name && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              <T>{errors.name.message}</T>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-semibold text-[#171717]"
          >
            <T>{"Alamat Email"}</T>
          </label>

          <div
            className={`flex min-h-11 items-center sm:min-h-10 gap-3 rounded-none border bg-white px-4 ${
              errors.email
                ? "border-red-500"
                : "border-[#737373] focus-within:border-[#171717] focus-within:ring-2 focus-within:ring-[#FFD400]"
            }`}
          >
            <Mail size={18} className="text-[#626262]" />

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t("nama@email.com")}
              aria-invalid={Boolean(errors.email)}
              {...daftarkanField("email")}
              className="h-10 sm:h-9 w-full bg-transparent text-sm outline-none"
            />
          </div>

          {errors.email && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              <T>{errors.email.message}</T>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-1 block text-sm font-semibold text-[#171717]"
          >
            <T>{"Nomor Telepon"}</T>
            <T> </T>
            <span className="ml-1 font-normal text-[#626262]">
              <T>{"(Opsional)"}</T>
            </span>
          </label>

          <div
            className={`flex min-h-11 items-center sm:min-h-10 gap-3 rounded-none border bg-white px-4 ${
              errors.phone
                ? "border-red-500"
                : "border-[#737373] focus-within:border-[#171717] focus-within:ring-2 focus-within:ring-[#FFD400]"
            }`}
          >
            <Phone size={18} className="text-[#626262]" />

            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="08xxxxxxxxxx"
              aria-invalid={Boolean(errors.phone)}
              {...daftarkanField("phone")}
              className="h-10 sm:h-9 w-full bg-transparent text-sm outline-none"
            />
          </div>

          {errors.phone && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              <T>{errors.phone.message}</T>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-semibold text-[#171717]"
          >
            Password
          </label>

          <div
            className={`flex min-h-11 items-center sm:min-h-10 gap-3 rounded-none border bg-white px-4 ${
              errors.password
                ? "border-red-500"
                : "border-[#737373] focus-within:border-[#171717] focus-within:ring-2 focus-within:ring-[#FFD400]"
            }`}
          >
            <LockKeyhole size={18} className="text-[#626262]" />

            <input
              id="password"
              type={passwordTerlihat ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("Minimal 8 karakter")}
              aria-invalid={Boolean(errors.password)}
              {...daftarkanField("password")}
              className="h-10 sm:h-9 min-w-0 flex-1 bg-transparent text-sm outline-none"
            />

            <button
              type="button"
              onClick={() => setPasswordTerlihat((value) => !value)}
              aria-label={t(
                passwordTerlihat
                  ? "Sembunyikan password"
                  : "Tampilkan password",
              )}
              className="text-[#626262]"
            >
              {passwordTerlihat ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.password && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              <T>{errors.password.message}</T>
            </p>
          )}
        </div>

        <KekuatanPassword password={password} />

        <div>
          <label
            htmlFor="konfirmasiPassword"
            className="mb-1 block text-sm font-semibold text-[#171717]"
          >
            <T>{"Konfirmasi Password"}</T>
          </label>

          <div
            className={`flex min-h-11 items-center sm:min-h-10 gap-3 rounded-none border bg-white px-4 ${
              errors.konfirmasiPassword
                ? "border-red-500"
                : "border-[#737373] focus-within:border-[#171717] focus-within:ring-2 focus-within:ring-[#FFD400]"
            }`}
          >
            <LockKeyhole size={18} className="text-[#626262]" />

            <input
              id="konfirmasiPassword"
              type={konfirmasiTerlihat ? "text" : "password"}
              autoComplete="new-password"
              placeholder={t("Ulangi password")}
              aria-invalid={Boolean(errors.konfirmasiPassword)}
              {...daftarkanField("konfirmasiPassword")}
              className="h-10 sm:h-9 w-full bg-transparent text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => setKonfirmasiTerlihat((v) => !v)}
              aria-label={t(
                konfirmasiTerlihat
                  ? "Sembunyikan konfirmasi password"
                  : "Tampilkan konfirmasi password",
              )}
              className="text-[#626262]"
            >
              {konfirmasiTerlihat ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.konfirmasiPassword && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              <T>{errors.konfirmasiPassword.message}</T>
            </p>
          )}
        </div>

        <div>
          <label className="flex items-start gap-3 text-xs leading-relaxed">
            <input
              type="checkbox"
              {...daftarkanField("persetujuan")}
              aria-invalid={Boolean(errors.persetujuan)}
              className="mt-0.5 size-5 shrink-0 accent-[#171717]"
            />
            <span>
              <T>Saya telah membaca dan menyetujui</T>{" "}
              <Link
                href="/kebijakan?tab=syarat-ketentuan"
                className="font-bold underline"
              >
                <T>Syarat &amp; Ketentuan</T>
              </Link>{" "}
              <T>serta</T>{" "}
              <Link
                href="/kebijakan?tab=privasi"
                className="font-bold underline"
              >
                <T>Kebijakan Privasi</T>
              </Link>{" "}
              ZUGOCAM.
            </span>
          </label>
          {errors.persetujuan && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              <T>{errors.persetujuan.message}</T>
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={registrasi.isPending}
          className="mt-3 w-full rounded-none font-bold uppercase"
        >
          {registrasi.isPending ? (
            "Sedang membuat akun..."
          ) : (
            <>
              <T>{"Daftar Sekarang"}</T>
            </>
          )}
        </Button>
      </form>

      <div className="my-5 border-t border-[#D4D4D4]" />

      <p className="text-center text-sm text-[#737987]">
        <T>{"Sudah memiliki akun?"}</T>
        <T> </T>
        <Link
          href={
            nextParam
              ? `/masuk?next=${encodeURIComponent(safeNextUrl)}`
              : "/masuk"
          }
          className="ml-2 inline-block bg-[#FFD400] px-3 py-2 text-xs font-bold uppercase text-[#171717] hover:bg-[#E9BD00]"
        >
          <T>{"Masuk Sekarang"}</T>
        </Link>
      </p>

      <BantuanAutentikasi daftar />
    </div>
  );
}
