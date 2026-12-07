"use client";

import { useAkunData } from "@/components/akun/akun-context";
import { TabReviewSaya } from "@/components/akun/tab-menu-lainnya";

export default function HalamanReviewSaya() {
  const { ulasanList } = useAkunData();
  return <TabReviewSaya ulasanList={ulasanList} />;
}
