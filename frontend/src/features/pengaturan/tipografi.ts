export const FONT_SCALE_MIN = 90;
export const FONT_SCALE_MAX = 120;
export const FONT_SCALE_STEP = 5;
export const FONT_SCALE_DEFAULT = 100;

/** Persentase dari API lama/tidak valid tidak boleh merusak tampilan toko. */
export function normalisasiSkalaFont(value: unknown): number {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= FONT_SCALE_MIN &&
    value <= FONT_SCALE_MAX &&
    value % FONT_SCALE_STEP === 0
    ? value
    : FONT_SCALE_DEFAULT;
}
