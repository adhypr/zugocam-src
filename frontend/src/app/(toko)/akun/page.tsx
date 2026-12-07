"use client";

import { useAkunData } from "@/components/akun/akun-context";
import { TabDashboardAkun } from "@/components/akun/tab-dashboard-akun";

export default function HalamanDashboardAkun() {
  const { profil, pesananList, totalPesanan, jumlahFavorit, daftarAktivitas } =
    useAkunData();

  return (
    <TabDashboardAkun
      namaPengguna={profil.name}
      pesananList={pesananList}
      totalPesanan={totalPesanan}
      jumlahFavorit={jumlahFavorit}
      aktivitas={daftarAktivitas}
    />
  );
}
