import type {
  CreatePaymentPayload,
  PaymentResponse,
  PaymentSyncResponse,
} from "./pembayaran.types";

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  requestId?: string;
}

interface ApiErrorBody {
  message?: string;
  code?: string;
  error?: {
    message?: string;
    code?: string;
  };
}

export class PembayaranApiError extends Error {
  readonly statusCode: number;
  readonly code: string | undefined;

  constructor(
    message: string,
    statusCode: number,
    code?: string,
  ) {
    super(message);

    this.name = "PembayaranApiError";
    this.statusCode = statusCode;
    this.code = code;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// Menghapus seluruh garis miring di akhir URL tanpa regex.
function hapusGarisMiringAkhir(
  value: string,
): string {
  let indeksAkhir = value.length;

  while (
    indeksAkhir > 0 &&
    value[indeksAkhir - 1] === "/"
  ) {
    indeksAkhir -= 1;
  }

  return value.slice(0, indeksAkhir);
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

  headers.set("Accept", "application/json");

  if (
    options.body &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new PembayaranApiError(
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

    throw new PembayaranApiError(
      errorBody?.message ??
        errorBody?.error?.message ??
        "Pembayaran gagal diproses.",
      response.status,
      errorBody?.code ?? errorBody?.error?.code,
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("success" in body) ||
    !("data" in body) ||
    body.success !== true
  ) {
    throw new PembayaranApiError(
      "Respons pembayaran tidak valid.",
      response.status,
      "INVALID_API_RESPONSE",
    );
  }

  return (body as ApiEnvelope<T>).data;
}

export const pembayaranApi = {
  async buatPembayaran(
    payload: CreatePaymentPayload,
  ): Promise<PaymentResponse> {
    return request<PaymentResponse>("/payments", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async sinkronkanStatus(
    payload: CreatePaymentPayload,
  ): Promise<PaymentSyncResponse> {
    return request<PaymentSyncResponse>("/payments/sync", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

export default pembayaranApi;
