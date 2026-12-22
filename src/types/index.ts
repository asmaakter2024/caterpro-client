/**
 * Shared frontend types (§2 `web/src/types/`).
 * Mirrors the shapes returned by the backend — the server stays the source
 * of truth; these exist only for type-safe rendering.
 */

/** Response of `GET /api/auth/me` (auth module). */
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  isActive: boolean;
  phone: string;
  address: string;
  businessName: string;
  businessDescription: string;
  businessPhone: string;
  businessAddress: string;
  businessImage: string;
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
}
