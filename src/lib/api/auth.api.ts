import { apiClient } from "./client";
import type { AuthResponse, AuthUser, LoginRequest, RefreshResponse } from "@/types/auth.types";

// Same /auth/* endpoints the customer app uses — there's no separate
// admin login route. Role is validated client-side after login (see
// authStore) since the backend accepts any valid credentials here
// regardless of role.
export const authApi = {
  login: (data: LoginRequest): Promise<AuthResponse> => apiClient.post("/auth/login", data),

  logout: (): Promise<void> => apiClient.post("/auth/logout"),

  refresh: (refreshToken: string): Promise<RefreshResponse> =>
    apiClient.post("/auth/refresh", { refreshToken }),

  me: (): Promise<{ user: AuthUser }> => apiClient.get("/auth/me"),
};
