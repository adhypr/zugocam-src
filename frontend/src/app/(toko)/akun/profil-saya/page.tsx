"use client";

import { useAkunData } from "@/components/akun/akun-context";
import { TabProfilSaya } from "@/components/akun/tab-profil-alamat";

export default function HalamanProfilSaya() {
  const { profil } = useAkunData();
  return <TabProfilSaya profil={profil} />;
}
