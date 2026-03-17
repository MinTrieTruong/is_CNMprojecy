import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:4000/api";

export const api = axios.create({
  baseURL: BASE,
  headers: { "Content-Type": "application/json" },
});

function getToken() {
  return localStorage.getItem("cnm_token");
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

export function logout() {
  localStorage.removeItem("cnm_token");
  localStorage.removeItem("cnm_user");
}

export function getCurrentUser() {
  const data = localStorage.getItem("cnm_user");
  return data ? JSON.parse(data) : null;
}

export type Ban = {
  ma_ban: number;
  ten_ban: string;
  link_ma_qr?: string | null;
  trang_thai: string;
};

export type Mon = {
  ma_mon: number;
  ma_danh_muc: number;
  ten_mon: string;
  gia_ban: number;
  link_anh?: string | null;
  dang_ban: boolean;
};

export type HoaDonItem = {
  ma_chi_tiet: number;
  ma_mon: number;
  so_luong: number;
  ghi_chu?: string;
  trang_thai: string;
  mon?: { ten_mon: string; gia_ban: number };
};

export type HoaDon = {
  ma_hoa_don: number;
  ma_ban: number;
  tong_tien: number;
  trang_thai: string;
  chi_tiet?: HoaDonItem[];
};

export const fetchBans = () => api.get<{ ok: boolean; data: Ban[] }>("/ban");
export const fetchMenu = () => api.get<{ ok: boolean; data: Mon[] }>("/menu/mon");
export const fetchHoaDons = () => api.get<{ ok: boolean; data: HoaDon[] }>("/hoa-don");
export const createHoaDon = (payload: {
  ma_ban: number;
  ma_khach_hang?: number;
  chi_tiet?: Array<{ ma_mon: number; so_luong?: number; ghi_chu?: string }>;
}) => api.post<{ ok: boolean; data: HoaDon }>("/hoa-don", payload);

export const login = (ten_dang_nhap: string, mat_khau: string) =>
  api.post("/auth/login", { ten_dang_nhap, mat_khau });

export const register = (payload: {
  ten_dang_nhap: string;
  mat_khau: string;
  vai_tro: string;
  so_dien_thoai?: string;
}) => api.post("/auth/register", payload);

export const payBill = (ma_hoa_don: number) => api.post(`/hoa-don/${ma_hoa_don}/pay`);

export const updateChiTietStatus = (
  ma_hoa_don: number,
  ma_chi_tiet: number,
  data: { trang_thai?: string }
) => api.patch(`/hoa-don/${ma_hoa_don}/chitiet/${ma_chi_tiet}`, data);

// Admin API
export type Staff = {
  ma_nguoi_dung: number;
  ten_dang_nhap: string;
  so_dien_thoai?: string;
  vai_tro: string;
  ngay_tao: string;
};

export const fetchStaff = () => api.get<{ ok: boolean; data: Staff[] }>("/admin/nhan-vien");
export const createStaff = (payload: {
  ten_dang_nhap: string;
  mat_khau: string;
  vai_tro: string;
  so_dien_thoai?: string;
}) => api.post<{ ok: boolean; data: Staff }>("/admin/nhan-vien", payload);

export const updateStaff = (
  id: number,
  payload: { ten_dang_nhap?: string; vai_tro?: string; so_dien_thoai?: string }
) => api.put<{ ok: boolean; data: Staff }>(`/admin/nhan-vien/${id}`, payload);

export const deleteStaff = (id: number) => api.delete(`/admin/nhan-vien/${id}`);

export const fetchAdminMenu = () => api.get<{ ok: boolean; data: Mon[] }>("/admin/menu");
export const createMenuItem = (payload: {
  ten_mon: string;
  ma_danh_muc: number;
  gia_ban: number;
  dang_ban?: boolean;
}) => api.post<{ ok: boolean; data: Mon }>("/admin/menu", payload);

export const updateMenuItem = (
  id: number,
  payload: { ten_mon?: string; ma_danh_muc?: number; gia_ban?: number; dang_ban?: boolean }
) => api.put<{ ok: boolean; data: Mon }>(`/admin/menu/${id}`, payload);

export const deleteMenuItem = (id: number) => api.delete(`/admin/menu/${id}`);

// Admin Tables API
export const fetchAdminTables = () => api.get<{ ok: boolean; data: Ban[] }>("/admin/ban");
export const createTable = (payload: { ten_ban: string; link_ma_qr?: string }) => api.post<{ ok: boolean; data: Ban }>("/admin/ban", payload);
export const updateTable = (id: number, payload: { ten_ban?: string; link_ma_qr?: string }) => api.put<{ ok: boolean; data: Ban }>(`/admin/ban/${id}`, payload);
export const deleteTable = (id: number) => api.delete(`/admin/ban/${id}`);

// Reports API
export const fetchRevenueReport = (startDate?: string, endDate?: string) => {
  const params = new URLSearchParams();
  if (startDate) params.append("startDate", startDate);
  if (endDate) params.append("endDate", endDate);
  return api.get<{ ok: boolean; data: { totalRevenue: number; totalOrders: number } }>(`/admin/reports/revenue?${params}`);
};

export const fetchPopularItemsReport = (limit?: number) => {
  const params = new URLSearchParams();
  if (limit) params.append("limit", limit.toString());
  return api.get<{ ok: boolean; data: Array<Mon & { totalSold: number }> }>(`/admin/reports/popular-items?${params}`);
};

export const fetchCategoryReport = () => api.get<{ ok: boolean; data: Array<{ category: string; totalSold: number; totalRevenue: number }> }>("/admin/reports/categories");
