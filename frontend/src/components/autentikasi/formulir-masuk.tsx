"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

import { toast } from "sonner";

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
    <div className="w-full max-w-md">
      <div className="mb-8">
        <span className="mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-[#FFD400] text-[#171717]">
          <LockKeyhole size={27} />
        </span>

        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#B18E00]">
          Welcome Back
        </p>

        <h1 className="mt-3 text-4xl font-black tracking-tight text-[#171717]">
          <T>{"Selamat Datang"}</T>
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#737987]">
          <T>
            {
              "Masuk ke akun ZUGOCAM untuk menikmati pengalaman berbelanja kamera yang lebih mudah."
            }
          </T>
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
            className="mb-2 block text-sm font-bold text-[#171717]"
          >
            <T>{"Alamat Email"}</T>
          </label>

          <div
            className={`flex min-h-13 items-center gap-3 rounded-xl border bg-white px-4 transition-colors ${
              errors.email
                ? "border-red-500"
                : "border-[#E5E7EB] focus-within:border-[#D6AC00]"
            }`}
          >
            <Mail size={19} className="text-[#858B96]" />

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t("nama@email.com")}
              aria-invalid={Boolean(errors.email)}
              {...daftarkanField("email")}
              className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-[#A0A5AF]"
            />
          </div>

          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600">
              <T>{errors.email.message}</T>
            </p>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-bold text-[#171717]"
            >
              Password
            </label>
          </div>

          <div
            className={`flex min-h-13 items-center gap-3 rounded-xl border bg-white px-4 transition-colors ${
              errors.password
                ? "border-red-500"
                : "border-[#E5E7EB] focus-within:border-[#D6AC00]"
            }`}
          >
            <LockKeyhole size={19} className="text-[#858B96]" />

            <input
              id="password"
              type={passwordTerlihat ? "text" : "password"}
              autoComplete="current-password"
              placeholder={t("Masukkan password")}
              aria-invalid={Boolean(errors.password)}
              {...daftarkanField("password")}
              className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#A0A5AF]"
            />

            <button
              type="button"
              onClick={() => setPasswordTerlihat((value) => !value)}
              aria-label={t(
                passwordTerlihat
                  ? "Sembunyikan password"
                  : "Tampilkan password",
              )}
              className="text-[#858B96] transition-colors hover:text-[#171717]"
            >
              {passwordTerlihat ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {errors.password && (
            <p className="mt-1.5 text-xs text-red-600">
              <T>{errors.password.message}</T>
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={login.isPending}
          className="w-full rounded-xl"
        >
          {login.isPending ? (
            "Sedang masuk..."
          ) : (
            <>
              <T>{"Masuk ke Akun"}</T>
              <ArrowRight size={19} />
            </>
          )}
        </Button>
      </form>

      <div className="my-7 border-t border-[#E5E7EB]" />

      <p className="text-center text-sm text-[#737987]">
        <T>{"Belum memiliki akun?"}</T>
        <T> </T>
        <Link
          href={
            nextParam
              ? `/daftar?next=${encodeURIComponent(safeNextUrl)}`
              : "/daftar"
          }
          className="font-bold text-[#171717] underline decoration-[#FFD400] decoration-2 underline-offset-4 hover:text-[#A48600]"
        >
          <T>{"Daftar Sekarang"}</T>
        </Link>
      </p>

      <p className="mt-6 text-center text-xs leading-6 text-[#858B96]">
        <T>
          {
            "Dengan masuk, kamu menyetujui ketentuan penggunaan dan kebijakan privasi ZUGOCAM."
          }
        </T>
      </p>
    </div>
  );
}
