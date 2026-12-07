"use client";

import { useAkunData } from "@/components/akun/akun-context";
import { TabReturSaya } from "@/components/akun/tab-menu-lainnya";

export default function HalamanPengembalianRefund() {
  const { returList } = useAkunData();
  return <TabReturSaya returList={returList} />;
}
