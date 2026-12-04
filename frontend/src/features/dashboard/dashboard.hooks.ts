import {
  useQuery,
} from "@tanstack/react-query";

import {
  ambilDashboard,
} from "./dashboard.api";

import type {
  PeriodeDashboard,
} from "./dashboard.types";

// Query key dashboard.
export const dashboardKeys = {
  all: ["dashboard"] as const,

  ringkasan: (period: PeriodeDashboard) =>
    [...dashboardKeys.all, "ringkasan", period] as const,
};

// Hook mengambil data dashboard.
export function useDashboard(
  period: PeriodeDashboard = "30d",
) {
  return useQuery({
    queryKey: dashboardKeys.ringkasan(period),

    queryFn: () =>
      ambilDashboard({
        period,
      }),

    staleTime: 30_000,

    refetchInterval: 60_000,

    retry: 1,
  });
}
