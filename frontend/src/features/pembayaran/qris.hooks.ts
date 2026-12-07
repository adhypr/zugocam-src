"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

export interface KonfigurasiQrisPublik {
  merchantName: string;
  providerName: string | null;
  imageUrl: string;
  instructions: string | null;
}

export interface DetailInstruksiPembayaranQris {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    total: string;
  };
  payment: {
    id: string;
    provider: string;
    method: string | null;
    status: string;
    amount: string;
  };
  qris: KonfigurasiQrisPublik | null;
  expiresAt: string | null;
  isPaid: boolean;
}

interface InstruksiQrisResponse {
  success: boolean;
  message?: string;
  data: DetailInstruksiPembayaranQris;
}

export async function ambilInstruksiQris(
  orderNumber: string,
): Promise<InstruksiQrisResponse> {
  return apiClient.get<InstruksiQrisResponse>(
    `/payments/qris/${encodeURIComponent(orderNumber)}`,
  );
}

export function useInstruksiQris(orderNumber: string, enabled = true) {
  return useQuery({
    queryKey: ["pembayaran-qris", orderNumber] as const,
    queryFn: () => ambilInstruksiQris(orderNumber),
    enabled: enabled && orderNumber.trim().length > 0,
    staleTime: 15_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}
