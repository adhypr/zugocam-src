import { create } from "zustand";

export type BankVirtualAccount = "BCA" | "MANDIRI" | "BNI" | "BRI";

export interface KurirPengiriman {
  readonly id: string;
  readonly courierCode: string;
  readonly serviceCode: string;
  readonly nama: string;
  readonly namaLayanan: string;
  readonly estimasi: string;
  readonly ongkir: number;
  readonly kodeSingkat: string;
  readonly sumber?: "biteship" | "fallback";
}

export const DAFTAR_KURIR_ZUGOCAM: readonly KurirPengiriman[] = [
  {
    id: "jne-reg",
    courierCode: "jne",
    serviceCode: "reg",
    nama: "JNE Regular",
    namaLayanan: "Regular",
    estimasi: "Estimasi tiba 2 - 4 hari kerja",
    ongkir: 0,
    kodeSingkat: "JNE",
    sumber: "fallback",
  },
  {
    id: "jnt-reg",
    courierCode: "jnt",
    serviceCode: "ez",
    nama: "J&T Express Reguler",
    namaLayanan: "Reguler",
    estimasi: "Estimasi tiba 2 - 4 hari kerja",
    ongkir: 0,
    kodeSingkat: "J&T",
    sumber: "fallback",
  },
  {
    id: "sicepat-reg",
    courierCode: "sicepat",
    serviceCode: "reg",
    nama: "SiCepat REG",
    namaLayanan: "REG",
    estimasi: "Estimasi tiba 1 - 3 hari kerja",
    ongkir: 0,
    kodeSingkat: "SiCepat",
    sumber: "fallback",
  },
];

export interface VoucherTerpilih {
  readonly code: string;
  readonly name: string;
  readonly discountAmount: number;
}

interface CheckoutDraftState {
  /** ID produk yang dicentang di keranjang untuk di-checkout. Kosong berarti semua item di keranjang. */
  selectedProductIds: string[] | null;
  voucher: VoucherTerpilih | null;
  kurirId: string;
  kurirTerpilih: KurirPengiriman | null;
  bankVa: BankVirtualAccount;

  setSelectedProductIds: (ids: string[] | null) => void;
  setVoucher: (voucher: VoucherTerpilih | null) => void;
  setKurirId: (kurirId: string) => void;
  setKurirTerpilih: (kurir: KurirPengiriman | null) => void;
  setBankVa: (bankVa: BankVirtualAccount) => void;
  resetDraft: () => void;
}

export const useCheckoutDraftStore = create<CheckoutDraftState>()((set) => ({
  selectedProductIds: null,
  voucher: null,
  kurirId: DAFTAR_KURIR_ZUGOCAM[0]?.id ?? "jne-reg",
  kurirTerpilih: DAFTAR_KURIR_ZUGOCAM[0] ?? null,
  bankVa: "BCA",

  setSelectedProductIds: (ids) => set({ selectedProductIds: ids }),
  setVoucher: (voucher) => set({ voucher }),
  setKurirId: (kurirId) => set({ kurirId }),
  setKurirTerpilih: (kurir) =>
    set({
      kurirTerpilih: kurir,
      kurirId: kurir?.id ?? DAFTAR_KURIR_ZUGOCAM[0]?.id ?? "jne-reg",
    }),
  setBankVa: (bankVa) => set({ bankVa }),
  resetDraft: () =>
    set({
      selectedProductIds: null,
      voucher: null,
      kurirId: DAFTAR_KURIR_ZUGOCAM[0]?.id ?? "jne-reg",
      kurirTerpilih: DAFTAR_KURIR_ZUGOCAM[0] ?? null,
      bankVa: "BCA",
    }),
}));
