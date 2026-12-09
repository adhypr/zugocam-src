import { lokalkanPesanErrorApi } from "@/i18n/error-messages";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

interface ApiErrorResponse {
  message?: string;
  error?:
    | string
    | {
        code?: string;
        message?: string;
        details?: unknown;
      };
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string | undefined;
  public readonly details: unknown;

  constructor(
    message: string,
    status: number,
    code?: string,
    details?: unknown,
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function serializeBody(body: unknown): BodyInit {
  if (typeof FormData !== "undefined" && body instanceof FormData) {
    return body;
  }

  const serialized = JSON.stringify(body);

  if (serialized === undefined) {
    throw new TypeError("Data request tidak dapat diserialisasi.");
  }

  return serialized;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (options.body !== undefined && options.body !== null && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${normalizedPath}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";

  const result: unknown = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const payload = result as ApiErrorResponse;
    const nestedError =
      typeof payload?.error === "object" && payload.error !== null
        ? payload.error
        : undefined;

    const rawMessage = nestedError?.message ?? payload?.message;
    const localizedMessage = lokalkanPesanErrorApi({
      message: rawMessage,
      status: response.status,
      code: nestedError?.code,
    });

    throw new ApiError(
      localizedMessage,
      response.status,
      nestedError?.code,
      nestedError?.details,
    );
  }

  return result as T;
}

export const apiClient = {
  get<T>(path: string): Promise<T> {
    return apiRequest<T>(path, {
      method: "GET",
    });
  },

  post<T>(path: string, body?: unknown): Promise<T> {
    const bodyOption = body === undefined ? {} : { body: serializeBody(body) };

    return apiRequest<T>(path, {
      method: "POST",
      ...bodyOption,
    });
  },

  put<T>(path: string, body?: unknown): Promise<T> {
    const bodyOption = body === undefined ? {} : { body: serializeBody(body) };

    return apiRequest<T>(path, {
      method: "PUT",
      ...bodyOption,
    });
  },

  patch<T>(path: string, body?: unknown): Promise<T> {
    const bodyOption = body === undefined ? {} : { body: serializeBody(body) };

    return apiRequest<T>(path, {
      method: "PATCH",
      ...bodyOption,
    });
  },

  delete<T>(path: string): Promise<T> {
    return apiRequest<T>(path, {
      method: "DELETE",
    });
  },
};
