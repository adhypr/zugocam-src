// Browser memakai proxy satu origin agar cookie sesi tidak menjadi third-party.
export const API_BASE_URL =
  typeof window === "undefined"
    ? (
        process.env.API_URL ??
        process.env.NEXT_PUBLIC_API_URL ??
        "http://localhost:8080/api/v1"
      ).replace(/\/+$/, "")
    : "/api/v1";
