import { API_URL } from "./auth";

/** Error thrown by `apiFetch` for any non-2xx backend response. */
export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

/** Session JWT from Better Auth (`GET /api/auth/token`, cookie-authenticated). */
async function getSessionJwt(): Promise<string | null> {
  try {
    const res = await fetch(`${API_URL}/api/auth/token`, { credentials: "include" });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string };
    return data.token ?? null;
  } catch {
    return null;
  }
}

/**
 * Typed fetch wrapper for our own backend APIs (§1, §5.2, Challenge 2):
 * 1. asks Better Auth for the session JWT,
 * 2. sends it as `Authorization: Bearer <jwt>`,
 * 3. throws a readable error for non-2xx responses.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getSessionJwt();

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      (body as { message?: string } | null)?.message ?? `Request failed (${res.status})`;
    throw new ApiRequestError(res.status, message);
  }
  return body as T;
}
