import { apiClient } from "@/lib/api-client";

export interface UploadedFile {
  key: string;
  originalName: string;
  mimeType: string;
  size: number;
  publicUrl: string;
}

interface UploadResponse {
  success: boolean;
  message: string;
  data: {
    file: UploadedFile;
    files: UploadedFile[];
  };
}

/**
 * Mengunggah satu atau beberapa file gambar ke endpoint admin upload.
 */
export async function unggahGambarAdmin(
  files: readonly File[],
): Promise<UploadedFile[]> {
  if (files.length === 0) {
    return [];
  }

  const formData = new FormData();

  for (const file of files) {
    formData.append("file", file);
  }

  const respons = await apiClient.post<UploadResponse>(
    "/admin/uploads",
    formData,
  );

  return respons.data.files;
}
