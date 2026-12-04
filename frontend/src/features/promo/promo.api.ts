import type {
  CreatePromoPayload,
  PromoAdmin,
  PromoAdminListResult,
  PromoListQuery,
  PromoPublic,
  PromoValidationResult,
  UpdatePromoPayload,
  ValidatePromoPayload,
} from "./promo.types";

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  requestId?: string;
}

interface ApiErrorBody {
  success?: boolean;
  message?: string;
  code?: string;
  error?: {
    message?: string;
    code?: string;
  };
}

export class PromoApiError extends Error {
  readonly statusCode: number;
  readonly code: string | undefined;

  constructor(
    message: string,
    statusCode: number,
    code?: string,
  ) {
    super(message);

    this.name = "PromoApiError";
    this.statusCode = statusCode;
    this.code = code;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// Menghapus seluruh garis miring di akhir URL tanpa regex.
function hapusGarisMiringAkhir(
  value: string,
): string {
  let hasil = value;

  while (hasil.endsWith("/")) {
    hasil = hasil.slice(0, -1);
  }

  return hasil;
}

const API_BASE_URL = hapusGarisMiringAkhir(
  process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:8080/api/v1",
);

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (
    options.body &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  headers.set("Accept", "application/json");

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new PromoApiError(
      "Tidak dapat terhubung ke server ZUGOCAM.",
      0,
      "NETWORK_ERROR",
    );
  }

  const body: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const errorBody = body as ApiErrorBody | null;

    const message =
      errorBody?.message ??
      errorBody?.error?.message ??
      "Permintaan promo gagal diproses.";

    const code =
      errorBody?.code ??
      errorBody?.error?.code;

    throw new PromoApiError(
      message,
      response.status,
      code,
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("success" in body) ||
    !("data" in body) ||
    body.success !== true
  ) {
    throw new PromoApiError(
      "Respons server memiliki format yang tidak valid.",
      response.status,
      "INVALID_API_RESPONSE",
    );
  }

  return (body as ApiEnvelope<T>).data;
}

function buatQueryString(
  query: PromoListQuery,
): string {
  const params = new URLSearchParams();

  if (query.page !== undefined) {
    params.set("page", String(query.page));
  }

  if (query.limit !== undefined) {
    params.set("limit", String(query.limit));
  }

  if (query.search?.trim()) {
    params.set("search", query.search.trim());
  }

  if (query.status) {
    params.set("status", query.status);
  }

  const result = params.toString();

  return result ? `?${result}` : "";
}

export const promoApi = {
  async daftarPublik(): Promise<PromoPublic[]> {
    return request<PromoPublic[]>("/promos");
  },

  async validasiKode(
    payload: ValidatePromoPayload,
  ): Promise<PromoValidationResult> {
    return request<PromoValidationResult>(
      "/promos/validate",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  },

  async daftarAdmin(
    query: PromoListQuery = {},
  ): Promise<PromoAdminListResult> {
    return request<PromoAdminListResult>(
      `/admin/promos${buatQueryString(query)}`,
    );
  },

  async detailAdmin(
    promoId: string,
  ): Promise<PromoAdmin> {
    return request<PromoAdmin>(
      `/admin/promos/${encodeURIComponent(promoId)}`,
    );
  },

  async buat(
    payload: CreatePromoPayload,
  ): Promise<PromoAdmin> {
    return request<PromoAdmin>(
      "/admin/promos",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  },

  async ubah(
    promoId: string,
    payload: UpdatePromoPayload,
  ): Promise<PromoAdmin> {
    return request<PromoAdmin>(
      `/admin/promos/${encodeURIComponent(promoId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
  },

  async nonaktifkan(
    promoId: string,
  ): Promise<{
    id: string;
    code: string;
    isActive: boolean;
  }> {
    return request(
      `/admin/promos/${encodeURIComponent(promoId)}`,
      {
        method: "DELETE",
      },
    );
  },
};

export default promoApi;
