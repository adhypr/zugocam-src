// Hak akses pengguna.
export type PeranPengguna = "CUSTOMER" | "ADMIN" | "SUPER_ADMIN";

// Data profil pengguna.
export interface ProfilPengguna {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: PeranPengguna;
  createdAt: string;
  updatedAt: string;
}

// Payload perubahan profil.
export interface UbahProfilInput {
  name: string;
  phone?: string | null;
}

// Data alamat pengguna.
export interface AlamatPengguna {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string | null;
  village: string | null;
  postalCode: string;
  addressLine: string;
  deliveryNote: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

// Payload pembuatan alamat.
export interface BuatAlamatInput {
  label: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district?: string | null;
  village?: string | null;
  postalCode: string;
  addressLine: string;
  deliveryNote?: string | null;
  isDefault: boolean;
}

// Payload perubahan alamat.
export type UbahAlamatInput = Partial<BuatAlamatInput>;

// Respons umum API.
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Respons daftar alamat.
export type DaftarAlamatResponse = ApiResponse<AlamatPengguna[]>;

// Respons profil.
export type ProfilPenggunaResponse = ApiResponse<ProfilPengguna>;

// Respons satu alamat.
export type AlamatPenggunaResponse = ApiResponse<AlamatPengguna>;

// Respons penghapusan alamat.
export interface HapusAlamatResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    deleted: boolean;
  };
}

// Ringkasan data pengguna pada halaman admin.
export interface PenggunaAdmin {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: PeranPengguna;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  orderCount: number;
  addressCount: number;
}

export interface PesananRingkasPengguna {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
}

export interface AlamatRingkasPengguna {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string | null;
  postalCode: string;
  addressLine: string;
  isDefault: boolean;
}

// Detail lengkap pengguna untuk modal admin.
export interface DetailPenggunaAdmin extends PenggunaAdmin {
  addresses: AlamatRingkasPengguna[];
  recentOrders: PesananRingkasPengguna[];
}

export interface FilterPenggunaAdmin {
  page?: number;
  limit?: number;
  search?: string;
  role?: "ALL" | "ADMIN" | "CUSTOMER";
  status?: "ALL" | "ACTIVE" | "INACTIVE";
}

export interface DaftarPenggunaAdminData {
  items: PenggunaAdmin[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export type DaftarPenggunaAdminResponse = ApiResponse<DaftarPenggunaAdminData>;
export type DetailPenggunaAdminResponse = ApiResponse<DetailPenggunaAdmin>;
export type UbahStatusPenggunaResponse = ApiResponse<PenggunaAdmin>;
