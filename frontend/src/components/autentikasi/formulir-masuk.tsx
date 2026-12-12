"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

import { toast } from "sonner";

import { BantuanAutentikasi, PerlindunganAkun } from "./bantuan-autentikasi";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";

import { useLogin } from "@/features/autentikasi/autentikasi.hooks";
import { resolveSafeNextUrl } from "@/features/keranjang/keranjang.utils";
import { terapkanPendingCartItem } from "@/features/keranjang/use-aksi-belanja";

const skemaMasuk = z.object({
  email: z
    .string()
    .trim()
    .email("Masukkan email yang valid.")
    .max(191, "Email terlalu panjang."),

  password: z
    .string()
    .min(1, "Password wajib diisi.")
    .max(128, "Password terlalu panjang."),
});

type MasukFormValues = z.infer<typeof skemaMasuk>;

export function FormulirMasuk() {
  const { t } = useBahasa();

  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useLogin();

  const nextParam = searchParams.get("next");
  const safeNextUrl = resolveSafeNextUrl(nextParam, "/");

  const [passwordTerlihat, setPasswordTerlihat] = useState(false);

  const {
    register: daftarkanField,
    handleSubmit,
    formState: { errors },
  } = useForm<MasukFormValues>({
    resolver: zodResolver(skemaMasuk),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function handleMasuk(values: MasukFormValues) {
    try {
      const respons = await login.mutateAsync({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      toast.success(t(respons.message ?? "Selamat datang di ZUGOCAM!"));

      terapkanPendingCartItem();

      router.replace(safeNextUrl);
      router.refresh();
    } catch (error) {
      toast.error(
        t(
          error instanceof ApiError
            ? error.message
            : "Gagal masuk. Periksa koneksi dan coba kembali.",
        ),
      );
    }
  }

  return (
    <div className="w-full max-w-[600px] font-sans">
      <div className="mb-6">
        <h1 className="text-2xl font-bold uppercase leading-tight tracking-tight xl:text-[2rem]">
          <T>MASUK KE AKUN ANDA</T>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#626262] lg:text-base">
          <T>Silakan masukkan informasi akun untuk melanjutkan.</T>
        </p>
      </div>

      <form
        onSubmit={handleSubmit(handleMasuk)}
        noValidate
        className="space-y-5"
      >
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-[#171717]"
          >
            <T>{"Alamat Email"}</T>
          </label>

          <div
            className={`flex min-h-13 items-center gap-3 rounded-none border bg-white px-4 transition-colors ${
              errors.email
                ? "border-red-500"
                : "border-[#737373] focus-within:border-[#171717] focus-within:ring-2 focus-within:ring-[#FFD400]"
            }`}
          >
            <Mail size={19} className="text-[#626262]" />

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t("nama@email.com")}
              aria-invalid={Boolean(errors.email)}
              {...daftarkanField("email")}
              className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-[#737373]"
            />
          </div>

          {errors.email && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              <T>{errors.email.message}</T>
            </p>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-semibold text-[#171717]"
            >
              Password
            </label>
          </div>

          <div
            className={`flex min-h-13 items-center gap-3 rounded-none border bg-white px-4 transition-colors ${
              errors.password
                ? "border-red-500"
                : "border-[#737373] focus-within:border-[#171717] focus-within:ring-2 focus-within:ring-[#FFD400]"
            }`}
          >
            <LockKeyhole size={19} className="text-[#626262]" />

            <input
              id="password"
              type={passwordTerlihat ? "text" : "password"}
              autoComplete="current-password"
              placeholder={t("Masukkan password")}
              aria-invalid={Boolean(errors.password)}
              {...daftarkanField("password")}
              className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#737373]"
            />

            <button
              type="button"
              onClick={() => setPasswordTerlihat((value) => !value)}
              aria-label={t(
                passwordTerlihat
                  ? "Sembunyikan password"
                  : "Tampilkan password",
              )}
              className="text-[#626262] transition-colors hover:text-[#171717]"
            >
              {passwordTerlihat ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {errors.password && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              <T>{errors.password.message}</T>
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={login.isPending}
          className="w-full rounded-none font-bold uppercase"
        >
          {login.isPending ? (
            "Sedang masuk..."
          ) : (
            <>
              <T>{"Masuk"}</T>
            </>
          )}
        </Button>
      </form>

      <PerlindunganAkun />

      <p className="text-center text-sm text-[#737987]">
        <T>{"Belum memiliki akun?"}</T>
        <T> </T>
        <Link
          href={
            nextParam
              ? `/daftar?next=${encodeURIComponent(safeNextUrl)}`
              : "/daftar"
          }
          className="ml-2 inline-block bg-[#FFD400] px-3 py-2 text-xs font-bold uppercase text-[#171717] hover:bg-[#E9BD00]"
        >
          <T>{"Daftar Sekarang"}</T>
        </Link>
      </p>

      <p className="mt-4 text-center text-xs leading-relaxed text-[#626262]">
        <T>Dengan melanjutkan, Anda menyetujui</T>{" "}
        <Link
          href="/kebijakan?tab=syarat-ketentuan"
          className="font-bold underline"
        >
          <T>Syarat &amp; Ketentuan</T>
        </Link>{" "}
        <T>dan</T>{" "}
        <Link href="/kebijakan?tab=privasi" className="font-bold underline">
          <T>Kebijakan Privasi</T>
        </Link>{" "}
        ZUGOCAM.
      </p>
      <BantuanAutentikasi />
    </div>
  );
}
