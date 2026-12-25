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

/** One package from `GET /api/packages` (public list — §5). */
export interface PackageSummary {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string | null;
  /** Minor units of the display currency (§7) — divide by 100 for display. */
  pricePerPerson: number;
  minGuestCount: number;
  additionalInfo: string;
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
}

/** Response body of `GET /api/categories` (admin CRUD mirrors the same shape). */
export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
}

/** Embedded menu item (§3) as returned by the packages endpoints. */
export interface MenuItem {
  id: string;
  name: string;
  image: string;
  description: string;
  foodCategory: string;
}

/** Package returned by `GET /api/manager/packages` (full record). */
export interface ManagedPackage extends PackageSummary {
  manager: string;
  menuItems: MenuItem[];
  isActive: boolean;
  visibility: boolean;
}

/** Public package details returned by `GET /api/packages/:id`. */
export interface PackageDetail extends Omit<ManagedPackage, "manager"> {
  manager: { id: string; name: string } | null;
}

/** Response body of `GET /api/bookings` (customer's own bookings, newest first). */
export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "REJECTED"
  | "PREPARATION"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface Booking {
  id: string;
  customer: string;
  package: string;
  packageName: string;
  pricePerPerson: number;
  eventDate: string | Date | null;
  eventType: string;
  location: string;
  guestCount: number;
  specialInstructions: string;
  /** Minor units (§7) — divide by 100 for display. */
  totalAmount: number;
  bookingStatus: BookingStatus;
  manager: string;
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
}

/** Payment attempt lifecycle (backend `payments.status`). */
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

/** One payment attempt from `GET /api/payments/me` (newest first). */
export interface Payment {
  id: string;
  transactionId: string;
  booking: string;
  customer: string;
  manager: string;
  /** Amount copied from the booking total (§7). */
  amount: number;
  currency: string;
  method: "stripe";
  status: PaymentStatus;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
}

/** Response body of `GET /api/packages`. */
export interface PackageListResponse {
  success: boolean;
  packages: PackageSummary[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}
