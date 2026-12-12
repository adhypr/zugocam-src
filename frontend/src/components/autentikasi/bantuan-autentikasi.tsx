import Link from "next/link";
import { Check, Headset, ShieldCheck } from "lucide-react";
import { T } from "@/i18n/text";

export function PerlindunganAkun() {
  return (
    <div className="my-6 flex flex-wrap items-center gap-5 bg-[#F4F4F4] p-5">
      <div className="flex items-center gap-3">
        <ShieldCheck size={38} strokeWidth={1.6} />
        <p className="border-l border-[#171717] pl-4 text-sm font-semibold uppercase">
          <T>Akun Anda</T>
          <br />
          <T>terlindungi</T>
        </p>
      </div>
      <ul className="space-y-1 text-xs">
        {[
          "Jaga kerahasiaan password Anda.",
          "Gunakan akun hanya di perangkat tepercaya.",
        ].map((teks) => (
          <li key={teks} className="flex items-center gap-2">
            <Check size={14} />
            <T>{teks}</T>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BantuanAutentikasi({ daftar = false }: { daftar?: boolean }) {
  return (
    <p className="mt-6 flex flex-wrap items-center justify-center gap-2 text-center text-xs leading-relaxed">
      <Headset size={22} />
      <T>{daftar ? "Kesulitan membuat akun?" : "Kesulitan masuk ke akun?"}</T>
      <Link
        href="/pusat-bantuan"
        className="font-semibold underline underline-offset-4"
      >
        <T>HUBUNGI CUSTOMER SUPPORT</T>
      </Link>
    </p>
  );
}
