import { KontenDashboardAkun } from "@/components/akun/konten-dashboard-akun";
import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Dashboard — Akun Saya",
  description:
    "Ringkasan profil, pesanan aktif, favorit, dan aktivitas akun pelanggan ZUGOCAM.",
  path: "/akun",
  noIndex: true,
});

export default function HalamanDashboardAkun() {
  return <KontenDashboardAkun />;
}
