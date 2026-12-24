/**
 * Client-side form validation — plain TypeScript, mirrors the backend rules
 * (§5.6). Backend validation stays the source of truth; this is UX only.
 */

export type AuthFormField = "name" | "email" | "password" | "phone";
export type FieldErrors = Partial<Record<AuthFormField, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// BD-style: 01712345678, +8801712345678 (country code + operator + 9 digits)
const PHONE_RE = /^(?:\+?880|0)?1[3-9]\d{8}$/;

export function validateLogin(input: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {};
  if (!EMAIL_RE.test(input.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!input.password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister(input: {
  name: string;
  email: string;
  password: string;
  phone: string;
}): FieldErrors {
  const errors: FieldErrors = {};

  if (input.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (!EMAIL_RE.test(input.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  // Better Auth's default minimum password length is 8.
  if (input.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  }
  const phone = input.phone.replace(/[\s-]/g, "");
  if (!PHONE_RE.test(phone)) {
    errors.phone = "Enter a valid number, e.g. 01712345678";
  }

  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}

// ---------------------------------------------------------------------------
// Booking request form (POST /api/bookings — mirrors backend rules plus the
// package's minimum guest count).
// ---------------------------------------------------------------------------

export type BookingFormField =
  | "eventDate"
  | "eventType"
  | "location"
  | "guestCount"
  | "specialInstructions";

export type BookingFieldErrors = Partial<Record<BookingFormField, string>>;

/** True only for a `YYYY-MM-DD` date strictly after today (local time). */
function isFutureDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const selected = new Date(`${value}T00:00:00`);
  if (Number.isNaN(selected.getTime())) return false;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return selected.getTime() > today.getTime();
}

export function validateBooking(input: {
  eventDate: string;
  eventType: string;
  location: string;
  guestCount: string;
  specialInstructions: string;
  minGuestCount: number;
}): BookingFieldErrors {
  const errors: BookingFieldErrors = {};

  if (!input.eventDate.trim()) {
    errors.eventDate = "Event date is required";
  } else if (!isFutureDateInput(input.eventDate.trim())) {
    errors.eventDate = "Event date must be in the future";
  }

  const eventType = input.eventType.trim();
  if (!eventType) {
    errors.eventType = "Event type is required";
  } else if (eventType.length > 100) {
    errors.eventType = "Event type must be at most 100 characters";
  }

  const location = input.location.trim();
  if (!location) {
    errors.location = "Location is required";
  } else if (location.length > 200) {
    errors.location = "Location must be at most 200 characters";
  }

  const rawGuests = input.guestCount.trim();
  if (!rawGuests) {
    errors.guestCount = "Guest count is required";
  } else {
    const guests = Number(rawGuests);
    if (!Number.isInteger(guests)) {
      errors.guestCount = "Enter a whole number of guests";
    } else if (guests < input.minGuestCount) {
      errors.guestCount = `Minimum ${input.minGuestCount} guests for this package`;
    }
  }

  if (input.specialInstructions.trim().length > 1000) {
    errors.specialInstructions = "Special instructions must be at most 1000 characters";
  }

  return errors;
}
