"use client";

import { useRef, useState, type ChangeEvent } from "react";

import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";

import { ApiError } from "@/lib/api-client";
import { unggahGambarAdmin } from "@/features/upload/upload.api";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const DEFAULT_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;
const DEFAULT_ACCEPT_IMAGE_ATTR =
  ".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif";

interface TombolUnggahGambarProps {
  readonly multiple?: boolean;
  readonly maxFiles?: number;
  readonly disabled?: boolean;
  readonly label?: string;
  readonly accept?: string;
  readonly allowedMimeTypes?: readonly string[];
  readonly formatLabel?: string;
  readonly className?: string;
  readonly onUploaded: (urls: string[]) => void;
  readonly onUploadingChange?: (uploading: boolean) => void;
}

/**
 * Tombol pemilihan dan unggah gambar ke backend storage admin.
 */
export function TombolUnggahGambar({
  multiple = false,
  maxFiles = 10,
  disabled = false,
  label = "Upload Gambar",
  accept = DEFAULT_ACCEPT_IMAGE_ATTR,
  allowedMimeTypes = DEFAULT_ALLOWED_MIME_TYPES,
  formatLabel = "JPG, JPEG, PNG, WebP, atau AVIF",
  className = "",
  onUploaded,
  onUploadingChange,
}: TombolUnggahGambarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [sedangMengunggah, setSedangMengunggah] = useState(false);

  async function tanganiPilihFile(event: ChangeEvent<HTMLInputElement>) {
    const daftarFile = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (daftarFile.length === 0) {
      return;
    }

    const batasFile = multiple ? Math.max(1, maxFiles) : 1;
    const fileTerpilih = daftarFile.slice(0, batasFile);

    if (daftarFile.length > batasFile) {
      toast.info(`Maksimal ${batasFile} gambar diproses sekaligus.`);
    }

    const mimeSet = new Set(allowedMimeTypes.map((item) => item.toLowerCase()));
    const fileTidakValid = fileTerpilih.find(
      (file) => !mimeSet.has(file.type.toLowerCase()),
    );

    if (fileTidakValid) {
      toast.error(
        `Format "${fileTidakValid.name}" tidak didukung. Gunakan ${formatLabel}.`,
      );
      return;
    }

    const fileKebesaran = fileTerpilih.find(
      (file) => file.size > MAX_FILE_SIZE_BYTES,
    );

    if (fileKebesaran) {
      toast.error(
        `Ukuran "${fileKebesaran.name}" melebihi batas maksimal 5 MB.`,
      );
      return;
    }

    setSedangMengunggah(true);
    onUploadingChange?.(true);

    try {
      const hasil = await unggahGambarAdmin(fileTerpilih);
      const urls = hasil.map((item) => item.publicUrl);

      if (urls.length > 0) {
        onUploaded(urls);
        toast.success(
          urls.length === 1
            ? "Gambar berhasil diunggah."
            : `${urls.length} gambar berhasil diunggah.`,
        );
      }
    } catch (error) {
      const pesan =
        error instanceof ApiError
          ? error.message
          : "Gagal mengunggah gambar ke server.";
      toast.error(pesan);
    } finally {
      setSedangMengunggah(false);
      onUploadingChange?.(false);
    }
  }

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled || sedangMengunggah}
        onChange={tanganiPilihFile}
        className="hidden"
      />

      <button
        type="button"
        disabled={disabled || sedangMengunggah}
        onClick={() => inputRef.current?.click()}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-xs font-bold text-[#171717] transition-colors hover:border-[#FFD400] hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {sedangMengunggah ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-[#9A7D00]" />
            <span>Mengunggah...</span>
          </>
        ) : (
          <>
            <Upload className="h-4 w-4 text-[#9A7D00]" />
            <span>{label}</span>
          </>
        )}
      </button>
    </div>
  );
}
