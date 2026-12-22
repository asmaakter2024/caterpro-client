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
