import { env } from "../../config/environment.js";
import { AppError } from "../errors/app-error.js";

// Periksa sebelum mengurangi atau mereservasi stok dan membuat pesanan.
export function pastikanMidtransTersedia(): void {
  if (!env.MIDTRANS_SERVER_KEY || !env.MIDTRANS_CLIENT_KEY) {
    throw new AppError(
      "Pembayaran Midtrans sedang tidak tersedia. Silakan coba lagi nanti.",
      503,
      "MIDTRANS_NOT_CONFIGURED",
    );
  }
}
