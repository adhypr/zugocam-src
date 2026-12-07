import { create } from "zustand";

export type BankVirtualAccount = "BCA" | "MANDIRI" | "BNI" | "BRI";

export interface KurirPengiriman {
  readonly id: string;
  readonly nama: string;
  readonly estimasi: string;
  readonly ongkir: number;
  readonly kodeSingkat: string;
}

export const DAFTAR_KURIR_ZUGOCAM: readonly KurirPengiriman[] = [
  {
    id: "jne-reg",
    nama: "JNE Regular",
    estimasi: "Estimasi tiba 2 - 4 hari kerja",
    ongkir: 0,
    kodeSingkat: "JNE",
  },
  {
    id: "jnt-reg",
    nama: "J&T Express Reguler",
    estimasi: "Estimasi tiba 2 - 4 hari kerja",
    ongkir: 0,
    kodeSingkat: "J&T",
  },
  {
    id: "sicepat-reg",
    nama: "SiCepat REG",
    estimasi: "Estimasi tiba 1 - 3 hari kerja",
    ongkir: 0,
    kodeSingkat: "SiCepat",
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
  bankVa: BankVirtualAccount;

  setSelectedProductIds: (ids: string[] | null) => void;
  setVoucher: (voucher: VoucherTerpilih | null) => void;
  setKurirId: (kurirId: string) => void;
  setBankVa: (bankVa: BankVirtualAccount) => void;
  resetDraft: () => void;
}

export const useCheckoutDraftStore = create<CheckoutDraftState>()((set) => ({
  selectedProductIds: null,
  voucher: null,
  kurirId: DAFTAR_KURIR_ZUGOCAM[0]?.id ?? "jne-reg",
  bankVa: "BCA",

  setSelectedProductIds: (ids) => set({ selectedProductIds: ids }),
  setVoucher: (voucher) => set({ voucher }),
  setKurirId: (kurirId) => set({ kurirId }),
  setBankVa: (bankVa) => set({ bankVa }),
  resetDraft: () =>
    set({
      selectedProductIds: null,
      voucher: null,
      kurirId: DAFTAR_KURIR_ZUGOCAM[0]?.id ?? "jne-reg",
      bankVa: "BCA",
    }),
}));
