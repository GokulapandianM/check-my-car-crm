import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { authApi } from "@/lib/api/auth.api";
import type { AuthUser, LoginRequest } from "@/types/auth.types";
import type { ApiError } from "@/types/api.types";

const ADMIN_ROLES: AuthUser["role"][] = ["admin", "super_admin"];

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: AuthUser["role"];
  initials: string;
}

function initialsOf(fullName: string): string {
  return (
    fullName
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "A"
  );
}

function toAdmin(user: AuthUser): Admin {
  return {
    id: user.id,
    name: user.fullName,
    email: user.email,
    role: user.role,
    initials: initialsOf(user.fullName),
  };
}

interface AdminAuthData {
  admin: Admin | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;
}

interface AdminAuthActions {
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  // Runs once after the persisted store rehydrates on app load: if a
  // token exists, verifies it's still valid — and still admin — via
  // GET /auth/me, so a stale/expired/role-downgraded session doesn't sit
  // around looking "authenticated" until the first real API call fails.
  initializeAuth: () => Promise<void>;
  setHasHydrated: (value: boolean) => void;
  setAccessToken: (token: string) => void;
  // After the admin renames themselves in Settings, so the sidebar and
  // avatar update without a reload.
  setAdminName: (fullName: string) => void;
  clearAuth: () => void;
}

export type AdminAuthState = AdminAuthData & AdminAuthActions;

const initialData: AdminAuthData = {
  admin: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  hasHydrated: false,
};

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useAuthStore = create<AdminAuthState>()(
  persist(
    (set, get) => ({
      ...initialData,

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const { user, tokens } = await authApi.login(credentials);
          // The backend's /auth/login accepts any valid credentials
          // regardless of role — there's no separate admin login route —
          // so a customer or inspector account logs in successfully and
          // the role gate has to happen here, before anything is persisted.
          if (!ADMIN_ROLES.includes(user.role)) {
            throw new Error("Not authorized for admin access");
          }
          set({
            admin: toAdmin(user),
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            isAuthenticated: true,
          });
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch {
          // Already logging the admin out regardless — a failed revoke
          // call server-side shouldn't trap them in a stuck session.
        }
        get().clearAuth();
      },

      initializeAuth: async () => {
        if (!get().accessToken) return;
        try {
          const { user } = await authApi.me();
          if (!ADMIN_ROLES.includes(user.role)) {
            get().clearAuth();
            return;
          }
          set({ admin: toAdmin(user), isAuthenticated: true });
        } catch (err) {
          // Only a real "unauthorized" (statusCode 401, surviving the
          // client's own refresh-and-retry) means the session is actually
          // invalid. A network blip or 5xx (statusCode 0 or 500+) means
          // the backend is unreachable right now, not that the admin
          // should be logged out — keep the session and let individual
          // page queries show their own retryable error state instead.
          const statusCode = (err as unknown as ApiError)?.statusCode;
          if (statusCode === 401) {
            get().clearAuth();
          }
        }
      },

      setHasHydrated: (value) => set({ hasHydrated: value }),

      setAccessToken: (token) => set({ accessToken: token }),

      setAdminName: (fullName) => {
        const admin = get().admin;
        if (admin) set({ admin: { ...admin, name: fullName, initials: initialsOf(fullName) } });
      },

      clearAuth: () =>
        set({ admin: null, accessToken: null, refreshToken: null, isAuthenticated: false }),
    }),
    {
      name: "crm-auth-storage",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage
      ),
      partialize: (state) => ({
        admin: state.admin,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        void state?.initializeAuth();
      },
    }
  )
);
