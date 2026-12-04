"use client";

import { useState } from "react";
import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

const skemaGantiPassword = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Password saat ini wajib diisi."),

    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .max(128, "Password baru maksimal 128 karakter."),

    confirmPassword: z
      .string()
      .min(1, "Konfirmasi password wajib diisi."),
  })
  .refine(
    (values) =>
      values.newPassword === values.confirmPassword,
    {
      message: "Konfirmasi password tidak sama.",
      path: ["confirmPassword"],
    },
  )
  .refine(
    (values) =>
      values.currentPassword !== values.newPassword,
    {
      message: "Password baru harus berbeda dari password lama.",
      path: ["newPassword"],
    },
  );

type GantiPasswordFormValues = z.infer<
  typeof skemaGantiPassword
>;

interface FormulirGantiPasswordProps {
  readonly onSubmit: (input: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<void>;

  readonly sedangMemproses?: boolean;
}

export function FormulirGantiPassword({
  onSubmit,
  sedangMemproses = false,
}: FormulirGantiPasswordProps) {
  const [passwordTerlihat, setPasswordTerlihat] =
    useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GantiPasswordFormValues>({
    resolver: zodResolver(skemaGantiPassword),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function handleGantiPassword(
    values: GantiPasswordFormValues,
  ) {
    try {
      await onSubmit({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      reset();

      toast.success("Password berhasil diperbarui.");
    } catch {
      toast.error("Gagal memperbarui password.");
    }
  }

  const daftarField = [
    {
      name: "currentPassword" as const,
      label: "Password Saat Ini",
      placeholder: "Masukkan password saat ini",
      autoComplete: "current-password" as const,
    },
    {
      name: "newPassword" as const,
      label: "Password Baru",
      placeholder: "Minimal 8 karakter",
      autoComplete: "new-password" as const,
    },
    {
      name: "confirmPassword" as const,
      label: "Konfirmasi Password Baru",
      placeholder: "Ulangi password baru",
      autoComplete: "new-password" as const,
    },
  ];

  return (
    <form
      onSubmit={handleSubmit(handleGantiPassword)}
      noValidate
      className="space-y-5"
    >
      {daftarField.map((field) => {
        const error = errors[field.name];

        return (
          <div key={field.name}>
            <label
              htmlFor={field.name}
              className="mb-2 block text-sm font-bold text-[#171717]"
            >
              {field.label}
            </label>

            <div
              className={`flex min-h-13 items-center gap-3 rounded-xl border bg-white px-4 ${
                error
                  ? "border-red-500"
                  : "border-[#E5E7EB] focus-within:border-[#D6AC00]"
              }`}
            >
              <LockKeyhole
                size={19}
                className="text-[#858B96]"
              />

              <input
                id={field.name}
                type={passwordTerlihat ? "text" : "password"}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                aria-invalid={Boolean(error)}
                {...register(field.name)}
                className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none"
              />

              <button
                type="button"
                aria-label={
                  passwordTerlihat
                    ? "Sembunyikan password"
                    : "Tampilkan password"
                }
                onClick={() =>
                  setPasswordTerlihat((value) => !value)
                }
                className="text-[#858B96]"
              >
                {passwordTerlihat ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {error && (
              <p className="mt-1 text-xs text-red-600">
                {error.message}
              </p>
            )}
          </div>
        );
      })}

      <Button
        type="submit"
        size="lg"
        disabled={sedangMemproses}
        className="w-full rounded-xl"
      >
        {sedangMemproses
          ? "Memperbarui password..."
          : "Simpan Password Baru"}
      </Button>
    </form>
  );
}
