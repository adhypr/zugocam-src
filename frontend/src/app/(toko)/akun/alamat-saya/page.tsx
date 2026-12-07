"use client";

import { useAkunData } from "@/components/akun/akun-context";
import { TabAlamatSaya } from "@/components/akun/tab-profil-alamat";

export default function HalamanAlamatSaya() {
  const { daftarAlamat } = useAkunData();
  return <TabAlamatSaya daftarAlamat={daftarAlamat} />;
}
