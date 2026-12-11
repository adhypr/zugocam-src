import type { Lampiran } from "./purnajual.types";

export function validasiFoto(files: readonly File[]) {
  if (files.length > 5) throw new Error("Maksimal 5 foto per pengajuan.");
  if (
    files.some(
      (file) =>
        !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
          file.type,
        ) ||
        file.size <= 0 ||
        file.size > 5 * 1024 * 1024,
    )
  )
    throw new Error(
      "Gunakan foto JPG, PNG, WebP, atau AVIF maksimal 5 MB per file.",
    );
}
export function tautanBukti(attachment: Lampiran) {
  const url = attachment.publicUrl ?? attachment.url ?? "";
  if (url.startsWith("/uploads/") && !url.includes("..")) return url;
  try {
    const parsed = new URL(url);
    return ["https:", "http:"].includes(parsed.protocol) ? url : null;
  } catch {
    return null;
  }
}
