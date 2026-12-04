const formatterRupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatRupiah(value: number | string): string {
  const nominal = Number(value);

  if (!Number.isFinite(nominal)) {
    return formatterRupiah.format(0);
  }

  return formatterRupiah.format(nominal);
}

export function formatAngka(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}
