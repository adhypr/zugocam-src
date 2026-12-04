export type UserRole = "CUSTOMER" | "ADMIN";

export interface Pengguna {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  createdAt: string;
}

export interface ResponsApi<T> {
  success: boolean;
  message?: string;
  data: T;
  requestId?: string;
}

export interface ResponsAutentikasi {
  user: Pengguna;
}

export interface RegistrasiInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface GantiPasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface ResponsLogout {
  success: boolean;
  message: string;
}
