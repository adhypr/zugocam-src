import Link from "next/link";

import { Camera } from "lucide-react";

import { AksiAkunToko } from "./aksi-akun-toko";
import { PencarianGlobal } from "./pencarian-global";

export function HeaderToko() {
  return (
    <header className="border-b border-[#E5E7EB] bg-white">
      <div className="container-zugocam grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 py-3.5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-7 md:py-4">
        <Link
          href="/"
          aria-label="ZUGOCAM Beranda"
          className="flex w-fit items-center gap-2.5"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#171717] text-[#FFD400]">
            <Camera size={22} strokeWidth={2.3} />
          </span>

          <span className="flex flex-col leading-none">
            <span className="text-xl font-black italic tracking-tight text-[#171717]">
              ZUGO<span className="text-[#D6AC00]">CAM</span>
            </span>
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#737987]">
              Official Pro Gear
            </span>
          </span>
        </Link>

        <div className="order-3 col-span-2 min-w-0 md:order-none md:col-span-1">
          <PencarianGlobal />
        </div>

        <AksiAkunToko />
      </div>
    </header>
  );
}
