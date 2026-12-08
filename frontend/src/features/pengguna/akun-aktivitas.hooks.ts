"use client";

import { useQuery } from "@tanstack/react-query";

import { ambilUlasanSaya } from "@/features/ulasan/ulasan.api";
import type { UlasanSaya } from "@/features/ulasan/ulasan.types";
import { apiClient } from "@/lib/api-client";

export type UlasanSayaItem = UlasanSaya;

export interface ReturSayaItem {
  id: string;
  returnNumber: string;
  orderId: string;
  order: {
    orderNumber: string;
    status: string;
    total: string;
  };
  requestType: string;
  status: string;
  reason: string;
  requestedRefundAmount: string;
  approvedRefundAmount: string | null;
  itemCount: number;
  submittedAt: string;
  completedAt: string | null;
  createdAt: string;
}

interface DaftarReturSayaResponse {
  success: boolean;
  message?: string;
  data: {
    requests: ReturSayaItem[];
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export function useUlasanSaya(enabled = true) {
  return useQuery({
    queryKey: ["ulasan", "saya"] as const,
    queryFn: () => ambilUlasanSaya(1, 30),
    enabled,
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useReturSaya(enabled = true) {
  return useQuery({
    queryKey: ["retur", "saya"] as const,
    queryFn: () =>
      apiClient.get<DaftarReturSayaResponse>("/returns?page=1&limit=20"),
    enabled,
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
