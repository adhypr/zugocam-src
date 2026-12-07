"use client";

import { useAkunData } from "@/components/akun/akun-context";
import { TabNotifikasiAkun } from "@/components/akun/tab-menu-lainnya";

export default function HalamanNotifikasiAkun() {
  const { daftarAktivitas } = useAkunData();
  return <TabNotifikasiAkun aktivitas={daftarAktivitas} />;
}
