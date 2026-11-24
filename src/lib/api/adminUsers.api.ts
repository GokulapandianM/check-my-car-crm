import { apiClient } from "./client";
import type {
  AdminListUsersParams,
  AdminPaginatedResponse,
  AdminUser,
  AdminUserDetail,
  AdminVehicle,
} from "@/types/admin.types";

export const adminUsersApi = {
  listUsers: (params?: AdminListUsersParams): Promise<AdminPaginatedResponse<AdminUser>> =>
    apiClient.get("/admin/users", { params }),

  getUserById: (id: string): Promise<AdminUserDetail> => apiClient.get(`/admin/users/${id}`),

  updateStatus: (id: string, isActive: boolean, reason: string): Promise<AdminUser> =>
    apiClient.patch(`/admin/users/${id}/status`, { isActive, reason }),

  updateNotes: (id: string, adminNotes: string): Promise<AdminUser> =>
    apiClient.patch(`/admin/users/${id}/notes`, { adminNotes }),

  getVehicles: (id: string): Promise<AdminVehicle[]> => apiClient.get(`/admin/users/${id}/vehicles`),
};
