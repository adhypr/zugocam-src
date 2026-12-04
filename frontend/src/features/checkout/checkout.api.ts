import type {
  CheckoutOrder,
  CreateOrderPayload,
} from "./checkout.types";

// Struktur respons error API.
interface ApiErrorBody {
  message?: string;
  code?: string;
  error?: {
    message?: string;
    code?: string;
  };
}

// Error khusus untuk proses checkout.
export class CheckoutApiError extends Error {
  readonly statusCode: number;
  readonly code: string | undefined;

  constructor(
    message: string,
    statusCode: number,
    code?: string,
  ) {
    super(message);

    this.name = "CheckoutApiError";
    this.statusCode = statusCode;
    this.code = code;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// Menghapus seluruh slash pada akhir URL tanpa regular expression.
function hapusSlashAkhir(nilai: string): string {
  let hasil = nilai;

  while (hasil.endsWith("/")) {
    hasil = hasil.slice(0, -1);
  }

  return hasil;
}

// Alamat dasar API.
const API_BASE_URL = hapusSlashAkhir(
  process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:8080/api/v1",
);

// Memastikan nilai merupakan objek.
function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Menormalisasi data pesanan dari respons API.
function normalisasiPesanan(
  value: unknown,
): CheckoutOrder {
  let data = value;

  // Mendukung respons langsung maupun respons { order: ... }.
  if (
    isRecord(data) &&
    "order" in data &&
    isRecord(data.order)
  ) {
    data = data.order;
  }

  if (
    !isRecord(data) ||
    typeof data.id !== "string" ||
    typeof data.orderNumber !== "string" ||
    typeof data.status !== "string" ||
    (
      typeof data.subtotal !== "string" &&
      typeof data.subtotal !== "number"
    ) ||
    (
      typeof data.shippingCost !== "string" &&
      typeof data.shippingCost !== "number"
    ) ||
    (
      typeof data.total !== "string" &&
      typeof data.total !== "number"
    ) ||
    typeof data.recipientName !== "string" ||
    typeof data.phone !== "string" ||
    typeof data.address !== "string" ||
    typeof data.createdAt !== "string"
  ) {
    throw new CheckoutApiError(
      "Format data pesanan dari server tidak sesuai.",
      502,
      "INVALID_ORDER_RESPONSE",
    );
  }

    return {
    id: data.id,
    orderNumber: data.orderNumber,
    status: data.status as CheckoutOrder["status"],
    subtotal: data.subtotal,
    shippingCost: data.shippingCost,
    total: data.total,
    recipientName: data.recipientName,
    phone: data.phone,
    address: data.address,
    notes:
      typeof data.notes === "string"
        ? data.notes
        : null,
    items: Array.isArray(data.items)
      ? data.items as NonNullable<CheckoutOrder["items"]>
      : [],
    createdAt: data.createdAt,
    ...(typeof data.updatedAt === "string"
      ? { updatedAt: data.updatedAt }
      : {}),
  };
}
// Mengirim request ke backend.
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
    throw new CheckoutApiError(
      "Tidak dapat terhubung ke server ZUGOCAM.",
      0,
      "NETWORK_ERROR",
    );
  }

  const body: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    const errorBody = isRecord(body)
      ? body as ApiErrorBody
      : null;

    throw new CheckoutApiError(
      errorBody?.message ??
        errorBody?.error?.message ??
        "Pesanan gagal dibuat.",
      response.status,
      errorBody?.code ?? errorBody?.error?.code,
    );
  }

  if (
    !isRecord(body) ||
    body.success !== true ||
    !("data" in body)
  ) {
    throw new CheckoutApiError(
      "Respons checkout dari server tidak valid.",
      response.status,
      "INVALID_API_RESPONSE",
    );
  }

  return body.data as T;
}

// API checkout.
export const checkoutApi = {
  async buatPesanan(
    payload: CreateOrderPayload,
  ): Promise<CheckoutOrder> {
    const data = await request<unknown>(
      "/orders",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );

    return normalisasiPesanan(data);
  },
};

export default checkoutApi;
