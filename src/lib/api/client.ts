import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";
import type { ApiEnvelope, ApiError } from "@/types/api.types";
import type { RefreshResponse } from "@/types/auth.types";
import { useAuthStore } from "@/lib/store/authStore";

const RAW_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const rawClient = axios.create({
  baseURL: RAW_BASE_URL,
  timeout: 30_000,
  headers: { "Content-Type": "application/json" },
});

// A second, bare instance for the one call that must never go through the
// interceptor below — refreshing the token itself. Using rawClient here
// would recurse into its own 401 handler.
const refreshClient = axios.create({ baseURL: RAW_BASE_URL, timeout: 30_000 });

rawClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  if (process.env.NODE_ENV === "development") {
    console.debug(`[admin-api] ${config.method?.toUpperCase()} ${config.url}`, config.params ?? config.data ?? "");
  }
  return config;
});

function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const envelope = error.response?.data as Partial<ApiEnvelope<unknown>> | undefined;
    if (envelope?.message) {
      const message = Array.isArray(envelope.message)
        ? envelope.message.join(", ")
        : envelope.message;
      return { statusCode: error.response?.status ?? 0, message };
    }
    if (error.code === "ECONNABORTED" || !error.response) {
      return { statusCode: 0, message: "Connection issue. Please check your internet." };
    }
    return { statusCode: error.response.status, message: "Something went wrong. Please try again." };
  }
  return { statusCode: 0, message: "Something went wrong. Please try again." };
}

// Only one refresh should ever be in flight — concurrent 401s across
// multiple in-parallel requests share the same promise instead of each
// firing their own refresh call.
let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const { refreshToken } = useAuthStore.getState();
      if (!refreshToken) {
        throw new Error("No refresh token");
      }
      const res = await refreshClient.post<ApiEnvelope<RefreshResponse>>("/auth/refresh", {
        refreshToken,
      });
      const newAccessToken = res.data.data.accessToken;
      useAuthStore.getState().setAccessToken(newAccessToken);
      return newAccessToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

rawClient.interceptors.response.use(
  // File downloads (responseType "blob") aren't wrapped in the JSON
  // envelope — hand back the file itself.
  (response) => (response.config.responseType === "blob" ? response.data : response.data.data),
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const newAccessToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return rawClient(originalRequest);
      } catch {
        useAuthStore.getState().clearAuth();
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return Promise.reject(toApiError(error));
      }
    }

    return Promise.reject(toApiError(error));
  }
);

// The response interceptor above unwraps every response to just the
// envelope's `data` field at runtime — axios's own types don't know
// that, so without this, callers would see `Promise<AxiosResponse<T>>`
// instead of the actual `Promise<T>`. This re-types the methods service
// modules actually use to match what they really return.
interface TypedApiClient {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
}

export const apiClient = rawClient as unknown as TypedApiClient;
