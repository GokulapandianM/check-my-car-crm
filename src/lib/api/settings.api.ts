import { apiClient } from "./client";

// The signed-in admin's own account. Same /users/profile and
// /auth/change-password endpoints every role uses — nothing admin-only.
export const settingsApi = {
  updateName: (fullName: string): Promise<unknown> => apiClient.patch("/users/profile", { fullName }),

  // Server revokes every session on success, so the caller must log out.
  changePassword: (currentPassword: string, newPassword: string): Promise<unknown> =>
    apiClient.post("/auth/change-password", { currentPassword, newPassword }),
};
