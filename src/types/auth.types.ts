export type UserRole = "customer" | "inspector" | "admin" | "super_admin";

// Returned by POST /auth/login, POST /auth/refresh's paired GET /auth/me.
export interface AuthUser {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  role: UserRole;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: AuthUser;
  tokens: AuthTokens;
}

export interface LoginRequest {
  emailOrPhone: string;
  password: string;
}

export interface RefreshResponse {
  accessToken: string;
}
