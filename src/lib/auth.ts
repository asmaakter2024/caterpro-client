import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

/** Backend origin (no trailing slash). */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/**
 * Type-only mirror of the backend's `user.additionalFields` (§3). The two apps
 * are built separately, so this tells the client types about `phone`, `role`,
 * etc. It does nothing at runtime — roles are still only ever set server-side
 * (`input: false`, default `CUSTOMER`).
 */
const additionalFields = inferAdditionalFields<{
  user: {
    additionalFields: {
      // Mirrors api/src/lib/auth.ts: role/isActive are backend-only
      // (input: false), profile fields are optional.
      role: { type: "string"; required: false; input: false };
      isActive: { type: "boolean"; required: false; input: false };
      phone: { type: "string"; required: false };
      address: { type: "string"; required: false };
      businessName: { type: "string"; required: false };
      businessDescription: { type: "string"; required: false };
      businessPhone: { type: "string"; required: false };
      businessAddress: { type: "string"; required: false };
      businessImage: { type: "string"; required: false };
    };
  };
}>();

/**
 * Better Auth React client (§1 frontend table).
 *
 * Talks to `/api/auth/*` on the backend. The session lives in an httpOnly
 * cookie issued by the backend, so the user stays signed in across reloads —
 * no token handling in localStorage.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "http://localhost:4000",
  plugins: [additionalFields],
});

/**
 * Only same-site internal paths are allowed as redirect targets —
 * blocks `//evil.com` and absolute URLs (XSS/open-redirect guard).
 */
export function safeRedirectPath(
  raw: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!raw) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  return raw;
}

/** Reads `?redirect=` from the current URL — call only in handlers/effects. */
export function getRedirectTarget(fallback = "/dashboard"): string {
  return safeRedirectPath(new URLSearchParams(window.location.search).get("redirect"), fallback);
}
