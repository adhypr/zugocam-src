import {
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";

interface InformasiStokProps {
  readonly stock: number;
}

export function InformasiStok({
  stock,
}: InformasiStokProps) {
  if (stock <= 0) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-700">
        <XCircle size={16} />
        Stok Habis
      </div>
    );
  }

  if (stock <= 5) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-bold text-orange-700">
        <AlertCircle size={16} />
        Stok Terbatas · {stock} tersedia
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-bold text-green-700">
      <CheckCircle2 size={16} />
      Stok Tersedia
    </div>
  );
}
