import { apiClient } from "@/lib/api-client";

import type {
  DashboardParameter,
  DashboardResponse,
} from "./dashboard.types";

// Mengambil ringkasan dashboard administrator.
export function ambilDashboard(
  parameter: DashboardParameter,
): Promise<DashboardResponse> {
  const query = new URLSearchParams({
    period: parameter.period,
  });

  return apiClient.get<DashboardResponse>(
    `/admin/dashboard?${query.toString()}`,
  );
}
