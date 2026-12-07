"use client";

import { useAkunData } from "@/components/akun/akun-context";
import { TabKeamananAkun } from "@/components/akun/tab-menu-lainnya";

export default function HalamanKeamananAkun() {
  const { profil, sedangLogout, onLogout } = useAkunData();
  return (
    <TabKeamananAkun
      profil={profil}
      sedangLogout={sedangLogout}
      onLogout={onLogout}
    />
  );
}
