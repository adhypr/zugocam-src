"use client";

import { useRegistrasiGaransi } from "@/features/purnajual/use-registrasi-garansi";
import { inputClass, buttonClass } from "./purnajual.styles";

export function RegistrasiGaransi() {
  const {
    open,
    setOpen,
    item,
    setItem,
    serial,
    setSerial,
    startsAt,
    setStartsAt,
    days,
    setDays,
    error,
    options,
    mutation,
  } = useRegistrasiGaransi();
  return (
    <section className="border bg-white p-4">
      <button
        className={buttonClass}
        type="button"
        onClick={() => setOpen((v) => !v)}
      >
        Registrasi Unit Garansi Pembeli
      </button>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="mt-4 space-y-3"
        >
          <p className="text-xs">
            Daftarkan nomor seri dan masa garansi sesuai pesanan/kartu garansi.
            Unit aktif akan muncul di akun pembeli.
          </p>
          <fieldset
            disabled={mutation.isPending}
            className="grid gap-3 sm:grid-cols-2"
          >
            <label className="text-xs font-bold">
              Barang pesanan selesai
              <select
                required
                value={item}
                onChange={(e) => setItem(e.target.value)}
                className={inputClass}
              >
                <option value="">Pilih barang</option>
                {options.data?.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold">
              Nomor seri
              <input
                required
                maxLength={100}
                value={serial}
                onChange={(e) => setSerial(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="text-xs font-bold">
              Tanggal mulai garansi
              <input
                required
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="text-xs font-bold">
              Masa garansi (hari)
              <input
                type="number"
                min={1}
                max={36500}
                required
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className={inputClass}
              />
            </label>
          </fieldset>
          {options.isPending && <p role="status">Memuat barang...</p>}
          {options.isError && <p role="alert">{options.error.message}</p>}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            disabled={mutation.isPending || !item}
            type="submit"
            className={buttonClass}
          >
            {mutation.isPending ? "Menyimpan..." : "Aktifkan Unit Garansi"}
          </button>
        </form>
      )}
    </section>
  );
}
