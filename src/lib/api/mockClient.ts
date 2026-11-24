// Thin fetch wrapper for this app's own mock `/api/*` route handlers
// (see src/app/api/**) — Bookings table, Inspectors, onboarding, and
// OTP/bank/IFSC verification are still on this until their own
// integration phase lands. Not the real NestJS backend — see client.ts
// for that.
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  // FormData bodies (file uploads) need the browser to set its own
  // multipart Content-Type with the correct boundary — forcing JSON here
  // would corrupt the request.
  const isFormData = init?.body instanceof FormData;

  const res = await fetch(path, {
    ...init,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
  });

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const message = (body && body.message) || `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  return body as T;
}
