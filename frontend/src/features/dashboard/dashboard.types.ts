// Periode laporan dashboard.
export type PeriodeDashboard = "7d" | "30d" | "90d" | "12m";

// Status pesanan.
export type StatusPesanan =
  | "PENDING"
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "READY_TO_SHIP"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED";

// Statistik utama dashboard.
export interface StatistikDashboard {
  totalRevenue: string;
  totalOrders: number;
  totalCustomers: number;
  activeProducts: number;
  pendingOrders: number;
  lowStockProducts: number;
}

// Titik grafik pendapatan.
export interface TitikPenjualan {
  label: string;
  date: string;
  revenue: number;
}

// Pesanan terbaru untuk tabel dashboard.
export interface PesananTerbaru {
  id: string;
  orderNumber: string;
  customerName: string;
  grandTotal: string;
  status: StatusPesanan;
  createdAt: string;
}

// Data lengkap dashboard.
export interface DashboardData {
  generatedAt: string;
  period: PeriodeDashboard;
  summary: StatistikDashboard;
  sales: TitikPenjualan[];
  recentOrders: PesananTerbaru[];
}

// Parameter pengambilan dashboard.
export interface DashboardParameter {
  period: PeriodeDashboard;
}

// Respons API dashboard.
export interface DashboardResponse {
  success: boolean;
  message: string;
  data: DashboardData;
}
