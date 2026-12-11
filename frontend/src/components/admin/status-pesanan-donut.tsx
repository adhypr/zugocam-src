"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

interface ItemDistribusi {
  readonly label: string;
  readonly count: number;
  readonly color: string;
}

interface StatusPesananDonutProps {
  readonly orders: ReadonlyArray<{ readonly status: string }>;
  readonly sedangMemuat?: boolean;
}

export function StatusPesananDonut({
  orders,
  sedangMemuat = false,
}: StatusPesananDonutProps) {
  const daftarOrders = Array.isArray(orders) ? orders : [];

  let selesai = 0;
  let diproses = 0;
  let dikirim = 0;
  let dibatalkan = 0;

  for (const order of daftarOrders) {
    const s = order.status;
    if (s === "COMPLETED" || s === "DELIVERED") {
      selesai += 1;
    } else if (s === "SHIPPED") {
      dikirim += 1;
    } else if (s === "CANCELLED" || s === "EXPIRED" || s === "REFUNDED") {
      dibatalkan += 1;
    } else {
      diproses += 1;
    }
  }

  const total = daftarOrders.length;
  const segmen: readonly ItemDistribusi[] = [
    { label: "Selesai", count: selesai, color: "#16A34A" },
    { label: "Diproses / Menunggu", count: diproses, color: "#FFD400" },
    { label: "Dikirim", count: dikirim, color: "#2563EB" },
    { label: "Dibatalkan", count: dibatalkan, color: "#DC2626" },
  ];

  const radius = 50;
  const keliling = 2 * Math.PI * radius;

  let offsetAkumulasi = 0;
  const lengkungan = segmen.map((item) => {
    const panjang = total > 0 ? (item.count / total) * keliling : 0;
    const hasil = {
      ...item,
      dashArray: `${panjang} ${keliling}`,
      dashOffset: -offsetAkumulasi,
    };
    offsetAkumulasi += panjang;
    return hasil;
  });

  return (
    <section className="flex flex-col justify-between rounded-none border border-[#171717] bg-white p-5 shadow-[4px_4px_0px_0px_#171717] sm:p-6">
      <div className="border-b border-[#E5E7EB] pb-4">
        <div className="flex items-center gap-2">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
            Status Pesanan
          </h2>
        </div>
        <p className="mt-1 text-[11px] text-[#737373]">
          Distribusi status dari {total} pesanan tercatat
        </p>
      </div>

      {sedangMemuat ? (
        <div className="my-auto flex h-48 items-center justify-center">
          <div className="size-28 animate-pulse rounded-full bg-[#F4F5F7]" />
        </div>
      ) : total === 0 ? (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 py-5 text-center">
          <IkonZugocam nama="pesanan" ukuran={96} />
          <p className="text-xs text-[#737373]">
            Belum ada pesanan untuk ditampilkan.
          </p>
        </div>
      ) : (
        <div className="my-auto flex flex-col items-center gap-6 py-4 sm:flex-row">
          {/* SVG Donut Chart */}
          <div className="relative flex size-36 shrink-0 items-center justify-center">
            <svg viewBox="0 0 130 130" className="size-full -rotate-90">
              <circle
                cx="65"
                cy="65"
                r={radius}
                fill="none"
                stroke="#F3F4F6"
                strokeWidth="22"
              />
              {total > 0
                ? lengkungan.map((item) =>
                    item.count > 0 ? (
                      <circle
                        key={item.label}
                        cx="65"
                        cy="65"
                        r={radius}
                        fill="none"
                        stroke={item.color}
                        strokeWidth="22"
                        strokeDasharray={item.dashArray}
                        strokeDashoffset={item.dashOffset}
                      />
                    ) : null,
                  )
                : null}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-black tabular-nums leading-none text-[#171717]">
                {total}
              </span>
              <span className="mt-0.5 text-[10px] font-bold uppercase text-[#737373]">
                Pesanan
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="w-full flex-1 space-y-2.5">
            {segmen.map((item) => {
              const persen =
                total > 0 ? ((item.count / total) * 100).toFixed(1) : "0.0";

              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="size-3 shrink-0 border border-[#171717]"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-[#404040]">
                      {item.label} ({item.count})
                    </span>
                  </div>
                  <span className="font-mono font-bold tabular-nums text-[#171717]">
                    {persen}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
