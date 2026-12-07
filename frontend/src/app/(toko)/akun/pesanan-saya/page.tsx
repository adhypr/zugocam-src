"use client";

import { useAkunData } from "@/components/akun/akun-context";
import { TabPesananSaya } from "@/components/akun/tab-menu-lainnya";

export default function HalamanPesananSaya() {
  const { pesananList } = useAkunData();
  return <TabPesananSaya pesananList={pesananList} />;
}
